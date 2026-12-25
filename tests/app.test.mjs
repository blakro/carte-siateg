// Tests de l'app, sans aucune dépendance :  node --test tests/
// Le script de index.html est exécuté avec un faux navigateur, puis ses fonctions sont appelées.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';

const racine = new URL('../', import.meta.url);
const lire = f => readFileSync(new URL(f, racine), 'utf8');
const html = lire('index.html');

// objet passe-partout : toute propriété, tout appel renvoie l'objet lui-même
const faux = new Proxy(function () {}, {
  get: (_, p) => p === Symbol.toPrimitive ? () => '' : p === 'then' ? undefined : faux,
  set: () => true, apply: () => faux, construct: () => faux, has: () => true,
});
const app = vm.createContext({
  window: faux, document: faux, location: { protocol: 'https:', origin: 'https://exemple.org', pathname: '/', hash: '', search: '' },
  navigator: { userAgent: '' }, history: faux, localStorage: { getItem: () => null, setItem() {} },
  setTimeout() {}, clearTimeout() {}, setInterval() {}, clearInterval() {}, requestAnimationFrame() {}, cancelAnimationFrame() {},
  URL, Blob, btoa, atob, escape, unescape, console,
});
vm.runInContext(html.match(/<script>([\s\S]*)<\/script>/)[1], app);
const js = code => vm.runInContext(code, app);
const appel = (f, ...args) => { app.__args = args; return js(`${f}(...__args)`); };

const PROFIL = { first: 'Aïcha', last: 'Oumarou', role: 'Data Scientist', org: 'Université ; Labo, IA', phone: '+227 90 00 00 00',
  email: 'aicha@exemple.ne', linkedin: 'https://www.linkedin.com/in/aicha-o/', github: 'aicha' };

test('programme : dates, horaires et titres utilisables', () => {
  const jours = js('PROGRAM.days');
  assert.deepEqual([...jours].map(j => j.date), [...jours].map(j => j.date).sort());
  for (const j of jours) {
    assert.match(j.date, /^\d{4}-\d{2}-\d{2}$/);
    for (const s of j.sessions) {
      assert.match(s.start + s.end, /^\d{2}:\d{2}\d{2}:\d{2}$/, s.title);
      assert.ok(s.start < s.end && s.title && s.kind, s.title);
    }
  }
});

test('lien de partage : la carte revient intacte', () => {
  const recu = appel('decodeShareLink', 'https://exemple.org/#p=' + appel('packProfile', PROFIL));
  for (const c of ['first', 'last', 'role', 'org', 'phone', 'email']) assert.equal(recu[c], PROFIL[c]);
  assert.equal(recu.linkedin, 'linkedin.com/in/aicha-o');
  assert.equal(recu.github, 'github.com/aicha');
  assert.equal(appel('decodeShareLink', 'https://exemple.org/#p=%%%'), null);
});

test('vCard : les caractères spéciaux survivent à l’aller-retour', () => {
  const c = appel('parseVCard', appel('buildVCard', PROFIL));
  assert.deepEqual([c.name, c.org, c.phone, c.email], ['Aïcha Oumarou', PROFIL.org, PROFIL.phone, PROFIL.email]);
});

test('« Rencontré à » : pendant le forum et la semaine suivante, pas après', () => {
  const pendant = iso => js(`pendantForum(new Date('${iso}'))`);
  assert.deepEqual(['2026-07-22T12:00', '2026-07-23T08:00', '2026-07-30T12:00', '2026-12-24T12:00'].map(pendant),
    [false, true, true, false]);
  assert.equal(js(`forumTermine(new Date('2026-07-24T17:30'))`), false);
  assert.equal(js(`forumTermine(new Date('2026-07-25T08:00'))`), true);
});

test('calendrier : une session donne un évènement complet', () => {
  const ics = js('wrapIcs([vevent(PROGRAM.days[0], PROGRAM.days[0].sessions[1])])');
  for (const l of ['BEGIN:VCALENDAR', 'DTSTART:20260723T083000', 'DTEND:20260723T090000', 'END:VEVENT']) assert.ok(ics.includes(l), l);
});

test('carte papier : nom, rôle, téléphone et email retrouvés dans le texte lu', () => {
  const c = appel('parseCardText', 'NOVATECH SARL\nIssa Garba\nDirecteur technique\nTél : +227 96 12 34 56\nissa.garba@novatech.ne\n');
  assert.deepEqual([c.first, c.last, c.role, c.org, c.phone, c.email],
    ['Issa', 'Garba', 'Directeur technique', 'NOVATECH SARL', '+227 96 12 34 56', 'issa.garba@novatech.ne']);
});

test('carte papier : un prénom n’est pas pris pour un sigle de société', () => {
  // « Issa » finit comme « SA », « Victor » contient « CTO », « Vincent » contient « inc »
  for (const nom of ['Issa Garba', 'Moussa Hamidou', 'Aïssa Maman', 'Hadiza Moussa', 'Victor Amadou', 'Vincent Labo']) {
    for (const societe of ['Airtel Niger SA', 'Sahel SAS', 'Labo IA', 'CIPMEN Hub', 'Université Abdou Moumouni']) {
      const c = appel('parseCardText', `${societe}\n${nom}\nCTO\n96 12 34 56\n`);
      assert.deepEqual([c.first + ' ' + c.last, c.org, c.role], [nom, societe, 'CTO']);
    }
  }
});

test('texte reçu d’un inconnu : le HTML est neutralisé', () => {
  assert.equal(appel('esc', '<img src=x onerror="a()">'), '&lt;img src=x onerror=&quot;a()&quot;&gt;');
});

test('aucune ressource chargée depuis un autre site', () => {
  assert.doesNotMatch(html, /(?:src|<link[^>]*href)\s*=\s*["']https?:|@import|url\(\s*['"]?https?:/i);
});

test('hors-ligne : chaque fichier annoncé existe', () => {
  const coquille = [...lire('sw.js').match(/SHELL = \[([\s\S]*?)\]/)[1].matchAll(/'\.\/([^']+)'/g)].map(m => m[1]);
  const icones = JSON.parse(lire('manifest.webmanifest')).icons.map(i => i.src);
  const polices = [...html.matchAll(/url\('\.\/([^']+)'\)/g)].map(m => m[1]);
  assert.ok(coquille.length > 10 && polices.length === 8);
  for (const f of [...coquille, ...icones, ...polices]) assert.ok(existsSync(new URL(f, racine)), f);
});

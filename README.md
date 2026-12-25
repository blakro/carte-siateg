# 📇 Carte SIATeG — ta carte de visite numérique pour le forum

**Fini les piles de cartes papier qu'on perd.** Un QR code, un scan, et le tour est joué :
ton contact (et le sien) est enregistré, en 2 secondes, sans rien installer.

### 👉 Ouvre l'app : **https://blakro.github.io/carte-siateg/**

Faite pour le forum SIATeG, à Niamey les 23 et 24 juillet 2026. Le forum est passé,
l'app reste : ta carte, le scan et ton carnet marchent toujours, le programme est
consultable, et [tout se réadapte à un autre évènement](#réutiliser-pour-un-autre-forum).

- 📱 **Ta carte** — nom, poste, téléphone, email, LinkedIn, GitHub, en un QR à montrer
- 🤝 **Échange instantané** — scanne le QR d'un autre participant, il apparaît dans ton carnet
- 💬 **Partage en un tap** — envoie ta carte par **WhatsApp** ; le lien ouvre l'app chez ton contact
- 📡 **NFC** — sur les téléphones compatibles, grave ta carte sur un tag/autocollant : un tap l'ouvre
- 📸 **Carte papier ? Pas de souci** — prends-la en photo, l'app lit le texte toute seule (OCR)
- 🗓️ **Le programme du forum** — frise chronologique, sessions favorites, ajout au calendrier
- 🎨 **Confort de lecture** — thème jour/nuit, taille du texte réglable
- 🔒 **100 % privé** — tout reste sur ton téléphone, rien n'est envoyé sur un serveur ;
  même les polices et le lecteur de cartes sont fournis avec l'app
- 🆓 **Gratuit, sans compte, sans pub** — juste un lien à ouvrir

Ça fonctionne dans le navigateur du téléphone, s'installe comme une vraie appli
(icône sur l'écran d'accueil), et marche même sans connexion une fois ouverte.

## Contenu du dossier
- `index.html` — l'application
- `manifest.webmanifest` — permet l'installation sur l'écran d'accueil
- `sw.js` — service worker (lancement hors-ligne)
- `icon-192.png`, `icon-512.png`, `icon-512-maskable.png`, `apple-touch-icon.png` — icônes
- `vendor/` — QR (lecture et création), lecteur de cartes papier (Tesseract) et polices
  (Inter, Space Grotesk, Space Mono, licence libre OFL)
- `tests/` — vérifications automatiques

## Ne perds pas tes contacts
Le carnet est gardé dans le navigateur, sur ce téléphone seulement : vider les données du
navigateur l'efface. Sur iPhone, Safari peut aussi le faire tout seul après une semaine
d'utilisation sans ouvrir l'app, sauf si elle est installée sur l'écran d'accueil.
Le plus sûr : **Contacts → Tout ajouter à mes contacts**.

## Important
L'installation et le mode hors-ligne exigent que le site soit **servi en HTTPS**.
Ouvrir `index.html` directement (double-clic, adresse `file://`) fonctionne pour un aperçu
rapide, mais **ne permet PAS** l'installation ni le hors-ligne. Il faut l'héberger.

## Héberger gratuitement (le plus simple : Netlify Drop, ~2 min)
1. Va sur https://app.netlify.com/drop
2. Glisse-dépose **tout ce dossier** dans la zone indiquée.
3. Netlify te donne une URL en HTTPS (ex. `https://ton-nom.netlify.app`).
4. Ouvre cette URL sur ton téléphone → le bouton « Installer » apparaît.

### Autres options gratuites
- **Cloudflare Pages** : https://pages.cloudflare.com (dépôt du dossier ou via GitHub)
- **GitHub Pages** : crée un dépôt, pousse ces fichiers, active Pages dans les réglages.
  (Les chemins sont relatifs, donc ça marche même dans un sous-dossier `/nom-du-depot/`.)
- **Vercel** : https://vercel.com

## Installer sur le téléphone
- **Android (Chrome)** : le bouton « Installer » apparaît en haut ; un clic suffit.
- **iPhone (Safari)** : touche « Installer », puis suis les 3 étapes affichées
  (bouton Partager → « Sur l'écran d'accueil » → Ajouter).

## Partage viral « carte + app »
Une fois l'app hébergée en HTTPS, le QR de ta carte devient par défaut un **lien
intelligent** : la personne qui le scanne avec son appareil photo ouvre l'app
avec ta carte dedans, et choisit en un tap **Enregistrer le contact** et/ou
**Créer ma carte à mon tour** — elle obtient alors son propre QR viral, et
l'app se propage de personne en personne. La carte est encodée dans le lien
lui-même, dans la partie après le `#`, que le navigateur n'envoie pas au serveur.

Un sélecteur sous le QR permet de basculer en mode **« Contact direct »**
(vCard pure) : utile si le réseau du forum est saturé, car ce mode fonctionne
sans aucune connexion chez la personne qui scanne (mais n'apporte pas l'app).

## Partage WhatsApp & NFC
- **WhatsApp** : le bouton « Partager » de ta carte ouvre WhatsApp avec un message
  prêt à envoyer (tes infos + le lien vers ta carte) — choisis le contact, c'est parti.
- **NFC** (Chrome Android compatible uniquement) : le bouton « Graver ma carte sur un
  tag NFC » écrit ton lien sur un autocollant/tag NFC (ex. NTAG213/215). Colle-le sur
  ton badge : un simple tap du téléphone dessus ouvre ta carte. Le web ne permet pas le
  NFC téléphone-à-téléphone — d'où le passage par un tag physique.

## Thème jour / nuit
Le bouton en haut (AUTO / JOUR / NUIT) adapte les couleurs : **Jour** = contrastes
forts pour lire en plein soleil, **Nuit** = sombre pour les salles, **Auto** = suit
le réglage du téléphone. Le choix est mémorisé.

## Onglet Agenda
Un 4ᵉ onglet **Agenda** affiche le programme du forum sous forme de frise :
heure, type de session (panel, conférence…), présentiel/hybride, intervenants et
modérateur. Le statut se met à jour tout seul (**Terminé / En cours / À suivre**)
et chaque session peut être ajoutée au calendrier du téléphone en un tap
(fichier `.ics` standard — Google Agenda, Apple Calendrier, Outlook…). Un bouton
en bas exporte tout l'agenda d'un coup. Une fois le forum fini, l'app le signale et
retire les boutons de calendrier.

## Réutiliser pour un autre forum
Ouvre `index.html`, tout en haut du script cherche le bloc `EVENT` :
```js
const EVENT = {
  name: "Rencontré à SIATeG 2026 — Niamey",
  tag: "SIATeG 2026",
  place: "Centre de Conférence Mahatma Gandhi, Niamey"
};
```
Change ces valeurs (elles apparaissent dans la note des contacts et les exports).
La note « Rencontré à … » n'est ajoutée que pendant le forum et la semaine qui suit.

Juste en dessous, le bloc `PROGRAM` contient le programme. Ajoute/modifie les
journées et les sessions :
```js
const PROGRAM = {
  days: [
    { date: "2026-07-23", label: "Jour 1 — 23 juillet", sessions: [
      { start:"09:10", end:"10:00", place:"Présentiel", kind:"Panel de haut niveau", salle:"…facultatif…",
        title:"…", desc:"…facultatif…", who:["Intervenant 1","Intervenant 2"], mod:"Modérateur" },
      // brk:true pour les pauses / logistique (pas de bouton calendrier)
    ]}
    // ajoute un 2ᵉ objet { date:"2026-07-24", … } pour le Jour 2
  ]
};
```
Le champ `date` (format `AAAA-MM-JJ`) sert au statut « en cours » et aux fichiers `.ics`.

Vérifie ensuite que rien n'est cassé (Node 20 ou plus, rien à installer) :
```bash
node --test tests/*.test.mjs
```
Ces tests contrôlent les dates et horaires du programme, le lien de partage, la lecture des
cartes papier et les fichiers nécessaires hors-ligne. GitHub les relance à chaque modification.
Pense aussi à changer le numéro de `CACHE` dans `sw.js` : c'est ce qui déclenche la mise à jour
chez les gens qui ont déjà l'app.

## Notes techniques
- Données (profil + contacts) stockées localement sur l'appareil.
- OCR : moteur Tesseract **auto-hébergé** dans `vendor/tesseract/` (aucun CDN).
  Le cœur (WASM) et le modèle français sont téléchargés au premier scan de carte
  papier (~10 Mo, une seule fois), puis mis en cache pour marcher hors-ligne.
- Le partage de contact par QR marche pour tout le monde : celui qui scanne n'a
  besoin d'aucune app, juste de l'appareil photo de son téléphone.
- **Mise à jour automatique** : quand une nouvelle version est déployée, l'app se
  recharge toute seule à l'ouverture suivante (le service worker vérifie les MAJ).
  Sur PC, si une vieille version reste affichée, un rechargement forcé
  (`Ctrl`+`Maj`+`R`) ou « vider le cache du site » règle le cas une fois.

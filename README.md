# YanbuSec

Site personnel de YanbuSec : write-ups Hack The Box, recherche et outils.
En ligne sur **https://yanbusec.github.io**.

- **Astro 7** génère un site statique (HTML/CSS, très peu de JavaScript).
- **GitHub Actions** construit et publie le site sur **GitHub Pages** à chaque push sur `main`.
- Le **contenu** (Markdown dans `src/content/`) est séparé du **design** (`src/styles/`, `src/components/`, `src/layouts/`) : tu peux changer l'apparence sans retoucher un seul write-up.
- La **recherche** utilise Pagefind : l'index est créé au build, sans serveur ni base de données.

---

## Publier un write-up

1. **Rédige dans Notion** avec ton template « Write-up » (base *HTB Write-ups*).
2. **Exporte la page** : menu `•••` > *Export* > format *Markdown & CSV*, puis dézippe l'archive.
3. **Importe-la** :
   ```bash
   npm run import:notion -- "chemin/vers/l-export"
   ```
   Le script crée `src/content/writeups/<machine>.md` et copie les captures dans `public/images/<machine>/`.
4. **Vérifie en local** : `npm run dev`, puis ouvre http://localhost:4321/writeups/<machine>/
5. **Passe le statut à `Published`** dans le fichier (ou relance l'import avec `--publish`).
6. **Pousse sur GitHub** :
   ```bash
   git add .
   git commit -m "Write-up : <machine>"
   git push
   ```
   Le site est mis à jour environ une minute plus tard (onglet *Actions* pour suivre).

Sans Notion : copie `src/content/writeups/_template.md` sous le nom de la machine (ex. `dog.md`) et remplis-le.

> **Règle Hack The Box** : seules les machines **retirées** (et quelques contenus listés par HTB) peuvent être publiées. Garde `status: Draft` tant qu'une machine est active. Voir les [règles de la plateforme](https://help.hackthebox.com/en/articles/12325897-hack-the-box-platform-rules).

### Options du script d'import

| Option | Effet |
| --- | --- |
| `--slug dog` | choisit le nom du fichier et l'URL (`/writeups/dog/`) |
| `--publish` | écrit `status: Published` |
| `--force` | remplace un write-up existant |

Le script lit les propriétés Notion (Machine, OS, Difficulty, Date, Status, Techniques, Tools), extrait la cible (`**Cible** — IP · domaine`) et un résumé, renomme les captures proprement et marque les blocs de code *Plain Text* : `output` s'ils suivent « Sortie pertinente : » ou « Résultat : », `bash` sinon.

---

## Le frontmatter d'un write-up

En haut de chaque fichier, entre les deux lignes `---` :

| Champ | Obligatoire | Valeurs | Rôle |
| --- | --- | --- | --- |
| `machine` | oui | texte | nom affiché |
| `os` | oui | `Linux`, `Windows`, `Other` | filtre et carte machine |
| `difficulty` | oui | `Easy`, `Medium`, `Hard`, `Insane` | filtre et indicateur |
| `date` | oui | `AAAA-MM-JJ` | date de résolution, sert au tri |
| `status` | non | `Published` pour mettre en ligne | tout le reste reste hors ligne |
| `summary` | non | 1 à 2 phrases | cartes, aperçus, moteurs de recherche |
| `techniques` | non | liste, ex. `[sqli, sudo]` | tags et filtre « Technique » |
| `tools` | non | liste | affiché dans la carte machine |
| `target.ip`, `target.domain` | non | texte | affiché dans la carte machine |
| `featured` | non | `true` | affiche le write-up dans « À la une » |
| `updated` | non | `AAAA-MM-JJ` | date de mise à jour |

L'URL vient du nom du fichier : `sightless.md` → `/writeups/sightless/`.
Si un champ est mal écrit (ex. `difficulty: easy`), le build s'arrête et indique le fichier et le champ en cause.

## Conventions Markdown

- **Sections** : `# 1. Vue d'ensemble`, `## Port Scan`… comme dans le template. Le site décale les niveaux tout seul (le nom de la machine reste le seul titre principal).
- **Commandes** : bloc ` ```bash ` (ou `powershell`, `sh`) → barre « bash » et bouton *Copier*.
- **Sorties** : bloc ` ```output ` → style atténué, libellé « sortie ».
- **Code** : ` ```python `, ` ```sql `, etc. → coloration syntaxique.
- **Captures** : `![Ce que la capture prouve](/images/dog/nmap.png)`. Le texte entre crochets devient la légende ; un clic agrandit l'image.
- **Déductions** : une ligne qui commence par `→` est mise en valeur.
- **Flags** : masque-les (`********************************`).

---

## Travailler en local

Prérequis : [Node.js](https://nodejs.org) 22.23.4 ou plus récent (24 recommandé).

```bash
npm install        # une seule fois
npm run dev        # site local sur http://localhost:4321 (les brouillons sont visibles)
npm run build      # construit le site final dans dist/ et l'index de recherche
npm run preview    # affiche le site construit (la recherche fonctionne ici)
```

## Structure du projet

```
.github/workflows/deploy.yml   build + publication sur GitHub Pages
public/
  images/<machine>/            captures de chaque write-up
  avatar.svg, favicon.svg      logo (remplace avatar.svg par ta photo si tu veux)
scripts/import-notion.mjs      conversion d'un export Notion
src/
  config/site.ts               nom, slogan, navigation, liens (GitHub, HTB…)
  content/
    writeups/                  un fichier .md par machine
    projects/                  un fichier .md par projet
    pages/about.md             texte de la page À propos
  content.config.ts            champs autorisés pour chaque type de contenu
  layouts/
    BaseLayout.astro           squelette commun (sidebar, barre du haut, panneau)
    WriteupLayout.astro        mise en page de tous les write-ups
  components/                  cartes machine, sommaire, icônes…
  pages/                       une route par fichier (accueil, index, tags, archives…)
  plugins/                     transformations du Markdown (titres, captures, code)
  styles/
    tokens.css                 couleurs, polices, dimensions (le design system)
    global.css                 mise en page et composants
```

## Changer le design

- **Couleurs, polices, tailles** : `src/styles/tokens.css`. L'accent principal est `--accent`.
- **Textes et liens** : `src/config/site.ts` (ajoute ton profil Hack The Box ou LinkedIn dans `SOCIALS`).
- **Logo** : remplace `public/avatar.svg` (ou change `avatar` dans `site.ts`).

## Mise en ligne (à faire une seule fois)

Dans le dépôt GitHub : *Settings* > *Pages* > *Source* : **GitHub Actions**.
Ensuite, chaque push sur `main` publie le site.

## Dépannage

| Problème | Solution |
| --- | --- |
| Le write-up n'apparaît pas en ligne | vérifie `status: Published` |
| Le build échoue sur un champ | corrige la valeur indiquée (`os`, `difficulty`, `date`…) |
| Une image ne s'affiche pas | le fichier doit être dans `public/images/<machine>/` et le lien commencer par `/images/` |
| La recherche ne marche pas en local | normal avec `npm run dev` : utilise `npm run build` puis `npm run preview` |
| Un changement dans `src/plugins/` n'apparaît pas | supprime le cache : `rm -rf node_modules/.astro` |

L'exemple fictif `src/content/writeups/quietwell.md` (statut `Draft`) sert à tester le rendu en local. Supprime-le, avec `public/images/quietwell/`, quand ton premier write-up est en ligne.

// Réglages du site : nom, textes, navigation et liens.
// Modifie ce fichier plutôt que les composants.

export const SITE = {
  name: 'YanbuSec',
  url: 'https://yanbusec.github.io',
  lang: 'fr',
  locale: 'fr_FR',
  tagline: 'Write-ups Hack The Box, recherche et outils en sécurité offensive.',
  description:
    'Le carnet technique de YanbuSec : write-ups Hack The Box, notes de recherche et outils, sur Linux, Windows et Active Directory.',
  // Remplace par ta photo ou ton logo (fichier dans public/).
  avatar: '/avatar.svg',
  github: 'https://github.com/YanbuSec',
};

export const NAV = [
  { href: '/', label: 'Accueil', icon: 'home' },
  { href: '/writeups/', label: 'Write-ups', icon: 'terminal' },
  { href: '/projects/', label: 'Projets', icon: 'box' },
  { href: '/tags/', label: 'Tags', icon: 'tag' },
  { href: '/archives/', label: 'Archives', icon: 'archive' },
  { href: '/about/', label: 'À propos', icon: 'user' },
];

// Liens en bas de la barre latérale. Un lien sans adresse (href vide) n'est pas affiché.
export const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/YanbuSec', icon: 'github' },
  { label: 'Profil Hack The Box', href: '', icon: 'flag' },
  { label: 'LinkedIn', href: '', icon: 'linkedin' },
  { label: 'Flux RSS', href: '/rss.xml', icon: 'rss' },
].filter((link) => link.href);

// Domaines affichés sur l'accueil (liens vers l'index filtré).
export const DOMAINS = [
  { label: 'Linux', href: '/writeups/?os=Linux' },
  { label: 'Windows', href: '/writeups/?os=Windows' },
  { label: 'Active Directory', href: '/writeups/?tag=active-directory' },
  { label: 'Web', href: '/writeups/?q=web' },
  { label: 'Privilege escalation', href: '/writeups/?q=privilege' },
  { label: 'CTF', href: '/writeups/?q=ctf' },
];

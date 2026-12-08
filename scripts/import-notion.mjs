#!/usr/bin/env node
// Convertit une page exportée de Notion (Markdown & CSV) en write-up pour le site.
//
// Usage :
//   npm run import:notion -- <export>                 dossier dézippé ou fichier .md
//   npm run import:notion -- <export> --slug dog      choisit l'URL (/writeups/dog/)
//   npm run import:notion -- <export> --publish       met status: Published
//   npm run import:notion -- <export> --force         remplace un write-up existant
//
// Ce que fait le script :
//   1. lit le titre et les propriétés « Clé: valeur » que Notion place sous le titre ;
//   2. écrit le frontmatter attendu par le site (machine, os, difficulty, date, status…) ;
//   3. copie les captures dans public/images/<slug>/ et réécrit leurs liens ;
//   4. marque les blocs « Plain Text » : ```output après « Sortie pertinente : » ou « Résultat : »,
//      ```bash sinon (convention de ton template Notion) ;
//   5. écrit src/content/writeups/<slug>.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WRITEUPS_DIR = path.join(ROOT, 'src/content/writeups');
const IMAGES_DIR = path.join(ROOT, 'public/images');

const OS_VALUES = ['Linux', 'Windows', 'Other'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Insane'];
const PROPERTY_KEYS = new Map([
  ['machine', 'machine'],
  ['os', 'os'],
  ['difficulty', 'difficulty'],
  ['difficulté', 'difficulty'],
  ['date', 'date'],
  ['status', 'status'],
  ['statut', 'status'],
  ['techniques', 'techniques'],
  ['tools', 'tools'],
  ['outils', 'tools'],
  ['tags', 'tags'],
  ['platform', 'platform'],
  ['plateforme', 'platform'],
  ['summary', 'summary'],
  ['résumé', 'summary'],
]);
const PLAIN_LANGS = new Set(['', 'txt', 'text', 'plain', 'plaintext', 'plain text']);
const OUTPUT_LABEL_RE = /^\*\*\s*(sortie pertinente|sortie|résultat|output)\s*:?\s*\*\*\s*:?\s*$/i;
const MONTHS = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8,
  september: 9, october: 10, november: 11, december: 12,
  janvier: 1, février: 2, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7,
  août: 8, aout: 8, septembre: 9, octobre: 10, novembre: 11, décembre: 12, decembre: 12,
};

const warnings = [];
const warn = (message) => warnings.push(message);
function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}
function usage() {
  console.log(`
Usage : npm run import:notion -- <export Notion> [--slug nom] [--publish] [--force]

  <export Notion>  dossier dézippé de l'export « Markdown & CSV », ou le fichier .md
  --slug nom       nom du fichier et de l'URL (par défaut : nom de la machine)
  --publish        met status: Published (la page sera en ligne au prochain push)
  --force          remplace le write-up s'il existe déjà
`);
}

// ---------- Arguments ----------
const options = { slug: null, publish: false, force: false };
const positional = [];
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i];
  if (arg === '--slug') options.slug = argv[++i];
  else if (arg === '--publish') options.publish = true;
  else if (arg === '--force') options.force = true;
  else if (arg === '--help' || arg === '-h') {
    usage();
    process.exit(0);
  } else positional.push(arg);
}
if (positional.length !== 1) {
  usage();
  process.exit(1);
}

// ---------- Utilitaires ----------
const slugify = (value) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const yamlString = (value) => JSON.stringify(value);
const yamlList = (values) => JSON.stringify(values);
const splitList = (value) =>
  (value ?? '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);

function findMarkdown(input) {
  if (!fs.existsSync(input)) fail(`Introuvable : ${input}`);
  if (fs.statSync(input).isFile()) return input;
  const found = [];
  const walk = (dir, depth) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory() && depth < 3) walk(full, depth + 1);
      else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) found.push(full);
    }
  };
  walk(input, 0);
  if (found.length === 1) return found[0];
  if (found.length === 0) fail(`Aucun fichier .md dans ${input}. As-tu dézippé l'export ?`);
  fail(`Plusieurs fichiers .md dans ${input}. Indique le bon :\n  ${found.join('\n  ')}`);
}

function parseDate(value) {
  const text = (value ?? '').split('→')[0].trim();
  if (!text) return null;
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(text); // JJ/MM/AAAA
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  m = /^([a-zéèûô]+)\s+(\d{1,2}),?\s+(\d{4})/i.exec(text); // December 7, 2026
  if (m && MONTHS[m[1].toLowerCase()]) {
    return `${m[3]}-${String(MONTHS[m[1].toLowerCase()]).padStart(2, '0')}-${m[2].padStart(2, '0')}`;
  }
  m = /^(\d{1,2})(?:er)?\s+([a-zéèûô]+)\.?\s+(\d{4})/i.exec(text); // 7 décembre 2026
  if (m && MONTHS[m[2].toLowerCase()]) {
    return `${m[3]}-${String(MONTHS[m[2].toLowerCase()]).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  }
  return null;
}

// ---------- Lecture de la page exportée ----------
const mdPath = findMarkdown(path.resolve(positional[0]));
const mdDir = path.dirname(mdPath);
const lines = fs.readFileSync(mdPath, 'utf8').replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');

let cursor = 0;
while (cursor < lines.length && !lines[cursor].trim()) cursor++;
let title = '';
const titleMatch = /^#\s+(.+)$/.exec(lines[cursor] ?? '');
if (titleMatch) {
  title = titleMatch[1].trim();
  cursor++;
}

const props = {};
let afterProps = cursor;
while (afterProps < lines.length && !lines[afterProps].trim()) afterProps++;
while (afterProps < lines.length) {
  const m = /^\**([^:*]{1,40})\**\s*:\s*(.*)$/.exec(lines[afterProps]);
  const key = m && PROPERTY_KEYS.get(m[1].trim().toLowerCase());
  if (!key) break;
  props[key] = m[2].trim();
  afterProps++;
}
let body = lines.slice(Object.keys(props).length > 0 ? afterProps : cursor).join('\n').trim();

// ---------- Frontmatter ----------
const machine = props.machine || title || 'Machine';
const slug = options.slug ? slugify(options.slug) : slugify(machine);
if (!slug) fail('Impossible de déduire le slug : utilise --slug nom-de-la-machine.');

let os = OS_VALUES.find((v) => v.toLowerCase() === (props.os ?? '').toLowerCase());
if (!os) {
  os = 'Other';
  warn(`OS absent ou inconnu (« ${props.os ?? ''} ») : mis à « Other », à corriger.`);
}
let difficulty = DIFFICULTIES.find((v) => v.toLowerCase() === (props.difficulty ?? '').toLowerCase());
if (!difficulty) {
  difficulty = 'Easy';
  warn(`Difficulté absente ou inconnue (« ${props.difficulty ?? ''} ») : mise à « Easy », à corriger.`);
}
let date = parseDate(props.date);
if (!date) {
  date = new Date().toISOString().slice(0, 10);
  warn(`Date absente ou illisible (« ${props.date ?? ''} ») : date du jour utilisée, à corriger.`);
}
const status = options.publish ? 'Published' : props.status || 'Draft';
const techniques = splitList(props.techniques);
const tools = splitList(props.tools);
const tags = splitList(props.tags);

// Cible : « **Cible** — `10.10.11.42` · `machine.htb` » (template Notion)
const target = {};
const targetMatch = /\*\*Cible\*\*\s*[—–-]\s*`([^`]+)`(?:\s*·\s*`([^`]+)`)?/.exec(body);
if (targetMatch) {
  if (!targetMatch[1].includes('<')) target.ip = targetMatch[1];
  if (targetMatch[2] && !targetMatch[2].includes('<')) target.domain = targetMatch[2];
}

// Résumé : propriété « Summary » sinon premier paragraphe de texte de la vue d'ensemble.
let summary = props.summary ?? '';
if (!summary) {
  const paragraph = body
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .find(
      (block) =>
        block &&
        !/^(#|\||`|!\[|-|\*\*Cible|<|\[|→|---)/.test(block) &&
        !block.startsWith('**') &&
        block.length > 40,
    );
  if (paragraph) summary = paragraph.replace(/\s+/g, ' ').replace(/[*_`]/g, '').slice(0, 240);
}

// ---------- Blocs de code « Plain Text » ----------
const bodyLines = body.split('\n');
let inFence = false;
let previousText = '';
for (let i = 0; i < bodyLines.length; i++) {
  const fence = /^(\s*)(```+|~~~+)\s*(.*)$/.exec(bodyLines[i]);
  if (fence && !inFence) {
    inFence = true;
    const lang = fence[3].trim().toLowerCase();
    if (PLAIN_LANGS.has(lang)) {
      const kind = OUTPUT_LABEL_RE.test(previousText) ? 'output' : 'bash';
      bodyLines[i] = `${fence[1]}${fence[2]}${kind}`;
    }
    continue;
  }
  if (fence && inFence) {
    inFence = false;
    continue;
  }
  if (!inFence && bodyLines[i].trim()) previousText = bodyLines[i].trim();
}
body = bodyLines.join('\n');

// ---------- Captures ----------
const imageDir = path.join(IMAGES_DIR, slug);
const usedNames = new Set();
let copied = 0;
body = body.replace(/!\[([^\]]*)\]\(<?([^)\s>]+)>?(\s+"[^"]*")?\)/g, (match, alt, src, title = '') => {
  if (/^(https?:|data:|\/)/i.test(src)) {
    if (/^https?:/i.test(src)) warn(`Image externe laissée telle quelle : ${src.slice(0, 80)}`);
    return match;
  }
  let decoded = src;
  try {
    decoded = decodeURIComponent(src);
  } catch {
    /* chemin déjà décodé */
  }
  const from = path.resolve(mdDir, decoded);
  if (!fs.existsSync(from)) {
    warn(`Image introuvable : ${decoded}`);
    return match;
  }
  const ext = path.extname(from).toLowerCase();
  const base = slugify(path.basename(from, path.extname(from))) || 'capture';
  let name = `${base}${ext}`;
  for (let n = 2; usedNames.has(name); n++) name = `${base}-${n}${ext}`;
  usedNames.add(name);
  fs.mkdirSync(imageDir, { recursive: true });
  fs.copyFileSync(from, path.join(imageDir, name));
  copied++;
  return `![${alt}](/images/${slug}/${name}${title})`;
});

// ---------- Écriture ----------
const outPath = path.join(WRITEUPS_DIR, `${slug}.md`);
if (fs.existsSync(outPath) && !options.force) {
  fail(`${path.relative(ROOT, outPath)} existe déjà. Ajoute --force pour le remplacer.`);
}

const frontmatter = [
  '---',
  `machine: ${yamlString(machine)}`,
  `os: ${os}`,
  `difficulty: ${difficulty}`,
  `date: ${date}`,
  `status: ${yamlString(status)}`,
  summary ? `summary: ${yamlString(summary)}` : null,
  `techniques: ${yamlList(techniques)}`,
  `tools: ${yamlList(tools)}`,
  tags.length ? `tags: ${yamlList(tags)}` : null,
  props.platform ? `platform: ${yamlString(props.platform)}` : null,
  target.ip || target.domain ? 'target:' : null,
  target.ip ? `  ip: ${yamlString(target.ip)}` : null,
  target.domain ? `  domain: ${yamlString(target.domain)}` : null,
  '---',
  '',
]
  .filter((line) => line !== null)
  .join('\n');

fs.mkdirSync(WRITEUPS_DIR, { recursive: true });
fs.writeFileSync(outPath, `${frontmatter}\n${body}\n`);

// ---------- Résumé ----------
console.log(`
✔ Write-up créé : ${path.relative(ROOT, outPath)}
  Machine : ${machine} (${os}, ${difficulty}), résolue le ${date}
  Captures : ${copied} copiée(s) dans public/images/${slug}/
  Statut : ${status}${status.toLowerCase() === 'published' ? '' : ' : la page restera hors ligne (ajoute --publish ou mets status: Published).'}
  Aperçu local : npm run dev, puis http://localhost:4321/writeups/${slug}/
`);
if (warnings.length) {
  console.log('À vérifier :');
  for (const message of warnings) console.log(`  • ${message}`);
  console.log('');
}

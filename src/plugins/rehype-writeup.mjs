// Adapte le HTML généré depuis le Markdown, sans toucher aux fichiers source.
// C'est ce qui sépare le contenu (ton Markdown) de la présentation (le site).
//
// 1. Titres : le titre de section le plus haut devient un h2 (le h1 est le nom de la machine).
//    Ton template Notion utilise « # 1. Vue d'ensemble » : il devient un h2.
// 2. Captures : une image seule dans un paragraphe devient une <figure> avec légende.
//    Légende = le titre de l'image ![alt](src "légende"), sinon son texte alternatif.
// 3. Déductions : un paragraphe qui commence par « → » est mis en valeur.
// 4. Blocs de code : ajoute une barre avec le langage et un bouton « Copier ».
//    ```bash / ```sh / ```powershell = commande ; ```output / ```log = sortie (atténuée).
// 5. Tableaux : enveloppés pour défiler horizontalement sur mobile.
import { visit, SKIP } from 'unist-util-visit';

const COMMAND_LANGS = new Set([
  'bash', 'sh', 'shell', 'zsh', 'console', 'shellsession',
  'powershell', 'ps1', 'pwsh', 'cmd', 'bat', 'batch',
]);
const OUTPUT_LANGS = new Set(['output', 'log']);
const PLAIN_LANGS = new Set(['plaintext', 'text', 'txt', 'plain']);
const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|avif|svg)$/i;
const DEFAULT_NAME_RE = /^(screenshot|screen shot|capture|image|untitled|sans titre|img)\b/i;
// Notion met souvent le nom du fichier comme texte alternatif (« image.png »,
// « Capture d'écran 2026-01-01 à 10.00.00.png ») : ce n'est pas une vraie légende.
const looksLikeFilename = (alt) => IMAGE_EXT_RE.test(alt) && (!/\s/.test(alt) || DEFAULT_NAME_RE.test(alt));

const el = (tagName, properties = {}, children = []) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });
const hasClass = (node, name) => {
  const c = node?.properties?.className;
  return Array.isArray(c) ? c.includes(name) : typeof c === 'string' && c.split(' ').includes(name);
};

export default function rehypeWriteup() {
  return (tree) => {
    // 1. Niveaux de titres
    let highest = 7;
    visit(tree, 'element', (node) => {
      const m = /^h([1-6])$/.exec(node.tagName);
      if (m) highest = Math.min(highest, Number(m[1]));
    });
    const shift = highest < 7 ? 2 - highest : 0;
    if (shift !== 0) {
      visit(tree, 'element', (node) => {
        const m = /^h([1-6])$/.exec(node.tagName);
        if (m) node.tagName = `h${Math.min(6, Math.max(2, Number(m[1]) + shift))}`;
      });
    }

    // 2 et 3. Paragraphes : captures et déductions
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'p' || !parent || index == null) return;
      const content = node.children.filter((c) => !(c.type === 'text' && !c.value.trim()));

      if (content.length === 1 && content[0].type === 'element' && content[0].tagName === 'img') {
        const img = content[0];
        const props = img.properties ?? {};
        const title = typeof props.title === 'string' ? props.title.trim() : '';
        const alt = typeof props.alt === 'string' ? props.alt.trim() : '';
        const altIsFilename = !alt || looksLikeFilename(alt);
        const caption = title || (altIsFilename ? '' : alt);
        delete props.title;
        if (altIsFilename) props.alt = caption || "Capture d'écran";
        props.loading = 'lazy';
        props.decoding = 'async';
        const children = [img];
        if (caption) children.push(el('figcaption', {}, [text(caption)]));
        parent.children[index] = el('figure', { className: ['figure'] }, children);
        return SKIP;
      }

      const first = node.children[0];
      if (first?.type === 'text' && /^\s*(→|->)\s*/.test(first.value)) {
        first.value = first.value.replace(/^\s*(→|->)\s*/, '');
        node.properties = { ...node.properties, className: ['deduction'] };
        node.children = [
          el('span', { className: ['deduction-mark'], ariaHidden: 'true', dataPagefindIgnore: '' }, [text('→')]),
          el('span', { className: ['deduction-text'] }, node.children),
        ];
      }
    });

    // 4. Blocs de code (déjà colorés par Shiki)
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'pre' || !parent || index == null || hasClass(parent, 'code-block')) return;
      const lang = String(node.properties?.dataLanguage ?? 'plaintext').toLowerCase();
      const kind = OUTPUT_LANGS.has(lang) ? 'output' : COMMAND_LANGS.has(lang) ? 'command' : 'code';
      const label = kind === 'output' ? 'sortie' : PLAIN_LANGS.has(lang) ? 'texte' : lang;
      // data-pagefind-ignore : la barre du bloc n'apparaît pas dans les résultats de recherche.
      const head = el('div', { className: ['code-head'], dataPagefindIgnore: '' }, [
        el('span', { className: ['code-lang'] }, [text(label)]),
        ...(kind === 'output'
          ? []
          : [el('button', { type: 'button', className: ['copy-btn'], dataCopy: '' }, [text('Copier')])]),
      ]);
      parent.children[index] = el('div', { className: ['code-block'], dataKind: kind, dataLang: lang }, [head, node]);
      return SKIP;
    });

    // 5. Tableaux
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'table' || !parent || index == null || hasClass(parent, 'table-wrap')) return;
      parent.children[index] = el('div', { className: ['table-wrap'] }, [node]);
      return SKIP;
    });
  };
}

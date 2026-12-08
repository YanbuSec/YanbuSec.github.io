// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkReadingTime from './src/plugins/remark-reading-time.mjs';
import rehypeWriteup from './src/plugins/rehype-writeup.mjs';

// Configuration du site.
// Référence : https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Adresse publique du site (utilisée pour le sitemap, le RSS et les URL canoniques).
  site: 'https://yanbusec.github.io',
  // Toutes les URL finissent par « / » : /writeups/dog/
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    // Pipeline remark/rehype. Nos deux plugins adaptent le Markdown exporté de Notion
    // (titres, captures, blocs de code, déductions) sans qu'il faille retoucher les fichiers.
    processor: unified({
      remarkPlugins: [remarkReadingTime],
      rehypePlugins: [rehypeWriteup],
    }),
    // Coloration syntaxique (Shiki), avec un thème pour le mode clair et un pour le sombre.
    shikiConfig: {
      themes: { light: 'vitesse-light', dark: 'vitesse-dark' },
      defaultColor: false,
      // ```output et ```log : sorties de commandes, affichées sans coloration.
      langAlias: { output: 'plaintext', log: 'plaintext' },
    },
  },
});

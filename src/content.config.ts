// Définition des contenus du site (« content collections »).
// Chaque fichier Markdown est validé au build : un champ manquant ou mal écrit
// fait échouer le build avec un message clair, au lieu de casser une page en silence.
// Doc : https://docs.astro.build/en/guides/content-collections/
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Les fichiers qui commencent par « _ » (ex. _template.md) sont ignorés.
const markdownIn = (dir: string) => glob({ base: `./src/content/${dir}`, pattern: '**/[^_]*.md' });

// Write-ups : un fichier par machine, ex. src/content/writeups/dog.md → /writeups/dog/
// Les champs reprennent les propriétés de ta base Notion « HTB Write-ups ».
const writeups = defineCollection({
  loader: markdownIn('writeups'),
  schema: z.object({
    machine: z.string(), // Notion : Machine
    os: z.enum(['Linux', 'Windows', 'Other']), // Notion : OS
    difficulty: z.enum(['Easy', 'Medium', 'Hard', 'Insane']), // Notion : Difficulty
    date: z.coerce.date(), // Notion : Date (date de résolution)
    // Notion : Status. Seule la valeur « Published » met la page en ligne.
    status: z.string().default('Draft'),
    techniques: z.array(z.string()).default([]), // Notion : Techniques
    tools: z.array(z.string()).default([]), // Notion : Tools
    platform: z.string().default('Hack The Box'),
    summary: z.string().optional(), // 1 à 2 phrases, affichées sur les cartes et pour le SEO
    tags: z.array(z.string()).default([]), // tags libres en plus des techniques
    target: z
      .object({ ip: z.string().optional(), domain: z.string().optional() })
      .optional(),
    updated: z.coerce.date().optional(),
    featured: z.boolean().default(false), // true : affiché dans « À la une »
  }),
});

// Projets : scripts, outils, recherches.
const projects = defineCollection({
  loader: markdownIn('projects'),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    status: z.string().default('Draft'),
    repo: z.string().optional(), // lien GitHub
    url: z.string().optional(), // démo ou documentation
    stack: z.array(z.string()).default([]),
  }),
});

// Pages simples rédigées en Markdown (À propos…).
const pages = defineCollection({
  loader: markdownIn('pages'),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
});

export const collections = { writeups, projects, pages };

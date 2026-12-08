// Fonctions partagées pour lire et trier les write-ups.
import { getCollection, type CollectionEntry } from 'astro:content';

export type Writeup = CollectionEntry<'writeups'>;
export type Difficulty = Writeup['data']['difficulty'];

export const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard', 'Insane'];
export const difficultyLevel = (d: Difficulty) => DIFFICULTIES.indexOf(d) + 1;

/** Un write-up est en ligne quand son statut vaut « Published » (majuscules indifférentes). */
export function isPublished(entry: Writeup): boolean {
  return entry.data.status.trim().toLowerCase() === 'published';
}

/** En local (npm run dev), les brouillons sont visibles. Sur le site publié, jamais. */
const SHOW_DRAFTS =
  import.meta.env.DEV || (typeof process !== 'undefined' && process.env.SHOW_DRAFTS === 'true');

/** Write-ups visibles, du plus récent au plus ancien. */
export async function getWriteups(): Promise<Writeup[]> {
  const entries = await getCollection('writeups', (entry) => SHOW_DRAFTS || isPublished(entry));
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Tags d'un write-up : ses techniques et ses tags libres, sans doublons. */
export function tagsOf(entry: Writeup): string[] {
  return [...new Set([...entry.data.techniques, ...entry.data.tags])];
}

export const writeupUrl = (entry: Writeup) => `/writeups/${entry.id}/`;

/** Write-ups voisins dans l'ordre chronologique. */
export function getPrevNext(entry: Writeup, all: Writeup[]) {
  const i = all.findIndex((e) => e.id === entry.id);
  return {
    newer: i > 0 ? all[i - 1] : undefined,
    older: i >= 0 && i < all.length - 1 ? all[i + 1] : undefined,
  };
}

/** Write-ups liés : techniques communes d'abord, puis même OS et même difficulté. */
export function getRelated(entry: Writeup, all: Writeup[], limit = 3): Writeup[] {
  const own = new Set(tagsOf(entry).map(slugify));
  return all
    .filter((e) => e.id !== entry.id)
    .map((e) => {
      const shared = tagsOf(e).filter((t) => own.has(slugify(t))).length;
      const score =
        shared * 3 +
        (e.data.os === entry.data.os ? 1 : 0) +
        (e.data.difficulty === entry.data.difficulty ? 0.5 : 0);
      return { e, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.e.data.date.valueOf() - a.e.data.date.valueOf())
    .slice(0, limit)
    .map((x) => x.e);
}

export interface TagGroup {
  name: string;
  slug: string;
  entries: Writeup[];
}

/** Tous les tags avec leurs write-ups, les plus utilisés d'abord. */
export function getTagIndex(all: Writeup[]): TagGroup[] {
  const groups = new Map<string, TagGroup>();
  for (const entry of all) {
    for (const name of tagsOf(entry)) {
      const slug = slugify(name);
      if (!slug) continue;
      if (!groups.has(slug)) groups.set(slug, { name, slug, entries: [] });
      groups.get(slug)!.entries.push(entry);
    }
  }
  return [...groups.values()].sort(
    (a, b) => b.entries.length - a.entries.length || a.name.localeCompare(b.name, 'fr'),
  );
}

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export const formatDate = (d: Date) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);

export const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

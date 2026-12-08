// Flux RSS des write-ups publiés : /rss.xml
import rss from '@astrojs/rss';
import { getWriteups, writeupUrl } from '../lib/writeups';
import { SITE } from '../config/site';

export async function GET(context) {
  const writeups = await getWriteups();
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site,
    items: writeups.map((entry) => ({
      title: `${entry.data.machine} (${entry.data.platform}, ${entry.data.os}, ${entry.data.difficulty})`,
      description: entry.data.summary,
      pubDate: entry.data.date,
      link: writeupUrl(entry),
      categories: [entry.data.os, entry.data.difficulty, ...entry.data.techniques],
    })),
    customData: `<language>${SITE.lang}</language>`,
  });
}

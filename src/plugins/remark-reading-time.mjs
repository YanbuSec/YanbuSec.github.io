// Calcule le temps de lecture d'un write-up et l'expose au layout
// (render(entry).remarkPluginFrontmatter.minutesRead).
import getReadingTime from 'reading-time';
import { toString } from 'mdast-util-to-string';

export default function remarkReadingTime() {
  return (tree, file) => {
    const { minutes } = getReadingTime(toString(tree));
    if (file.data.astro?.frontmatter) {
      file.data.astro.frontmatter.minutesRead = Math.max(1, Math.round(minutes));
    }
  };
}

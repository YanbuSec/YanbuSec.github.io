// Scripts des pages write-up : copie du code, zoom des captures, sommaire actif.
import mediumZoom from 'medium-zoom';

// ---------- Boutons « Copier » ----------
const status = document.createElement('p');
status.className = 'sr-only';
status.setAttribute('aria-live', 'polite');
document.body.append(status);

document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    const code = button.closest('.code-block')?.querySelector('pre')?.innerText ?? '';
    try {
      await navigator.clipboard.writeText(code.replace(/\n$/, ''));
      button.textContent = 'Copié';
      status.textContent = 'Code copié dans le presse-papiers.';
    } catch {
      button.textContent = 'Échec';
      status.textContent = 'La copie a échoué.';
    }
    setTimeout(() => {
      button.textContent = 'Copier';
    }, 1600);
  });
});

// ---------- Zoom des captures ----------
const zoomBackground = getComputedStyle(document.documentElement).getPropertyValue('--zoom-bg').trim();
mediumZoom('.prose figure img', { margin: 24, background: zoomBackground || 'rgba(13, 15, 16, 0.94)' });

// ---------- Sommaire : section en cours de lecture ----------
const links = new Map<string, HTMLAnchorElement[]>();
document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]').forEach((link) => {
  const id = link.dataset.tocLink ?? '';
  links.set(id, [...(links.get(id) ?? []), link]);
});
const headings = [...document.querySelectorAll<HTMLElement>('.prose :is(h2, h3)[id]')].filter((h) => links.has(h.id));

if (headings.length > 0 && 'IntersectionObserver' in window) {
  let current = '';
  const setActive = (id: string) => {
    if (id === current) return;
    links.get(current)?.forEach((link) => {
      link.classList.remove('is-active');
      link.removeAttribute('aria-current');
    });
    links.get(id)?.forEach((link) => {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'true');
    });
    current = id;
  };
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) setActive((visible[0].target as HTMLElement).id);
    },
    { rootMargin: '-80px 0px -70% 0px' },
  );
  headings.forEach((heading) => observer.observe(heading));
}

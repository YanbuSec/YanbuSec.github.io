// Scripts communs à toutes les pages : thème, menu mobile, recherche.

// ---------- Thème clair / sombre ----------
const root = document.documentElement;
const themeButtons = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');

function labelThemeButtons() {
  const label = root.dataset.theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre';
  themeButtons.forEach((button) => button.setAttribute('aria-label', label));
}
themeButtons.forEach((button) =>
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* stockage indisponible : le choix vaut pour cette page seulement */
    }
    labelThemeButtons();
  }),
);
labelThemeButtons();

// ---------- Menu mobile ----------
const sidebar = document.getElementById('sidebar');
const scrim = document.querySelector<HTMLElement>('[data-scrim]');
const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');

function setMenu(open: boolean) {
  if (!sidebar || !menuButton) return;
  sidebar.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  if (scrim) scrim.hidden = !open;
  document.body.classList.toggle('menu-open', open);
  if (open) sidebar.querySelector<HTMLElement>('a, button')?.focus();
}
menuButton?.addEventListener('click', () => setMenu(!sidebar?.classList.contains('is-open')));
scrim?.addEventListener('click', () => {
  setMenu(false);
  menuButton?.focus();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && sidebar?.classList.contains('is-open')) {
    setMenu(false);
    menuButton?.focus();
  }
});

// ---------- Recherche (Pagefind) ----------
const dialog = document.getElementById('search-dialog') as HTMLDialogElement | null;
let searchReady: Promise<void> | null = null;

function loadSearch(): Promise<void> {
  searchReady ??= new Promise<void>((resolve, reject) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/pagefind/pagefind-ui.css';
    document.head.append(css);
    const script = document.createElement('script');
    script.src = '/pagefind/pagefind-ui.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Index de recherche introuvable'));
    document.head.append(script);
  })
    .then(() => {
      const { PagefindUI } = window as unknown as {
        PagefindUI: new (options: Record<string, unknown>) => unknown;
      };
      new PagefindUI({ element: '#search', showSubResults: true, showImages: false });
    })
    .catch(() => {
      dialog?.querySelector<HTMLElement>('[data-search-fallback]')?.removeAttribute('hidden');
    });
  return searchReady;
}

function openSearch() {
  if (!dialog || dialog.open) return;
  dialog.showModal();
  loadSearch().then(() => dialog.querySelector<HTMLInputElement>('input')?.focus());
}

document.querySelectorAll('[data-search-open]').forEach((button) => button.addEventListener('click', openSearch));
dialog?.querySelector('[data-search-close]')?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target as HTMLElement;
  if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
  event.preventDefault();
  openSearch();
});

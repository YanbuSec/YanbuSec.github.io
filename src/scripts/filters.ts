// Filtres et tri de l'index des write-ups. Les filtres sont gardés dans l'URL
// (ex. /writeups/?os=Linux&difficulty=Easy) pour pouvoir partager une sélection.
const form = document.querySelector<HTMLFormElement>('[data-filters]');
const list = document.querySelector<HTMLElement>('[data-list]');

if (form && list) {
  const cards = [...list.querySelectorAll<HTMLElement>('.wu-card')];
  const count = document.querySelector<HTMLElement>('[data-count]');
  const empty = document.querySelector<HTMLElement>('[data-empty]');
  const fields = ['q', 'os', 'difficulty', 'tag', 'sort'] as const;
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null;
  const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  const params = new URLSearchParams(location.search);
  for (const name of fields) {
    const value = params.get(name);
    const input = field(name);
    if (!value || !input) continue;
    if (input instanceof HTMLSelectElement && ![...input.options].some((o) => o.value === value)) continue;
    input.value = value;
  }

  const apply = () => {
    const q = normalize(field('q')?.value.trim() ?? '');
    const os = field('os')?.value ?? '';
    const difficulty = field('difficulty')?.value ?? '';
    const tag = field('tag')?.value ?? '';
    const sort = field('sort')?.value ?? 'recent';

    let shown = 0;
    for (const card of cards) {
      const match =
        (!q || normalize(card.textContent ?? '').includes(q)) &&
        (!os || card.dataset.os === os) &&
        (!difficulty || card.dataset.difficulty === difficulty) &&
        (!tag || (card.dataset.tags ?? '').split(' ').includes(tag));
      card.hidden = !match;
      if (match) shown++;
    }

    const num = (el: HTMLElement, key: 'date' | 'level') => Number(el.dataset[key] ?? 0);
    const sorted = [...cards].sort((a, b) => {
      if (sort === 'oldest') return num(a, 'date') - num(b, 'date');
      if (sort === 'easy') return num(a, 'level') - num(b, 'level') || num(b, 'date') - num(a, 'date');
      if (sort === 'hard') return num(b, 'level') - num(a, 'level') || num(b, 'date') - num(a, 'date');
      return num(b, 'date') - num(a, 'date');
    });
    list.append(...sorted);

    if (count) count.textContent = `${shown} résultat${shown > 1 ? 's' : ''}`;
    if (empty) empty.hidden = shown !== 0;

    const next = new URLSearchParams();
    for (const name of fields) {
      const value = field(name)?.value;
      if (value && !(name === 'sort' && value === 'recent')) next.set(name, value);
    }
    const query = next.toString();
    history.replaceState(null, '', query ? `?${query}` : location.pathname);
  };

  form.addEventListener('input', apply);
  form.addEventListener('change', apply);
  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('reset', () => setTimeout(apply));
  document.querySelector('[data-reset]')?.addEventListener('click', () => {
    form.reset();
    apply();
  });
  apply();
}

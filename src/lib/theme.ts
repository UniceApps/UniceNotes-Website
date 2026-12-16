const KEY = 'unicenotes-theme';
type Theme = 'light' | 'dark';

const root = document.documentElement;
const current = (): Theme => (root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

function apply(theme: Theme): void {
  root.setAttribute('data-theme', theme);
  const icon = `mdi ${theme === 'dark' ? 'mdi-white-balance-sunny' : 'mdi-weather-night'}`;
  document.querySelectorAll('[data-theme-icon]').forEach((el) => (el.className = icon));
  document.querySelectorAll('[data-theme-label]').forEach((el) => {
    el.textContent = theme === 'dark' ? 'Passer en clair' : 'Passer en sombre';
  });
}

// bouton(s) [data-toggle-theme], suit le système tant que rien n'est choisi
export function initTheme(): void {
  apply(current());
  document.querySelectorAll('[data-toggle-theme]').forEach((button) =>
    button.addEventListener('click', () => {
      const next: Theme = current() === 'dark' ? 'light' : 'dark';
      localStorage.setItem(KEY, next);
      apply(next);
    }),
  );
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem(KEY)) apply(e.matches ? 'dark' : 'light');
  });
}

const WAVE: Keyframe[] = [0, 14, -8, 14, -4, 10, 0].map((deg) => ({ transform: `rotate(${deg}deg)` }));

// apparition au scroll (en cascade par groupe), 👋 et logo qui tourne
export function initMotion(): void {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  document.querySelectorAll('[data-reveal-group]').forEach((group) =>
    Array.from(group.children as HTMLCollectionOf<HTMLElement>).forEach((el, i) => {
      el.style.setProperty('--d', `${i * 90}ms`);
      items.push(el);
    }),
  );
  items.forEach((el) => el.classList.add('reveal'));
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      }),
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  );
  items.forEach((el) => io.observe(el));

  const wave = document.querySelector('.wave');
  const doWave = () => wave?.animate(WAVE, { duration: 1400, easing: 'ease-in-out' });
  if (wave) {
    setTimeout(doWave, 600);
    document.querySelector('.hero h1')?.addEventListener('mouseenter', doWave);
  }

  document.querySelectorAll('.brand img').forEach((img) =>
    img.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }, { transform: 'rotate(0)' }], {
      duration: 18000,
      iterations: Infinity,
      easing: 'cubic-bezier(0.34,1.56,0.64,1)',
    }),
  );
}

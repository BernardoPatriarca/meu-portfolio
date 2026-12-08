export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const root = document.documentElement;

/** 'pt' or 'en', from <html lang> (set before paint by the inline script). */
export const currentLang = () => (root.lang.toLowerCase().startsWith('pt') ? 'pt' : 'en');

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function scrollToTarget(selector) {
    const el = $(selector);
    if (!el) return;
    el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    // move focus so keyboard and screen reader users land in the section too
    const heading = el.matches('h1, h2') ? el : $('h1, h2', el);
    if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
    }
}

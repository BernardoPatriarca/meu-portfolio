import { $, $$, root } from '../core/dom.js';
import { THEME_COLORS } from '../core/config.js';
import { t } from '../core/strings.js';

// The initial theme is set by the inline script in <head> (saved choice,
// else the OS preference), so there is no flash of the wrong theme.

export const currentTheme = () => root.getAttribute('data-theme');

function apply(theme) {
    root.setAttribute('data-theme', theme);
    $$('meta[name="theme-color"]').forEach(m => m.setAttribute('content', THEME_COLORS[theme]));
    $('#themeBtn')?.setAttribute('aria-pressed', String(theme === 'dark'));
    root.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
}

export function toggleTheme() {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch { /* private mode */ }
    apply(next);
}

export function initTheme() {
    const btn = $('#themeBtn');
    const label = () => btn?.setAttribute('aria-label', t.themeDark);
    label();
    root.addEventListener('langchange', label);
    apply(currentTheme() === 'light' ? 'light' : 'dark');
    btn?.addEventListener('click', toggleTheme);
}

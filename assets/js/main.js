import { $, prefersReducedMotion } from './core/dom.js';
import { initI18n } from './core/i18n.js';
import { initTheme } from './components/theme.js';
import { initNav } from './components/nav.js';
import { initCopyEmail } from './components/toast.js';

// Above the fold: language, theme, nav, copy email. Everything else loads on demand.

initI18n();
initTheme();
initNav();
initCopyEmail();

// Command menu: shortcut label per platform, module loaded on first use
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const key = $('#cmdkKey');
if (key) key.textContent = isMac ? '⌘K' : 'Ctrl K';

const palette = () => import('./components/command-palette.js');
$('#cmdkBtn')?.addEventListener('click', () => palette().then(m => m.openPalette()));
document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        palette().then(m => m.togglePalette());
    }
});

// GitHub data: fetched only when the section gets close to the viewport
const gh = $('#github');
if (gh) {
    new IntersectionObserver((entries, obs) => {
        if (!entries[0].isIntersecting) return;
        obs.disconnect();
        import('./components/github.js').then(m => m.loadGitHub());
    }, { rootMargin: '400px' }).observe(gh);
}

// Project screen reels: wired up when the cards get close
const projects = $('.projects');
if (projects) {
    new IntersectionObserver((entries, obs) => {
        if (!entries[0].isIntersecting) return;
        obs.disconnect();
        import('./components/reel.js').then(m => m.initReels());
    }, { rootMargin: '600px' }).observe(projects);
}

// Aurora WebGL background: desktop only, never with reduced motion or Save-Data
const wantsAurora = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 960px)').matches
    && !prefersReducedMotion()
    && !navigator.connection?.saveData;

if (wantsAurora) {
    const load = () => import('./components/aurora-gl.js').then(m => m.initAurora());
    if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 2500 });
    else setTimeout(load, 1200);
}

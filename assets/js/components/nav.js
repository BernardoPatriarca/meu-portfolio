import { $, $$ } from '../core/dom.js';
import { t } from '../core/strings.js';

// Mobile disclosure menu + highlighting the section in view.

function initMenu() {
    const btn = $('#menuBtn');
    const panel = $('#mobileNav');
    if (!btn || !panel) return;

    const set = open => {
        btn.setAttribute('aria-expanded', String(open));
        btn.setAttribute('aria-label', open ? t.menuClose : t.menuOpen);
        panel.hidden = !open;
    };
    set(false);
    document.documentElement.addEventListener('langchange', () => set(!panel.hidden));

    btn.addEventListener('click', () => set(panel.hidden));
    panel.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !panel.hidden) {
            set(false);
            btn.focus();
        }
    });
    matchMedia('(min-width: 1180px)').addEventListener('change', e => { if (e.matches) set(false); });
}

function initCurrentSection() {
    const links = $$('.site-nav a[href^="#"]');
    const byId = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const sections = [...byId.keys()].map(id => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return;

    const io = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            links.forEach(a => a.removeAttribute('aria-current'));
            byId.get(entry.target.id)?.setAttribute('aria-current', 'true');
        }
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => io.observe(s));
}

export function initNav() {
    initMenu();
    initCurrentSection();
}

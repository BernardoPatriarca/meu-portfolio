import { $, $$, root, currentLang } from './dom.js';

// English is the source, written in index.html. Portuguese comes from
// assets/js/i18n/pt.js, loaded only when needed. The first time a language
// is applied, the English values are captured from the DOM so switching
// back needs no second dictionary.
//
//   data-i18n="key"                    → element content (may contain markup)
//   data-i18n-attr="alt:key;title:key" → attributes

const original = new WeakMap();
const meta = {
    title: document.title,
    description: $('meta[name="description"]')?.getAttribute('content') ?? ''
};
let pt = null;

const attrPairs = el => (el.dataset.i18nAttr || '').split(';').filter(Boolean).map(p => p.split(':'));

function originalOf(el) {
    let o = original.get(el);
    if (!o) {
        o = { html: el.hasAttribute('data-i18n') ? el.innerHTML : null, attrs: {} };
        for (const [attr] of attrPairs(el)) o.attrs[attr] = el.getAttribute(attr);
        original.set(el, o);
    }
    return o;
}

function apply(dict) {
    for (const el of $$('[data-i18n], [data-i18n-attr]')) {
        const o = originalOf(el);
        if (o.html !== null) el.innerHTML = dict?.[el.dataset.i18n] ?? o.html;
        for (const [attr, key] of attrPairs(el)) el.setAttribute(attr, dict?.[key] ?? o.attrs[attr]);
    }
    document.title = dict?.['meta.title'] ?? meta.title;
    $('meta[name="description"]')?.setAttribute('content', dict?.['meta.description'] ?? meta.description);
}

function syncSwitch() {
    const lang = currentLang();
    $$('.lang-switch [data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
}

export async function setLang(lang, { save = true } = {}) {
    if (lang === 'pt' && !pt) {
        try {
            pt = (await import('../i18n/pt.js')).default;
        } catch {
            lang = 'en'; // dictionary failed to load: stay readable
        }
    }
    apply(lang === 'pt' ? pt : null);
    root.lang = lang === 'pt' ? 'pt-BR' : 'en';
    if (save) {
        try { localStorage.setItem('lang', lang); } catch { /* private mode */ }
    }
    syncSwitch();
    root.classList.remove('i18n-pending');
    root.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
}

export function toggleLang() {
    return setLang(currentLang() === 'pt' ? 'en' : 'pt');
}

export function initI18n() {
    $$('.lang-switch [data-lang]').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.dataset.lang !== currentLang()) setLang(btn.dataset.lang);
        });
    });
    syncSwitch();
    // the inline script already picked Portuguese: translate now
    if (currentLang() === 'pt') setLang('pt', { save: false });
}

import { $, norm, scrollToTarget, currentLang } from '../core/dom.js';
import { SOCIAL, SECTIONS, RESUME_URLS } from '../core/config.js';
import { t } from '../core/strings.js';
import { copyEmail } from './toast.js';
import { toggleTheme } from './theme.js';
import { toggleLang } from '../core/i18n.js';

// Loaded on first use (⌘K / Ctrl K or the header button), see main.js.
// Pattern: dialog + combobox input + listbox, with aria-activedescendant.

const openLink = url => window.open(url, '_blank', 'noopener');

// built on every open, so labels follow the current language
const buildActions = () => [
    ...SECTIONS.map(id => ({ label: t.goTo(t.sections[id]), tag: t.tagSection, run: () => scrollToTarget(`#${id}`) })),
    { label: t.copyEmail, tag: t.tagAction, run: copyEmail },
    { label: t.downloadResume, tag: t.tagAction, run: () => { location.href = RESUME_URLS[currentLang()]; } },
    { label: t.switchLang, tag: t.tagAction, run: toggleLang },
    { label: t.toggleTheme, tag: t.tagAction, run: toggleTheme },
    { label: t.backToTop, tag: t.tagAction, run: () => scrollToTarget('#top') },
    { label: t.openZelaApp, tag: t.tagLink, run: () => openLink('https://zela-tcc.netlify.app/') },
    { label: t.openZela, tag: t.tagLink, run: () => openLink(`${SOCIAL.github}/zela`) },
    { label: t.openGitHub, tag: t.tagLink, run: () => openLink(SOCIAL.github) },
    { label: t.openLinkedIn, tag: t.tagLink, run: () => openLink(SOCIAL.linkedin) }
];

let ACTIONS = [];

const modal = $('#cmdk');
const input = $('#cmdkInput');
const list = $('#cmdkList');

let filtered = ACTIONS;
let selected = 0;
let returnFocus = null;

function render() {
    list.replaceChildren();
    input.removeAttribute('aria-activedescendant');

    if (!filtered.length) {
        const empty = document.createElement('li');
        empty.className = 'cmdk-empty';
        empty.textContent = t.noResults;
        list.appendChild(empty);
        return;
    }

    filtered.forEach((item, i) => {
        const li = document.createElement('li');
        li.id = `cmdk-opt-${i}`;
        li.className = 'cmdk-item';
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(i === selected));

        const label = document.createElement('span');
        label.textContent = item.label;
        const tag = document.createElement('span');
        tag.className = 'ci-tag';
        tag.textContent = item.tag;
        li.append(label, tag);

        li.addEventListener('click', () => execute(item));
        li.addEventListener('mousemove', () => select(i));
        list.appendChild(li);
    });
    input.setAttribute('aria-activedescendant', `cmdk-opt-${selected}`);
}

function select(i) {
    if (i === selected) return;
    list.children[selected]?.setAttribute('aria-selected', 'false');
    selected = i;
    const el = list.children[selected];
    el?.setAttribute('aria-selected', 'true');
    el?.scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', `cmdk-opt-${selected}`);
}

export function openPalette() {
    if (!modal.hidden) return;
    returnFocus = document.activeElement;
    ACTIONS = buildActions();
    modal.hidden = false;
    input.value = '';
    filtered = ACTIONS;
    selected = 0;
    render();
    input.focus();
    document.body.style.overflow = 'hidden';
}

export function closePalette({ restore = true } = {}) {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (restore) returnFocus?.focus?.();
}

export function togglePalette() {
    modal.hidden ? openPalette() : closePalette();
}

function execute(item) {
    closePalette({ restore: false });
    item.run();
}

input.addEventListener('input', () => {
    const q = norm(input.value.trim());
    filtered = q ? ACTIONS.filter(a => norm(`${a.label} ${a.tag}`).includes(q)) : ACTIONS;
    selected = 0;
    render();
});

input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!filtered.length) return;
        const step = e.key === 'ArrowDown' ? 1 : -1;
        select((selected + step + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selected]) execute(filtered[selected]);
    } else if (e.key === 'Escape') {
        e.preventDefault();
        closePalette();
    } else if (e.key === 'Tab') {
        // the input is the only focusable element in the dialog
        e.preventDefault();
    }
});

modal.addEventListener('click', e => { if (e.target === modal) closePalette(); });

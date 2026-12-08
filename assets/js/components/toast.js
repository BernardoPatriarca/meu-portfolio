import { $ } from '../core/dom.js';
import { EMAIL } from '../core/config.js';
import { t } from '../core/strings.js';

let timer;

export function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove('show'), 2400);
}

export async function copyEmail() {
    try {
        await navigator.clipboard.writeText(EMAIL);
        showToast(t.emailCopied);
    } catch {
        // clipboard blocked: show the address so it can be copied by hand
        showToast(EMAIL);
    }
}

export function initCopyEmail() {
    $('#copyEmail')?.addEventListener('click', copyEmail);
}

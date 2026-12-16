import { $, $$, root, prefersReducedMotion } from '../core/dom.js';
import { t } from '../core/strings.js';

// Screen reels on the project cards: each slide shows for --reel-dur, and the
// progress bar under it is the clock (its animationend advances the reel), so
// pausing the bar pauses everything. Pauses on hover, keyboard focus, when the
// card is off screen or the tab is hidden, and with the pause button. With
// reduced motion nothing moves on its own: the segments still switch screens.

const STAGGER = 1600; // ms between the three reels, so they never flip together

class Reel {
    constructor(el, index) {
        this.el = el;
        this.track = $('.reel-track', el);
        this.slides = $$('.reel-slide', el);
        this.dots = $('.reel-dots', el);
        this.toggle = $('.reel-toggle', el);
        this.current = 0;
        this.holds = new Set(); // reasons to be paused right now

        this.buttons = this.slides.map((_, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'reel-dot';
            b.innerHTML = '<i></i>';
            b.addEventListener('click', () => this.go(i));
            this.dots.append(b);
            return b;
        });
        this.dots.addEventListener('keydown', e => {
            const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (!step) return;
            e.preventDefault();
            this.go(this.current + step);
            this.buttons[this.current].focus();
        });
        this.dots.addEventListener('animationend', e => {
            if (e.target.parentElement === this.buttons[this.current]) this.go(this.current + 1);
        });

        this.toggle.addEventListener('click', () => this.setStopped(!this.holds.has('user')));

        el.addEventListener('pointerenter', e => e.pointerType === 'mouse' && this.hold('hover', true));
        el.addEventListener('pointerleave', () => this.hold('hover', false));
        el.addEventListener('focusin', e => e.target.matches(':focus-visible') && this.hold('focus', true));
        el.addEventListener('focusout', e => !el.contains(e.relatedTarget) && this.hold('focus', false));
        this.swipe();

        // first cycle starts part-way through, so the cards take turns
        el.style.setProperty('--reel-offset', `${-index * STAGGER}ms`);
        el.querySelector('.reel-ui').hidden = false;
        this.labels();
        this.go(0);
        if (prefersReducedMotion()) this.setStopped(true);
    }

    go(i) {
        const n = this.slides.length;
        this.current = (i + n) % n;
        this.slides.forEach((s, j) => {
            const on = j === this.current;
            s.classList.toggle('is-active', on);
            if (on) s.removeAttribute('aria-hidden');
            else s.setAttribute('aria-hidden', 'true');
        });
        this.buttons.forEach((b, j) => {
            if (j === this.current) b.setAttribute('aria-current', 'true');
            else b.removeAttribute('aria-current');
        });
        this.restart();
    }

    // re-trigger the fill and the slow zoom on the new slide
    restart() {
        if (this.started) this.el.style.setProperty('--reel-offset', '0ms');
        this.started = true;
        this.el.classList.remove('is-running');
        void this.el.offsetWidth;
        this.el.classList.add('is-running');
    }

    hold(reason, on) {
        if (on) this.holds.add(reason);
        else this.holds.delete(reason);
        this.el.classList.toggle('is-paused', this.holds.size > 0);
    }

    setStopped(stopped) {
        this.hold('user', stopped);
        this.el.classList.toggle('is-stopped', stopped);
        // stopped: screen readers hear the new slide; running: stay quiet
        this.track.setAttribute('aria-live', stopped ? 'polite' : 'off');
        if (!stopped) this.restart();
        this.labels();
    }

    labels() {
        const stopped = this.holds.has('user');
        this.toggle.setAttribute('aria-label', stopped ? t.reelPlay : t.reelPause);
        this.toggle.setAttribute('aria-pressed', String(stopped));
        this.buttons.forEach((b, i) => {
            const cap = $('[data-i18n]', this.slides[i])?.textContent ?? '';
            b.setAttribute('aria-label', t.reelShow(i + 1, this.slides.length, cap));
        });
    }

    swipe() {
        let x0 = null;
        this.track.addEventListener('pointerdown', e => { x0 = e.clientX; });
        this.track.addEventListener('pointerup', e => {
            if (x0 === null) return;
            const dx = e.clientX - x0;
            x0 = null;
            if (Math.abs(dx) > 40) this.go(this.current + (dx < 0 ? 1 : -1));
        });
        this.track.addEventListener('pointercancel', () => { x0 = null; });
    }
}

export function initReels() {
    const reels = $$('[data-reel]').map((el, i) => new Reel(el, i));
    if (!reels.length) return;

    const io = new IntersectionObserver(entries => {
        for (const e of entries) reels.find(r => r.el === e.target)?.hold('offscreen', !e.isIntersecting);
    }, { threshold: 0.35 });
    reels.forEach(r => io.observe(r.el));

    document.addEventListener('visibilitychange', () => reels.forEach(r => r.hold('hidden', document.hidden)));
    root.addEventListener('langchange', () => reels.forEach(r => r.labels()));
}

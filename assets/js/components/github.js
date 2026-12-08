import { $, root } from '../core/dom.js';
import { GH_USER, HIDDEN_REPOS } from '../core/config.js';
import { locale } from '../core/strings.js';

// Live GitHub activity: profile numbers, most used languages and the
// repositories updated most recently. Two unauthenticated calls, cached in
// sessionStorage (the public API allows 60 requests per hour per IP). On any
// failure the section shows a link to the profile instead.

const CACHE_KEY = 'gh-live-v3';

// GitHub's own language colors, so the bar reads like the one on GitHub
const LANG_COLORS = {
    Java: '#B07219', TypeScript: '#3178C6', JavaScript: '#F1E05A', HTML: '#E34C26',
    CSS: '#663399', SCSS: '#C6538C', Dart: '#00B4AB', Python: '#3572A5', 'C++': '#F34B7D',
    C: '#555555', Shell: '#89E051', Kotlin: '#A97BFF', Go: '#00ADD8', PHP: '#4F5D95'
};
const OTHER_COLOR = '#8B8AA8';
const colorOf = name => LANG_COLORS[name] || OTHER_COLOR;

let data = null;

async function fetchData() {
    try {
        const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
        if (cached) return cached;
    } catch { /* storage unavailable or corrupt: go to the network */ }

    const get = url => fetch(url, { headers: { Accept: 'application/vnd.github+json' } })
        .then(r => (r.ok ? r.json() : Promise.reject(new Error(`GitHub API ${r.status}`))));

    const [user, repos] = await Promise.all([
        get(`https://api.github.com/users/${GH_USER}`),
        get(`https://api.github.com/users/${GH_USER}/repos?per_page=100&type=owner&sort=pushed`)
    ]);

    const own = repos.filter(r => !r.fork && !HIDDEN_REPOS.includes(r.name));
    const counts = {};
    own.forEach(r => { if (r.language) counts[r.language] = (counts[r.language] || 0) + 1; });
    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;

    const result = {
        repos: user.public_repos,
        followers: user.followers,
        stars: own.reduce((sum, r) => sum + r.stargazers_count, 0),
        since: new Date(user.created_at).getFullYear(),
        langs: Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6)
            .map(([name, n]) => ({ name, pct: Math.round((n / total) * 100) })),
        recent: own
            .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
            .slice(0, 5)
            .map(r => ({ name: r.name, url: r.html_url, lang: r.language, pushed: r.pushed_at }))
    };

    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(result)); } catch { /* quota or private mode */ }
    return result;
}

function timeAgo(iso) {
    const rtf = new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' });
    const days = Math.round((new Date(iso) - Date.now()) / 86400000);
    if (Math.abs(days) < 30) return rtf.format(days, 'day');
    const months = Math.round(days / 30);
    if (Math.abs(months) < 12) return rtf.format(months, 'month');
    return rtf.format(Math.round(months / 12), 'year');
}

const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
};

const dot = color => {
    const d = el('span', 'gh-dot');
    d.style.background = color; // CSSOM, allowed by the CSP (no inline style attribute)
    return d;
};

function render(d) {
    const fmt = new Intl.NumberFormat(locale());
    for (const key of ['repos', 'stars', 'followers']) {
        const node = $(`[data-gh="${key}"]`);
        if (node) node.textContent = fmt.format(d[key]);
    }
    const since = $('[data-gh="since"]');
    if (since) since.textContent = d.since;

    const bar = $('#ghBar');
    const legend = $('#ghLegend');
    bar.replaceChildren(...d.langs.map(l => {
        const seg = el('i');
        seg.style.width = `${l.pct}%`;
        seg.style.background = colorOf(l.name);
        return seg;
    }));
    legend.replaceChildren(...d.langs.map(l => {
        const li = el('li');
        li.append(dot(colorOf(l.name)), el('span', 'gh-lang-name', l.name), el('span', 'gh-lang-pct', `${l.pct}%`));
        return li;
    }));

    $('#ghRecent').replaceChildren(...d.recent.map(r => {
        const a = el('a', 'gh-repo');
        a.href = r.url;
        a.target = '_blank';
        a.rel = 'noopener';
        const meta = el('span', 'gh-repo-meta');
        if (r.lang) {
            const lang = el('span', 'gh-repo-lang');
            lang.append(dot(colorOf(r.lang)), document.createTextNode(r.lang));
            meta.append(lang);
        }
        meta.append(el('span', null, timeAgo(r.pushed)));
        a.append(el('span', 'gh-repo-name', r.name), meta);
        const li = el('li');
        li.append(a);
        return li;
    }));

    $('#gh').dataset.state = 'ready';
}

export async function loadGitHub() {
    const wrap = $('#gh');
    if (!wrap) return;
    wrap.dataset.state = 'loading';
    try {
        data = await fetchData();
        render(data);
    } catch {
        wrap.dataset.state = 'error';
    }
}

// numbers and relative dates are localized: redraw when the language changes
root.addEventListener('langchange', () => { if (data) render(data); });

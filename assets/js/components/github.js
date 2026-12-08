import { $, $$ } from '../core/dom.js';
import { GH_USER, FEATURED_REPOS } from '../core/config.js';
import { t, locale } from '../core/strings.js';

// Progressive enhancement: the repo cards are static HTML. When the API
// answers, each card gains language, stars and last update. On any failure
// (offline, rate limit, CSP) the static cards simply stay as they are.

const CACHE_KEY = 'gh-featured-v2';

const fmtDate = iso => new Date(iso).toLocaleDateString(locale, { month: 'short', year: 'numeric' });

async function fetchRepos() {
    try {
        const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
        if (cached) return cached;
    } catch { /* storage unavailable or corrupt: go to the network */ }

    const res = await fetch(`https://api.github.com/users/${GH_USER}/repos?per_page=100&type=owner`, {
        headers: { Accept: 'application/vnd.github+json' }
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const all = await res.json();

    const data = all
        .filter(r => FEATURED_REPOS.includes(r.name))
        .map(r => ({ name: r.name, lang: r.language, stars: r.stargazers_count, pushed: r.pushed_at }));

    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch { /* quota or private mode */ }
    return data;
}

function render(repos) {
    const byName = new Map(repos.map(r => [r.name, r]));
    $$('#repos [data-repo]').forEach(card => {
        const r = byName.get(card.dataset.repo);
        const meta = $('.repo-meta', card);
        if (!r || !meta) return;
        const parts = [r.lang, r.stars ? t.stars(r.stars) : null, r.pushed ? t.updated(fmtDate(r.pushed)) : null]
            .filter(Boolean);
        meta.replaceChildren(...parts.map(text => {
            const span = document.createElement('span');
            span.textContent = text;
            return span;
        }));
    });
}

export async function loadGitHub() {
    try {
        render(await fetchRepos());
    } catch {
        /* keep the static cards */
    }
}

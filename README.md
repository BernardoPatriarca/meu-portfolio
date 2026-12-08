<div align="center">

<img src="assets/brand/bp-icone.svg" width="64" height="64" alt="" />

# Bernardo Patriarca · Portfolio

**Personal site of a full-stack engineer (Java, Angular).** No framework and no build step: HTML, CSS and vanilla JS modules. What is in this repo is exactly what ships.

[**bernardopatriarca.netlify.app →**](https://bernardopatriarca.netlify.app)

</div>

---

## Who it is for

A recruiter or hiring manager for a remote, international role who has 30 to 90 seconds. The first screen answers who, what and how to reach me. Everything after it is evidence of what I know: my main project (Zela, written by hand) in technical detail, experience, the technologies I work with and live GitHub activity.

## Structure

```
index.html              all content (the only page)
netlify.toml            security and cache headers
robots.txt · sitemap.xml · site.webmanifest
assets/
├── brand/              logo A (favicon, icon, PNG icons, Open Graph image)
├── fonts/              Inter 400/600, JetBrains Mono 400/700 (latin WOFF2)
├── img/                portrait + project screenshots (AVIF/WebP/JPG, 3 widths)
├── css/
│   ├── base/tokens.css Aurora primitives + semantic tokens per theme
│   ├── base/base.css   fonts, reset, type, layout, focus
│   ├── components.css  header, buttons, chips, cards, command menu, toast, footer
│   └── sections.css    hero, work, experience, skills, GitHub, contact
└── js/
    ├── main.js         boots the page; everything below the fold is lazy
    ├── core/           config (data), strings (JS copy), i18n, dom helpers, rAF loop
    ├── i18n/pt.js      Portuguese text for every data-i18n key in index.html
    └── components/     theme, nav, toast, command menu, GitHub, aurora shader
```

Page order: hero → Work (Zela, other projects) → Experience (jobs, education, languages) → Skills → GitHub (live) → Contact.

## Identity

Logo A, the "b+p ligature": the b rises, the p descends, and they share one bowl. The green square is the core, the only accent point of the brand. Palette **Aurora**: ink `#05041A` as the dark base, mist `#F7F8FF` as the light one, **aurora** `#2EE6A8` (`#0B7F5C` on light backgrounds) as the accent, and violet `#7C6CFF` for support only (glows, gradients). Type is JetBrains Mono Bold for headings and code, Inter for text.

Components never use the palette directly. They use the semantic tokens (`--bg`, `--surface`, `--text`, `--muted`, `--accent`, `--accent-text`, `--accent-surface`, `--line`), which `tokens.css` remaps for each theme. Every text/background pair meets WCAG AA in both themes.

## Decisions

- **No build step, on purpose.** CSS is 4 files linked in parallel, not chained `@import`s. JS is native ES modules: theme, nav and copy-email load with the page; the command menu, the GitHub data and the WebGL background load only when needed. The cost is no minification and no content hashes, so CSS and JS revalidate on each visit (ETag) while fonts and brand files cache for a year.
- **One WebGL element, written by hand.** A slow aurora field behind the hero, about 100 lines with no library. It loads only on desktop with a fine pointer, after the page is idle, never with `prefers-reduced-motion` or Save-Data. It renders at half resolution and pauses offscreen and in background tabs. A CSS gradient is the fallback.
- **Live GitHub activity.** Profile numbers, most used languages and recently updated repositories come from the public API (two requests, cached in `sessionStorage`). If the API fails or hits its rate limit, the section shows a link to the profile instead.
- **Restraint over effects.** No preloader, intro, custom cursor, scroll-jacking or marquees. Motion is limited to hover transitions and the hero background.
- **English and Portuguese, one page.** English is written in `index.html`; elements marked `data-i18n` / `data-i18n-attr` get their Portuguese text from `assets/js/i18n/pt.js`, loaded only when Portuguese is chosen (EN | PT switch in the header, saved in `localStorage`; the first visit follows the browser language, and `?lang=pt` works in links). Strings created by JS live in `assets/js/core/strings.js`.

## Accessibility and performance

- One visible `h1`, ordered headings, landmarks, skip link, visible focus ring, 44px targets, theme toggle with `aria-pressed` that follows the OS on first visit, and a keyboard-driven command menu (⌘K / Ctrl K) with focus restore.
- Lighthouse mobile, local server with gzip: Performance 99, Accessibility 100, Best Practices 100, SEO 100 in both languages. LCP 1.8 s, CLS 0, about 21 requests and 150 KB on first load. axe-core reports no violations in either theme or language at 375px or 1440px.

## Running locally

```bash
git clone https://github.com/BernardoPatriarca/meu-portfolio.git
cd meu-portfolio
python3 -m http.server 4173
```

Open <http://localhost:4173>. ES modules do not load from `file://`.

## Editing

| What | Where |
| --- | --- |
| Email, socials, command menu sections, repos hidden from GitHub activity | `assets/js/core/config.js` |
| Portuguese text | `assets/js/i18n/pt.js` (same key as the `data-i18n` in the page) |
| A new project card | copy a `<li class="project card">` in `index.html`, add its images and its `pt.js` keys |
| Text created by JS (toasts, command menu) | `assets/js/core/strings.js` |
| Colors, radii, fonts | `assets/css/base/tokens.css` |
| The inline theme script in `<head>` | if you change it, update its `sha256` in the CSP in `netlify.toml` |

Open items are marked `TODO(bernardo)` in `index.html`.

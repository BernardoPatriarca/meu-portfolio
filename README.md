<div align="center">

<img src="assets/brand/bp-icone.svg" width="64" height="64" alt="" />

# Bernardo Patriarca · Portfolio

**Personal site of a full-stack engineer (Java, Angular).** No framework and no build step: HTML, CSS and vanilla JS modules. What is in this repo is exactly what ships.

[**bernardopatriarca.netlify.app →**](https://bernardopatriarca.netlify.app)

</div>

---

## Who it is for

A recruiter or hiring manager for a remote, international role who has 30 to 90 seconds. The first screen answers who, what and how to reach me. Everything after it is evidence: how I work (spec-driven development with AI agents), one real case study, experience and skills.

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
│   └── sections.css    hero, how I build, work, experience, skills, GitHub, contact
└── js/
    ├── main.js         boots the page; everything below the fold is lazy
    ├── core/           config (data), strings (UI copy), dom helpers, rAF loop
    └── components/     theme, nav, toast, command menu, GitHub, aurora shader
```

Page order: hero → How I build → Work (Zela case study, study projects) → Experience → Skills → GitHub → Contact.

## Identity

Logo A, the "b+p ligature": the b rises, the p descends, and they share one bowl. The green square is the core, the only accent point of the brand. Palette **Aurora**: ink `#05041A` as the dark base, mist `#F7F8FF` as the light one, **aurora** `#2EE6A8` (`#0B7F5C` on light backgrounds) as the accent, and violet `#7C6CFF` for support only (glows, gradients). Type is JetBrains Mono Bold for headings and code, Inter for text.

Components never use the palette directly. They use the semantic tokens (`--bg`, `--surface`, `--text`, `--muted`, `--accent`, `--accent-text`, `--accent-surface`, `--line`), which `tokens.css` remaps for each theme. Every text/background pair meets WCAG AA in both themes.

## Decisions

- **No build step, on purpose.** CSS is 4 files linked in parallel, not chained `@import`s. JS is native ES modules: theme, nav and copy-email load with the page; the command menu, the GitHub data and the WebGL background load only when needed. The cost is no minification and no content hashes, so CSS and JS revalidate on each visit (ETag) while fonts and brand files cache for a year.
- **One WebGL element, written by hand.** A slow aurora field behind the hero, about 100 lines with no library. It loads only on desktop with a fine pointer, after the page is idle, never with `prefers-reduced-motion` or Save-Data. It renders at half resolution and pauses offscreen and in background tabs. A CSS gradient is the fallback.
- **Content works without JS.** The GitHub cards are static HTML; the API only adds language, stars and last update (cached in `sessionStorage`). If the API fails or hits its rate limit, nothing breaks.
- **Restraint over effects.** No preloader, intro, custom cursor, scroll-jacking or marquees. Motion is limited to hover transitions and the hero background.
- **Ready for a second language.** Page copy lives in `index.html`. Strings created by JS live in `assets/js/core/strings.js`, so a Portuguese version means a translated page plus a `pt` object.

## Accessibility and performance

- One visible `h1`, ordered headings, landmarks, skip link, visible focus ring, 44px targets, theme toggle with `aria-pressed` that follows the OS on first visit, and a keyboard-driven command menu (⌘K / Ctrl K) with focus restore.
- Lighthouse mobile, local server with gzip: Performance 99, Accessibility 100, Best Practices 100, SEO 100. LCP 1.8 s, CLS 0, 19 requests, ~127 KB on first load. axe-core reports no violations in either theme at 375px or 1440px.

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
| Email, socials, featured repos, command menu sections | `assets/js/core/config.js` |
| Text created by JS (toasts, command menu) | `assets/js/core/strings.js` |
| Colors, radii, fonts | `assets/css/base/tokens.css` |
| The inline theme script in `<head>` | if you change it, update its `sha256` in the CSP in `netlify.toml` |

Open items are marked `TODO(bernardo)` in `index.html`.

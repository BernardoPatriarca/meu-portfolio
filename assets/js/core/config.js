// Data that changes often lives here. Copy lives in index.html and strings.js.

export const EMAIL = 'bernardopatriarca2026@gmail.com';
export const GH_USER = 'BernardoPatriarca';
export const RESUME_URL = '/resume.pdf';

export const SOCIAL = {
    github: `https://github.com/${GH_USER}`,
    linkedin: 'https://www.linkedin.com/in/bernardopatriarca/'
};

// Repos shown in the GitHub section. Order matters. Each one also needs its
// static card in index.html, so the section works without the API.
export const FEATURED_REPOS = ['zela', 'meu-portfolio', 'catalogo-filmes-series', 'prime-crm'];

// Sections reachable from the command menu.
export const SECTIONS = [
    { id: '#how', label: 'How I build' },
    { id: '#work', label: 'Work' },
    { id: '#experience', label: 'Experience' },
    { id: '#skills', label: 'Skills' },
    { id: '#github', label: 'GitHub' },
    { id: '#contact', label: 'Contact' }
];

export const THEME_COLORS = { dark: '#05041A', light: '#F7F8FF' };

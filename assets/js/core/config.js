// Data that changes often lives here. Copy lives in index.html and strings.js.

export const EMAIL = 'bernardopatriarca2026@gmail.com';
export const GH_USER = 'BernardoPatriarca';
// Resume per language: English is the default, Portuguese is the Brazilian CV.
export const RESUME_URLS = { en: '/resume.pdf', pt: '/curriculo.pdf' };

export const SOCIAL = {
    github: `https://github.com/${GH_USER}`,
    linkedin: 'https://www.linkedin.com/in/bernardopatriarca/'
};

// Repos left out of "Recently updated" in the GitHub section (forks are always left out).
export const HIDDEN_REPOS = [GH_USER]; // profile README repo: not a project

// Sections reachable from the command menu (labels in strings.js).
export const SECTIONS = ['work', 'experience', 'skills', 'github', 'contact'];

export const THEME_COLORS = { dark: '#05041A', light: '#F7F8FF' };

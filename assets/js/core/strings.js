// Every string the JS puts on screen. A Portuguese version would be a `pt`
// object with the same keys, picked from <html lang>.

const en = {
    themeDark: 'Dark theme',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    emailCopied: 'Email copied',
    goTo: label => `Go to ${label}`,
    tagSection: 'section',
    tagAction: 'action',
    tagLink: 'link',
    copyEmail: 'Copy email address',
    toggleTheme: 'Switch light or dark theme',
    downloadResume: 'Download résumé (PDF)',
    backToTop: 'Back to top',
    openGitHub: 'Open GitHub profile',
    openLinkedIn: 'Open LinkedIn profile',
    openZela: 'Open the Zela repository',
    noResults: 'No matches.',
    stars: n => `★ ${n}`,
    updated: date => `Updated ${date}`,
    publicRepos: n => `${n} public repositories`
};

export const t = en;
export const locale = 'en-US';

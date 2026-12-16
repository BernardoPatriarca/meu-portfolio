import { currentLang } from './dom.js';

// Every string the JS puts on screen, per language. Page copy is in
// index.html (English) and assets/js/i18n/pt.js (Portuguese).

const STRINGS = {
    en: {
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
        switchLang: 'Ver em português',
        downloadResume: 'Download resume (PDF)',
        backToTop: 'Back to top',
        openGitHub: 'Open GitHub profile',
        openLinkedIn: 'Open LinkedIn profile',
        openZela: 'Open the Zela repository',
        openZelaApp: 'Open the Zela live app',
        noResults: 'No matches.',
        reelPause: 'Pause the screen slideshow',
        reelPlay: 'Play the screen slideshow',
        reelShow: (i, n, name) => `Show screen ${i} of ${n}: ${name}`,
        stars: n => `★ ${n}`,
        updated: date => `Updated ${date}`,
        sections: {
            work: 'Work', experience: 'Experience',
            skills: 'Skills', github: 'GitHub', contact: 'Contact'
        }
    },
    pt: {
        themeDark: 'Tema escuro',
        menuOpen: 'Abrir menu',
        menuClose: 'Fechar menu',
        emailCopied: 'E-mail copiado',
        goTo: label => `Ir para ${label}`,
        tagSection: 'seção',
        tagAction: 'ação',
        tagLink: 'link',
        copyEmail: 'Copiar endereço de e-mail',
        toggleTheme: 'Alternar tema claro ou escuro',
        switchLang: 'View in English',
        downloadResume: 'Baixar currículo (PDF)',
        backToTop: 'Voltar ao topo',
        openGitHub: 'Abrir perfil no GitHub',
        openLinkedIn: 'Abrir perfil no LinkedIn',
        openZela: 'Abrir o repositório do Zela',
        openZelaApp: 'Abrir o Zela no ar',
        noResults: 'Nada encontrado.',
        reelPause: 'Pausar a troca de telas',
        reelPlay: 'Retomar a troca de telas',
        reelShow: (i, n, name) => `Mostrar tela ${i} de ${n}: ${name}`,
        stars: n => `★ ${n}`,
        updated: date => `Atualizado em ${date}`,
        sections: {
            work: 'Projetos', experience: 'Experiência',
            skills: 'Tecnologias', github: 'GitHub', contact: 'Contato'
        }
    }
};

/** t.key always reads the current language, falling back to English. */
export const t = new Proxy({}, {
    get: (_, key) => STRINGS[currentLang()][key] ?? STRINGS.en[key]
});

export const locale = () => (currentLang() === 'pt' ? 'pt-BR' : 'en-US');

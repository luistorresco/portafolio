export const translations: Record<string, Record<string, string>> = {
  es: {
    about: 'Sobre mí',
    universe: 'Universo',
    skills: 'Tecnologías',
    projects: 'Proyectos',
    experience: 'Experiencia',
    contact: 'Contacto',
    hire: 'Contratar',
    hireLinkedin: 'Contratar en LinkedIn',
  },
  en: {
    about: 'About me',
    universe: 'Universe',
    skills: 'Technologies',
    projects: 'Projects',
    experience: 'Experience',
    contact: 'Contact',
    hire: 'Hire me',
    hireLinkedin: 'Hire on LinkedIn',
  },
};

export function applyLang(lang: string) {
  const dict = translations[lang] || translations.es;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key && dict[key]) el.textContent = dict[key];
  });
  document.documentElement.setAttribute('lang', lang);
  try { localStorage.setItem('lang', lang); } catch (e) {}
}

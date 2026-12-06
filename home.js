'use strict';
const STRINGS = {
  es: {
    skip: 'Ir al contenido',
    metaDescription: 'Jhoan Salinas. Diseño analógico para comunicaciones digitales, enlaces wireline de alta velocidad y materiales de aprendizaje basados en herramientas de código abierto.',
    pageTitle: 'Jhoan Salinas — Ingeniero de Diseño Analógico (SerDes)',
    brandAria: 'Jhoan Salinas, inicio',
    navAria: 'Secciones',
    toolsAria: 'Herramientas',
    navAbout: 'Sobre mí',
    navLearning: 'Aprendizaje',
    navOther: 'Otros',
    navContact: 'Contacto',
    heroText: 'Diseño circuitos analógicos para enlaces de alta velocidad: SerDes, wireline y la física detrás de cada bit.',
    heroCtaOther: 'Otros proyectos',
    scopeTop: 'FIG. 01 / DIAGRAMA DE OJO · OSCILOSCOPIO',
    scopeAria: 'Diagrama de ojo animado tipo osciloscopio cambiando entre PAM-2, PAM-3, PAM-4, PAM-6 y PAM-8',
    aboutP1: 'Soy ingeniero de diseño analógico enfocado en SerDes y enlaces cableados (wireline) de alta velocidad. Me apasiona la intersección entre la teoría y el silicio: el modelado de canales, la integridad de señal y la simulación electromagnética.',
    aboutP2: 'Fuera del laboratorio, creo materiales de aprendizaje sobre diseño de circuitos analógicos y enlaces wireline, todos basados en herramientas de código abierto.',
    proj1Text: 'Herramientas de análisis técnico para portafolios: gráficas diarias con bandas de Bollinger, RSI y volumen.',
    proj1Tag: 'Análisis técnico',
    proj2Text: 'Panel de análisis técnico en tiempo real (React/Vite + Cloudflare Workers): velas, bandas de Bollinger, RSI y actualización automática.',
    visitorsTitle: 'Visitas',
    footerText: '© 2026 Jhoan Salinas · Hecho a mano con HTML y CSS'
  },
  en: {
    skip: 'Skip to content',
    metaDescription: 'Jhoan Salinas. Analog design for digital communications, high-speed wireline links, and open-source learning materials.',
    pageTitle: 'Jhoan Salinas — Analog Design Engineer (SerDes)',
    brandAria: 'Jhoan Salinas, home',
    navAria: 'Sections',
    toolsAria: 'Tools',
    navAbout: 'About',
    navLearning: 'Learning',
    navOther: 'Other',
    navContact: 'Contact',
    heroText: 'I design analog circuits for high-speed links: SerDes, wireline, and the physics behind every bit.',
    heroCtaOther: 'Other projects',
    scopeTop: 'FIG. 01 / EYE DIAGRAM · OSCILLOSCOPE',
    scopeAria: 'Animated oscilloscope eye diagram switching live between PAM-2, PAM-3, PAM-4, PAM-6, and PAM-8',
    aboutP1: "I'm an analog design engineer focused on SerDes and high-speed wireline links. I'm passionate about the intersection of theory and silicon: channel modeling, signal integrity, and electromagnetic simulation.",
    aboutP2: 'Outside the lab, I build learning materials for analog circuit design and wireline links, all built with open-source tools.',
    proj1Text: 'Technical-analysis tooling for portfolios: daily charts with Bollinger Bands, RSI, and volume.',
    proj1Tag: 'Technical analysis',
    proj2Text: 'Real-time technical-analysis dashboard (React/Vite + Cloudflare Workers): candles, Bollinger Bands, RSI, and auto-refresh.',
    visitorsTitle: 'Visits',
    footerText: '© 2026 Jhoan Salinas · Handmade with HTML and CSS'
  }
};

function setLang(lang, updateUrl = false) {
  if (!STRINGS[lang]) lang = 'es';
  const copy = STRINGS[lang];
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const value = copy[el.dataset.i18n];
    if (value !== undefined) el.textContent = value;
  });

  const brand = document.querySelector('.brand');
  if (brand && copy.brandAria) brand.setAttribute('aria-label', copy.brandAria);
  const nav = document.querySelector('.site-header nav');
  if (nav && copy.navAria) nav.setAttribute('aria-label', copy.navAria);
  const tools = document.querySelector('.tool-labels');
  if (tools && copy.toolsAria) tools.setAttribute('aria-label', copy.toolsAria);
  const scopeCanvas = document.getElementById('eye-scope');
  if (scopeCanvas && copy.scopeAria) scopeCanvas.setAttribute('aria-label', copy.scopeAria);

  if (typeof LEARNING_TRACKS !== 'undefined' && typeof LEARNING_UI !== 'undefined') {
    const ui = LEARNING_UI[lang] || LEARNING_UI.es;
    document.querySelectorAll('[data-track-count]').forEach(el => {
      const track = LEARNING_TRACKS[el.dataset.trackCount];
      if (!track) return;
      const n = track.items.length;
      el.textContent = n === 1 ? ui.countOne : ui.countMany.replace('{n}', String(n));
    });
  }

  document.querySelectorAll('[data-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
  });

  document.querySelectorAll('[data-language-link]').forEach(link => {
    const raw = link.getAttribute('href');
    if (!raw || raw.startsWith('#')) return;
    const url = new URL(raw, location.href);
    url.searchParams.set('lang', lang);
    link.setAttribute('href', url.pathname + url.search + url.hash);
  });

  if (copy.pageTitle) document.title = copy.pageTitle;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && copy.metaDescription) metaDesc.content = copy.metaDescription;

  try { localStorage.setItem('retro-lang', lang); } catch (e) {}
  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    try { history.replaceState(null, '', url); } catch (e) {}
  }
  document.dispatchEvent(new CustomEvent('site-lang-change', { detail: lang }));
}

document.querySelectorAll('[data-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.lang, true));
});

let initial = 'es';
try { initial = localStorage.getItem('retro-lang') || 'es'; } catch (e) {}
const requestedLang = new URLSearchParams(location.search).get('lang');
if (requestedLang === 'es' || requestedLang === 'en') initial = requestedLang;
setLang(initial);

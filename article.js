'use strict';
const STRINGS = {
  es: {
    skip: 'Ir al contenido',
    navAria: 'Navegación del artículo',
    navBack: '← Volver a Links seriales',
    aDate: 'oct 2026',
    aTime: '3 min de lectura',
    aTag1: 'Links seriales',
    aTag2: 'Fundamentos',
    aTitle: '¿Qué es un link serial?',
    aLede: 'Un link serial es el sistema que establece la comunicación entre dos circuitos integrados — todo lo necesario para mover datos de forma confiable de un chip a otro.',
    aH1: 'La idea',
    aP1: 'Quitando los detalles, un link serial es un concepto simple: un circuito integrado tiene datos, otro los necesita, y el link serial es el sistema completo en el medio — transmisor, canal físico y receptor trabajando juntos para entregar esos datos intactos.',
    aChan: 'Canal de cobre u óptico',
    aH2: 'Cobre o luz',
    aP2: 'El canal — el medio físico que lleva la señal — viene en dos versiones:',
    aLi1t: 'Cobre:',
    aLi1d: ' un cable o una traza de PCB. Barato y ubicuo, pero con pérdidas a altas frecuencias.',
    aLi2t: 'Óptico:',
    aLi2d: ' fibra, con conversión eléctrico-óptica en cada extremo. Pérdidas mucho menores en distancia, a costa de mayor complejidad.',
    aP3: 'En cualquier caso, el reto de ingeniería es el mismo: llevar más bits por segundo a través de un medio físico imperfecto.',
    aH3: 'El verdadero problema: la velocidad',
    aP4: 'La tendencia dominante en los links seriales es el aumento constante de la velocidad — y cada salto trae una nueva serie de problemas. Mayores data rates implican más atenuación de la señal en el canal, los bits se mezclan con sus vecinos (interferencia intersimbólica), el crosstalk y el jitter reducen los márgenes de temporización, y el consumo de potencia aumenta.',
    aP5: 'Resolver estos problemas es precisamente lo que hacen los ingenieros de links seriales: ecualización para compensar las pérdidas del canal, recuperación de reloj para extraer la temporización de los propios datos, y un cuidadoso diseño analógico para que todo funcione a decenas de gigabaudios.',
    aCalloutT: 'Idea clave:',
    aCalloutD: ' un link serial nunca es «solo un cable» — es un sistema completo diseñado alrededor de la física de mover bits cada vez más rápido en cada generación.',
    aH4: 'Estado del arte',
    aP6a: 'Hoy, el estado del arte en links seriales es transmitir a un data rate de ',
    aP6b: '200 gigabits por segundo por lane',
    aP6c: ' — y ya hay desarrollos de links de 400 gigabits por lane sobre cobre. Cada duplicación reabre todos los problemas anteriores, por lo que este campo nunca se detiene.',
    aFooterBy: 'Escrito por Jhoan Salinas',
    aFooterMore: '← Más en Links seriales',
    aFooterCopy: '© 2026 Jhoan Salinas · Hecho a mano con HTML y CSS'
  },
  en: {
    skip: 'Skip to content',
    navAria: 'Article navigation',
    navBack: '← Back to Serial Links',
    aDate: 'Oct 2026',
    aTime: '3 min read',
    aTag1: 'Serial links',
    aTag2: 'Fundamentals',
    aTitle: 'What is a serial link?',
    aLede: 'A serial link is the system that establishes communication between two integrated circuits — everything it takes to move data reliably from one chip to another.',
    aH1: 'The idea',
    aP1: 'Strip away the details and a serial link is a simple concept: one integrated circuit has data, another one needs it, and the serial link is the complete system in between — transmitter, physical channel, and receiver working together to deliver that data intact.',
    aChan: 'Copper or optical channel',
    aH2: 'Copper or light',
    aP2: 'The channel — the physical medium carrying the signal — comes in two flavors:',
    aLi1t: 'Copper:',
    aLi1d: ' a cable or a PCB trace. Cheap and ubiquitous, but lossy at high frequencies.',
    aLi2t: 'Optical:',
    aLi2d: ' fiber, with electrical-to-optical conversion at each end. Far lower loss over distance, at the cost of extra complexity.',
    aP3: 'Either way, the engineering challenge is the same: push more bits per second through an imperfect physical medium.',
    aH3: 'The real problem: speed',
    aP4: 'The dominant trend in serial links is ever-increasing speed — and every speed jump brings a new set of problems. Higher data rates mean the channel attenuates the signal more, bits smear into their neighbors (inter-symbol interference), crosstalk and jitter eat into timing margins, and power consumption climbs.',
    aP5: 'Solving these problems is precisely what serial-link engineers do: equalization to undo channel loss, clock recovery to extract timing from the data itself, and careful analog design to keep everything working at tens of gigabaud.',
    aCalloutT: 'Key idea:',
    aCalloutD: ' a serial link is never “just a wire” — it is a full system engineered around the physics of moving bits faster with every generation.',
    aH4: 'State of the art',
    aP6a: 'Today, the state of the art in serial links is transmitting at a data rate of ',
    aP6b: '200 gigabits per second per lane',
    aP6c: ' — and 400-gigabit-per-lane links over copper are already in development. Each doubling reopens every problem above, which is why this field never stands still.',
    aFooterBy: 'Written by Jhoan Salinas',
    aFooterMore: '← More in Serial Links',
    aFooterCopy: '© 2026 Jhoan Salinas · Handmade with HTML and CSS'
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

  const nav = document.querySelector('.article-nav');
  if (nav && copy.navAria) nav.setAttribute('aria-label', copy.navAria);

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

  document.title = copy.aTitle + ' — Jhoan Salinas';
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.content = copy.aLede;

  try { localStorage.setItem('retro-lang', lang); } catch (e) {}
  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    try { history.replaceState(null, '', url); } catch (e) {}
  }
}

document.querySelectorAll('[data-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.lang, true));
});

let initial = 'es';
try { initial = localStorage.getItem('retro-lang') || 'es'; } catch (e) {}
const requestedLang = new URLSearchParams(location.search).get('lang');
if (requestedLang === 'es' || requestedLang === 'en') initial = requestedLang;
setLang(initial);

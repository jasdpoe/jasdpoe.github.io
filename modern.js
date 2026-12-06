'use strict';
Object.assign(STRINGS.es, {
  modernHero1: 'La física detrás',
  modernHero2: 'de cada bit.',
  modernExplore: 'Explorar mis notas',
  modernSignature: 'Jhoan Salinas · Entre la teoría y el silicio.',
  modernFigure: 'Transmisor → Canal → Receptor',
  modernConcept: 'Esquema conceptual',
  modernAboutLabel: '01 / SOBRE MÍ',
  modernAboutTitle: 'Diseño analógico para comunicaciones digitales.',
  modernLearningLabel: '02 / APRENDIZAJE',
  modernLearningTitle: 'Ideas que vale la pena entender.',
  modernNotes: 'Notas de ingeniería, de cerca.',
  track1Tag: 'Dispositivos y circuitos',
  track1Title: 'Fundamentos de diseño analógico',
  track1Desc: 'Exploradores interactivos y notas visuales sobre física de dispositivos, polarización y bloques fundamentales de circuitos analógicos.',
  track2Tag: 'Wireline y SerDes',
  track2Title: 'Links seriales',
  track2Desc: 'Notas y explicadores sobre enlaces de alta velocidad por cobre o fibra, ecualización, integridad de señal y la carrera hacia 200 Gb/s y más allá.',
  exploreTrack: 'Explorar colección',
  dailyLabel: '03 / REFLEXIONES DIARIAS',
  dailyBrowse: 'Ver todas las reflexiones',
  dailyIntro: 'Reflexiones sobre tecnología, ingeniería y las preguntas que me acompañan cada día.',
  dailyDate: '15 de octubre de 2026',
  dailyTime: '4 min de lectura',
  dailyTitle: 'La IA, las matemáticas y el futuro del diseño de circuitos',
  dailySummary: 'Lo que los avances de la IA en matemáticas me hacen pensar sobre el diseño de circuitos: nuevas posibilidades y el riesgo de dejar de entender nuestras propias soluciones.',
  dailyRead: 'Leer la reflexión',
  modernOtherLabel: '04 / OTROS',
  modernOtherTitle: 'Otros proyectos y herramientas.',
  modernContactLabel: '05 / CONTACTO',
  modernContactTitle: 'Sigamos la conversación.',
  modernContactText: 'Sobre circuitos, software y lo que hay entre los dos.'
});

Object.assign(STRINGS.en, {
  modernHero1: 'The physics behind',
  modernHero2: 'every bit.',
  modernExplore: 'Explore my notes',
  modernSignature: 'Jhoan Salinas · Between theory and silicon.',
  modernFigure: 'Transmitter → Channel → Receiver',
  modernConcept: 'Conceptual illustration',
  modernAboutLabel: '01 / ABOUT',
  modernAboutTitle: 'Analog Design for Digital Communications.',
  modernLearningLabel: '02 / LEARNING',
  modernLearningTitle: 'Ideas worth understanding.',
  modernNotes: 'Engineering notes, up close.',
  track1Tag: 'Devices & circuits',
  track1Title: 'Analog Design Basics',
  track1Desc: 'Interactive explorers and visual notes on device physics, biasing, and core analog circuit building blocks.',
  track2Tag: 'Wireline & SerDes',
  track2Title: 'Serial Links',
  track2Desc: 'Notes and explainers on high-speed links over copper or fiber, equalization, signal integrity, and the push to 200 Gb/s and beyond.',
  exploreTrack: 'Explore collection',
  dailyLabel: '03 / DAILY REFLECTIONS',
  dailyBrowse: 'Browse all reflections',
  dailyIntro: 'Reflections on technology, engineering, and the questions that stay with me each day.',
  dailyDate: 'October 15, 2026',
  dailyTime: '4 min read',
  dailyTitle: 'AI, Mathematics, and the Future of Circuit Design',
  dailySummary: 'What advances in AI and mathematics make me think about circuit design: new possibilities and the risk of no longer understanding our own solutions.',
  dailyRead: 'Read the reflection',
  modernOtherLabel: '04 / OTHER',
  modernOtherTitle: 'Other projects & tools.',
  modernContactLabel: '05 / CONTACT',
  modernContactTitle: 'Let’s keep talking.',
  modernContactText: 'About circuits, software, and everything in between.'
});

setLang(document.documentElement.lang);

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(
    entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }),
    { threshold: 0.08 }
  );
  document.querySelectorAll('.section-grid,.featured-note,.track-card,.project-row,.contact-panel').forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
}

// Scalable registry for Learning tracks and their pages (Spanish & English).
// To add a new page to a track in the future, upload the HTML file and append an entry to its `items` array.
const LEARNING_UI = {
  es: {
    skip: 'Ir al contenido',
    brandAria: 'Jhoan Salinas, inicio',
    navAria: 'Secciones',
    navAbout: 'Sobre mí',
    navLearning: 'Aprendizaje',
    navOther: 'Otros',
    navContact: 'Contacto',
    backToLearning: '← Volver a Aprendizaje',
    home: 'Volver al inicio',
    otherTrackLabel: 'Otra colección en Aprendizaje',
    footer: '© 2026 Jhoan Salinas · Hecho a mano con HTML y CSS',
    countOne: '1 recurso',
    countMany: '{n} recursos'
  },
  en: {
    skip: 'Skip to content',
    brandAria: 'Jhoan Salinas, home',
    navAria: 'Sections',
    navAbout: 'About',
    navLearning: 'Learning',
    navOther: 'Other',
    navContact: 'Contact',
    backToLearning: '← Back to Learning',
    home: 'Back to home',
    otherTrackLabel: 'Another collection in Learning',
    footer: '© 2026 Jhoan Salinas · Handmade with HTML and CSS',
    countOne: '1 resource',
    countMany: '{n} resources'
  }
};

const LEARNING_TRACKS = {
  'analog-design-basics': {
    href: 'analog-design-basics.html',
    otherTrack: 'serial-links',
    index: '02.1',
    es: {
      eyebrow: '02.1 / APRENDIZAJE · FUNDAMENTOS DE DISEÑO ANALÓGICO',
      title: 'Fundamentos de diseño analógico',
      titleEm: 'diseño analógico.',
      titleLead: 'Fundamentos de',
      intro: 'Exploradores interactivos y notas visuales sobre física de dispositivos, polarización y bloques fundamentales de circuitos analógicos, construidos con herramientas de código abierto.',
      listHeading: 'Lecciones y exploradores',
      metaDescription: 'Fundamentos de diseño analógico: exploradores interactivos y notas visuales sobre MOSFETs y circuitos analógicos.'
    },
    en: {
      eyebrow: '02.1 / LEARNING · ANALOG DESIGN BASICS',
      title: 'Analog Design Basics',
      titleEm: 'Design Basics.',
      titleLead: 'Analog',
      intro: 'Interactive explorers and visual notes covering device physics, biasing, and core analog circuit building blocks, built with open-source tools.',
      listHeading: 'Lessons & explorers',
      metaDescription: 'Analog Design Basics: interactive explorers and visual notes on MOSFET physics and analog circuits.'
    },
    items: [
      {
        number: '001',
        href: 'mosfet_regions.html',
        datetime: '2026-12',
        es: {
          date: 'dic 2026',
          kind: 'Explorador interactivo · NMOS y PMOS',
          title: 'Regiones de operación del MOSFET',
          summary: 'Visualiza corte, triodo y saturación en NMOS y PMOS en tiempo real: observa cómo se forma el canal de inversión, ocurre el estrangulamiento (pinch-off) y evoluciona la curva de salida (ID vs. VDS).',
          cta: 'Abrir el explorador'
        },
        en: {
          date: 'Dec 2026',
          kind: 'Interactive explorer · NMOS & PMOS',
          title: 'MOSFET Operating Regions',
          summary: 'Explore cut-off, triode, and saturation for NMOS and PMOS in real time: watch the inversion channel form, pinch off, and trace the output curve (ID vs. VDS).',
          cta: 'Open the explorer'
        }
      },
      {
        number: '002',
        href: 'mosfet_small_signal.html',
        datetime: '2026-12',
        es: {
          date: 'dic 2026',
          kind: 'Explorador interactivo · Híbrido-π',
          title: 'MOSFET: Operación en pequeña señal',
          summary: 'Explora el circuito equivalente de pequeña señal (gm, gds, ro y ganancia intrínseca) actualizado en tiempo real mientras navegas la curva ID–VDS en corte, triodo y saturación.',
          cta: 'Abrir el explorador'
        },
        en: {
          date: 'Dec 2026',
          kind: 'Interactive explorer · Hybrid-π',
          title: 'MOSFET: Small-Signal Operation',
          summary: 'Explore the hybrid-π small-signal model (gm, gds, ro, and intrinsic gain) updating in real time as you sweep across cut-off, triode, and saturation on the ID–VDS plot.',
          cta: 'Open the explorer'
        }
      }
    ]
  },
  'serial-links': {
    href: 'serial-links.html',
    otherTrack: 'analog-design-basics',
    index: '02.2',
    es: {
      eyebrow: '02.2 / APRENDIZAJE · LINKS SERIALES',
      title: 'Links seriales',
      titleEm: 'seriales.',
      titleLead: 'Links',
      intro: 'Notas y explicadores sobre enlaces cableados (wireline) de alta velocidad, arquitecturas SerDes, pérdida de canal, ecualización e integridad de señal.',
      listHeading: 'Artículos y notas',
      metaDescription: 'Links seriales: notas y explicadores sobre enlaces wireline de alta velocidad, SerDes e integridad de señal.'
    },
    en: {
      eyebrow: '02.2 / LEARNING · SERIAL LINKS',
      title: 'Serial Links',
      titleEm: 'Links.',
      titleLead: 'Serial',
      intro: 'Notes and explainers on high-speed wireline links, SerDes architectures, channel loss, equalization, and signal integrity.',
      listHeading: 'Articles & notes',
      metaDescription: 'Serial Links: notes and explainers on high-speed wireline links, SerDes, and signal integrity.'
    },
    items: [
      {
        number: '001',
        href: 'what-is-a-serial-link.html',
        datetime: '2026-10',
        es: {
          date: 'oct 2026',
          kind: '3 min de lectura · Fundamentos',
          title: '¿Qué es un link serial?',
          summary: 'El sistema que permite que dos chips se comuniquen — por cobre o fibra — y por qué llegar a 200 Gb/s y más allá es una batalla de ingeniería.',
          cta: 'Leer el artículo'
        },
        en: {
          date: 'Oct 2026',
          kind: '3 min read · Fundamentals',
          title: 'What is a serial link?',
          summary: 'The system that lets two chips talk — over copper or fiber — and why pushing to 200 Gb/s and beyond is an engineering battle.',
          cta: 'Read the article'
        }
      }
    ]
  }
};

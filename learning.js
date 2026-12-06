'use strict';
(function () {
  const trackId = document.body.dataset.learningTrack;
  const track = LEARNING_TRACKS[trackId];
  if (!track) return;

  function formatCount(n, ui) {
    return n === 1 ? ui.countOne : ui.countMany.replace('{n}', String(n));
  }

  function appendLang(href, lang) {
    const url = new URL(href, location.href);
    url.searchParams.set('lang', lang);
    return url.pathname + url.search + url.hash;
  }

  function renderTrackItems(lang) {
    const container = document.getElementById('track-items');
    if (!container) return;
    container.innerHTML = '';
    track.items.forEach(item => {
      const copy = item[lang] || item.es;
      const link = document.createElement('a');
      link.className = 'daily-entry track-entry';
      link.href = appendLang(item.href, lang);
      link.setAttribute('data-language-link', '');

      const meta = document.createElement('p');
      meta.className = 'eyebrow';
      meta.innerHTML = `<span class="track-item-num">${item.number}</span><br><time datetime="${item.datetime}">${copy.date}</time><br><span>${copy.kind}</span>`;

      const body = document.createElement('div');
      const h2 = document.createElement('h2');
      h2.textContent = copy.title;
      const p = document.createElement('p');
      p.textContent = copy.summary;
      const cta = document.createElement('span');
      cta.className = 'text-link';
      cta.innerHTML = `<span>${copy.cta}</span> <span aria-hidden="true">→</span>`;
      body.append(h2, p, cta);

      const arrow = document.createElement('span');
      arrow.className = 'circle-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';

      link.append(meta, body, arrow);
      container.appendChild(link);
    });
  }

  function setLearningLanguage(language, updateUrl = false) {
    const lang = LEARNING_UI[language] ? language : 'es';
    const ui = LEARNING_UI[lang];
    const t = track[lang];
    const other = LEARNING_TRACKS[track.otherTrack];
    const otherCopy = other[lang];

    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      const value = t[key] !== undefined ? t[key] : ui[key];
      if (value !== undefined) el.textContent = value;
    });

    const brand = document.querySelector('.brand');
    if (brand) brand.setAttribute('aria-label', ui.brandAria);
    const nav = document.querySelector('.site-header nav');
    if (nav) nav.setAttribute('aria-label', ui.navAria);

    const countEl = document.getElementById('track-count');
    if (countEl) countEl.textContent = formatCount(track.items.length, ui);

    const otherLink = document.getElementById('other-track-link');
    if (otherLink && other) {
      otherLink.href = appendLang(other.href, lang);
      const otherTitle = otherLink.querySelector('[data-other-title]');
      if (otherTitle) otherTitle.textContent = otherCopy.title;
    }

    renderTrackItems(lang);

    document.querySelectorAll('[data-lang]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });

    document.querySelectorAll('[data-language-link]').forEach(link => {
      const raw = link.getAttribute('href');
      if (!raw || raw.startsWith('#')) return;
      link.setAttribute('href', appendLang(raw, lang));
    });

    document.title = t.title + ' — Jhoan Salinas';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.content = t.metaDescription;

    try { localStorage.setItem('retro-lang', lang); } catch (e) {}
    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      try { history.replaceState(null, '', url); } catch (e) {}
    }
  }

  document.querySelectorAll('[data-lang]').forEach(btn => {
    btn.addEventListener('click', () => setLearningLanguage(btn.dataset.lang, true));
  });

  let initial = 'es';
  try { initial = localStorage.getItem('retro-lang') || 'es'; } catch (e) {}
  const requested = new URLSearchParams(location.search).get('lang');
  if (requested === 'es' || requested === 'en') initial = requested;
  setLearningLanguage(initial);
})();

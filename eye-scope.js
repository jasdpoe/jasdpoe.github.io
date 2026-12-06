'use strict';
(function () {
  const canvas = document.getElementById('eye-scope');
  if (!canvas) return;

  const MODS = [
    { m: 2, label: 'PAM-2', short: 'PAM2' },
    { m: 3, label: 'PAM-3', short: 'PAM3' },
    { m: 4, label: 'PAM-4', short: 'PAM4' },
    { m: 6, label: 'PAM-6', short: 'PAM6' },
    { m: 8, label: 'PAM-8', short: 'PAM8' }
  ];

  // Internal persistence buffer dimensions (fast, smooth, HiDPI-scaled to canvas)
  const BUF_W = 360;
  const BUF_H = 248;
  const density = new Float32Array(BUF_W * BUF_H);

  // Offscreen buffer canvas for fast ImageData blit
  const offscreen = document.createElement('canvas');
  offscreen.width = BUF_W;
  offscreen.height = BUF_H;
  const offCtx = offscreen.getContext('2d');
  const imgData = offCtx.createImageData(BUF_W, BUF_H);
  const pixels32 = new Uint32Array(imgData.data.buffer);

  // Build 256-entry warm thermal oscilloscope LUT harmonized with site palette:
  // deep charcoal-espresso -> rich terracotta -> glowing peach-amber -> cream-white core
  const LUT = new Uint32Array(256);
  const stops = [
    [0.00, 26, 18, 20],
    [0.12, 62, 24, 21],
    [0.30, 146, 52, 34],
    [0.52, 218, 102, 54],
    [0.74, 255, 174, 104],
    [0.90, 255, 221, 184],
    [1.00, 255, 249, 242]
  ];
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let s0 = stops[0], s1 = stops[stops.length - 1];
    for (let k = 0; k < stops.length - 1; k++) {
      if (t >= stops[k][0] && t <= stops[k + 1][0]) {
        s0 = stops[k];
        s1 = stops[k + 1];
        break;
      }
    }
    const f = s1[0] === s0[0] ? 0 : (t - s0[0]) / (s1[0] - s0[0]);
    const r = Math.round(s0[1] + (s1[1] - s0[1]) * f);
    const g = Math.round(s0[2] + (s1[2] - s0[2]) * f);
    const b = Math.round(s0[3] + (s1[3] - s0[3]) * f);
    // Little-endian ABGR packed Uint32
    LUT[i] = (255 << 24) | (b << 16) | (g << 8) | r;
  }

  // Precompute Raised-Cosine pulse h(t) for t in [-3, +3] UI (beta = 0.55)
  const BETA = 0.55;
  const RC_SPAN = 3;
  const RC_RES = 256; // samples per UI
  const RC_LEN = RC_SPAN * 2 * RC_RES + 1;
  const RC_TABLE = new Float32Array(RC_LEN);
  for (let i = 0; i < RC_LEN; i++) {
    const t = (i - RC_SPAN * RC_RES) / RC_RES;
    const at = Math.abs(t);
    let val;
    if (at < 1e-6) {
      val = 1;
    } else {
      const denom = 1 - Math.pow(2 * BETA * t, 2);
      const sinc = Math.sin(Math.PI * t) / (Math.PI * t);
      if (Math.abs(denom) < 1e-5) {
        val = (Math.PI / 4) * sinc;
      } else {
        val = sinc * (Math.cos(Math.PI * BETA * t) / denom);
      }
    }
    RC_TABLE[i] = val;
  }

  function rcPulse(t) {
    const idx = (t + RC_SPAN) * RC_RES;
    if (idx <= 0 || idx >= RC_LEN - 1) return 0;
    const i0 = idx | 0;
    const f = idx - i0;
    return RC_TABLE[i0] + (RC_TABLE[i0 + 1] - RC_TABLE[i0]) * f;
  }

  // Fast Gaussian random (Box-Muller with spare)
  let spareGauss = null;
  function randn() {
    if (spareGauss !== null) {
      const v = spareGauss;
      spareGauss = null;
      return v;
    }
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    const mag = Math.sqrt(-2 * Math.log(u));
    spareGauss = mag * Math.sin(2 * Math.PI * v);
    return mag * Math.cos(2 * Math.PI * v);
  }

  // Build normalized PAM-M levels in [-1, +1]
  function getLevels(m) {
    const arr = new Float32Array(m);
    for (let k = 0; k < m; k++) {
      arr[k] = -1 + (2 * k) / (m - 1);
    }
    return arr;
  }

  const LEVEL_CACHE = {};
  MODS.forEach(mod => { LEVEL_CACHE[mod.m] = getLevels(mod.m); });

  // Vertical plot mapping inside buffer (leaves room for subtle top/bottom HUD)
  const PAD_T = 28;
  const PAD_B = 26;
  const PLOT_H = BUF_H - PAD_T - PAD_B;
  const Y_MID = PAD_T + PLOT_H * 0.5;
  const Y_SCALE = PLOT_H * 0.395; // +-1.0 maps comfortably inside graticule with headroom for slight overshoot

  function depositTrace(m, weight) {
    const levels = LEVEL_CACHE[m];
    // 5 symbols covering [-2, -1, 0, +1, +2] UI so center eye sits at t=0 (BUF_W/2)
    const s = [
      levels[(Math.random() * m) | 0],
      levels[(Math.random() * m) | 0],
      levels[(Math.random() * m) | 0],
      levels[(Math.random() * m) | 0],
      levels[(Math.random() * m) | 0]
    ];

    // Clean, well-equalized SerDes impairments scaled subtly so PAM-8 stays sharp
    const jitterStd = m <= 4 ? 0.020 : (m === 6 ? 0.015 : 0.012);
    const noiseStd = (0.046 / (m - 1)) + 0.005;
    const isi = m <= 4 ? 0.020 : 0.011;
    const dtJit = randn() * jitterStd;
    const ampDrift = 1 + randn() * 0.008;
    // Smooth low-frequency noise drift along the 2-UI trace (more realistic than white pixel snow)
    let nState = randn() * noiseStd;

    let prevY = null;
    for (let x = 0; x < BUF_W; x++) {
      // u in [-1.0, +1.0] UI
      const u = (x / (BUF_W - 1)) * 2 - 1;
      const t = u - dtJit;

      let y =
        s[0] * rcPulse(t + 2) +
        s[1] * rcPulse(t + 1) +
        s[2] * rcPulse(t) +
        s[3] * rcPulse(t - 1) +
        s[4] * rcPulse(t - 2);

      // Subtle 1-tap postcursor ISI + smooth trace thermal noise
      y += isi * (s[1] * rcPulse(t + 0.5) + s[2] * rcPulse(t - 0.5));
      nState = nState * 0.86 + randn() * noiseStd * 0.51;
      y = y * ampDrift + nState;

      const yf = Y_MID - y * Y_SCALE;

      // Connect vertically between adjacent x columns so steep PAM transitions never break into dots
      if (prevY !== null) {
        const dy = yf - prevY;
        const steps = Math.max(1, Math.min(8, Math.ceil(Math.abs(dy) * 1.15)));
        const wStep = weight / Math.pow(steps, 0.55);
        for (let k = 0; k < steps; k++) {
          const fracK = steps === 1 ? 1 : (k + 1) / steps;
          const yy = prevY + dy * fracK;
          const y0 = Math.floor(yy);
          const f = yy - y0;
          if (y0 >= 1 && y0 < BUF_H - 2) {
            const idx = y0 * BUF_W + x;
            density[idx] += wStep * (1 - f);
            density[idx + BUF_W] += wStep * f;
            // Subtle vertical phosphor glow halo
            density[idx - BUF_W] += wStep * 0.14 * (1 - f);
            density[idx + BUF_W * 2] += wStep * 0.14 * f;
          }
        }
      }
      prevY = yf;
    }
  }

  // State machine for live TX modulation switching
  let currentIdx = 0;
  let autoCycle = true;
  let holdElapsed = 0;
  let switchFlash = 0;
  let visible = true;
  let lastTime = performance.now();
  const HOLD_DURATION = 3.8; // seconds per modulation before live TX switch
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const pillButtons = Array.from(document.querySelectorAll('[data-pam]'));
  const autoBtn = document.getElementById('scope-auto-btn');
  const statusEl = document.getElementById('scope-status');

  function getLang() {
    return document.documentElement.lang === 'en' ? 'en' : 'es';
  }

  function scopeText(key, m) {
    const isEn = getLang() === 'en';
    if (key === 'levelsEyes') {
      const eyes = m - 1;
      if (isEn) return `${m} LVL · ${eyes} ${eyes === 1 ? 'EYE' : 'EYES'}`;
      return `${m} NIV · ${eyes} ${eyes === 1 ? 'OJO' : 'OJOS'}`;
    }
    if (key === 'switching') return isEn ? 'TX SWITCH' : 'CAMBIO TX';
    if (key === 'persistence') return isEn ? '2.0 UI · PERSISTENCE' : '2.0 UI · PERSISTENCIA';
    if (key === 'auto') return 'AUTO';
    if (key === 'locked') return isEn ? 'LOCKED' : 'FIJO';
    return '';
  }

  function syncControls() {
    const activeM = MODS[currentIdx].m;
    pillButtons.forEach(btn => {
      const isMatch = Number(btn.dataset.pam) === activeM;
      btn.setAttribute('aria-pressed', String(isMatch));
      btn.classList.toggle('is-active', isMatch);
    });
    if (autoBtn) {
      autoBtn.setAttribute('aria-pressed', String(autoCycle));
      autoBtn.classList.toggle('is-active', autoCycle);
      autoBtn.textContent = autoCycle ? scopeText('auto') : scopeText('locked');
    }
    if (statusEl) {
      statusEl.textContent = autoCycle ? scopeText('auto') : scopeText('locked');
    }
  }

  function switchModulation(idx, lockManual) {
    if (idx !== currentIdx) {
      currentIdx = idx;
      switchFlash = 0.85; // ~0.85s live TX transition glow & faster phosphor decay
      holdElapsed = 0;
    }
    if (lockManual) {
      autoCycle = false;
    }
    syncControls();
    if (reducedMotion) {
      renderStaticFrame();
    }
  }

  pillButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const m = Number(btn.dataset.pam);
      const idx = MODS.findIndex(item => item.m === m);
      if (idx === -1) return;
      if (!autoCycle && idx === currentIdx) {
        autoCycle = true;
        holdElapsed = 0;
        syncControls();
      } else {
        switchModulation(idx, true);
      }
    });
  });

  if (autoBtn) {
    autoBtn.addEventListener('click', () => {
      autoCycle = !autoCycle;
      holdElapsed = 0;
      syncControls();
    });
  }

  function renderFrame() {
    const wrap = canvas.parentElement;
    const cssW = Math.min(640, Math.max(240, Math.round((wrap && wrap.clientWidth) || 400)));
    const cssH = Math.round(cssW * (BUF_H / BUF_W));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const mod = MODS[currentIdx];
    // Adaptive gain so PAM-2 through PAM-8 all glow vividly with bright cores and warm crossings
    const gain = mod.m === 2 ? 0.68 : (mod.m === 3 ? 0.74 : (mod.m === 4 ? 0.80 : (mod.m === 6 ? 0.96 : 1.14)));

    for (let i = 0; i < density.length; i++) {
      const d = density[i];
      if (d <= 0.002) {
        pixels32[i] = LUT[0];
      } else {
        const mapped = Math.pow(1 - Math.exp(-d * gain), 0.76);
        const lutIdx = Math.min(255, (mapped * 255) | 0);
        pixels32[i] = LUT[lutIdx];
      }
    }
    offCtx.putImageData(imgData, 0, 0);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(offscreen, 0, 0, cssW, cssH);

    // Subtle oscilloscope graticule grid + center crosshair ticks
    const padT = (PAD_T / BUF_H) * cssH;
    const padB = (PAD_B / BUF_H) * cssH;
    const plotH = cssH - padT - padB;
    const yMid = padT + plotH * 0.5;
    const xMid = cssW * 0.5;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 210, 175, 0.08)';
    ctx.lineWidth = 1;
    // Vertical divisions (8 divisions across 2 UI = 0.25 UI/div)
    for (let i = 1; i < 8; i++) {
      const x = Math.round((cssW * i) / 8) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, cssH - padB);
      ctx.stroke();
    }
    // Horizontal divisions (6 divisions)
    for (let j = 0; j <= 6; j++) {
      const y = Math.round(padT + (plotH * j) / 6) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cssW, y);
      ctx.stroke();
    }

    // Center axis lines + fine scope reticle ticks
    ctx.strokeStyle = 'rgba(255, 210, 175, 0.20)';
    ctx.beginPath();
    ctx.moveTo(0, Math.round(yMid) + 0.5);
    ctx.lineTo(cssW, Math.round(yMid) + 0.5);
    ctx.moveTo(Math.round(xMid) + 0.5, padT);
    ctx.lineTo(Math.round(xMid) + 0.5, cssH - padB);
    ctx.stroke();

    for (let i = 1; i < 40; i++) {
      const x = (cssW * i) / 40;
      ctx.beginPath();
      ctx.moveTo(x, yMid - 2.5);
      ctx.lineTo(x, yMid + 2.5);
      ctx.stroke();
    }
    for (let j = 1; j < 24; j++) {
      const y = padT + (plotH * j) / 24;
      ctx.beginPath();
      ctx.moveTo(xMid - 2.5, y);
      ctx.lineTo(xMid + 2.5, y);
      ctx.stroke();
    }

    // Subtle oscilloscope HUD readouts
    const fontSize = cssW < 320 ? 9 : 10;
    ctx.font = `600 ${fontSize}px "Courier New", monospace`;
    ctx.textBaseline = 'middle';

    // Top-left status dot + TX modulation readout
    const dotColor = switchFlash > 0 ? '#ffab66' : '#e77c4e';
    ctx.fillStyle = dotColor;
    ctx.beginPath();
    ctx.arc(13, padT * 0.52, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = switchFlash > 0 ? '#ffd9b3' : 'rgba(255, 224, 198, 0.90)';
    const leftHud = switchFlash > 0
      ? `${scopeText('switching')} → ${mod.label}`
      : `TX · ${mod.label}`;
    ctx.fillText(leftHud, 22, padT * 0.52);

    // Top-right levels & eyes count
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255, 210, 175, 0.68)';
    ctx.fillText(scopeText('levelsEyes', mod.m), cssW - 11, padT * 0.52);

    // Bottom HUD
    const botY = cssH - padB * 0.48;
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 210, 175, 0.55)';
    ctx.fillText(scopeText('persistence'), 11, botY);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255, 210, 175, 0.55)';
    ctx.fillText('0.25 UI/DIV', cssW - 11, botY);

    ctx.restore();
  }

  function renderStaticFrame() {
    density.fill(0);
    const m = MODS[currentIdx].m;
    for (let i = 0; i < 340; i++) {
      depositTrace(m, 0.12);
    }
    renderFrame();
  }

  // Seed initial PAM-2 eye so first paint is already vivid (no blank black box!)
  for (let i = 0; i < 220; i++) {
    depositTrace(MODS[currentIdx].m, 0.11);
  }
  syncControls();
  renderFrame();

  if (reducedMotion) {
    window.addEventListener('resize', renderFrame);
    document.addEventListener('site-lang-change', () => { syncControls(); renderFrame(); });
    return;
  }

  // Pause rendering when scrolled off-screen
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) lastTime = performance.now();
    }, { threshold: 0.05 });
    io.observe(canvas);
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (!visible || document.hidden) {
      lastTime = now;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    if (switchFlash > 0) {
      switchFlash = Math.max(0, switchFlash - dt);
    }

    if (autoCycle) {
      holdElapsed += dt;
      if (holdElapsed >= HOLD_DURATION) {
        holdElapsed = 0;
        currentIdx = (currentIdx + 1) % MODS.length;
        switchFlash = 0.85;
        syncControls();
      }
    }

    // Phosphor persistence decay: faster during live TX switch so old eye dissolves cleanly
    const decayRate = switchFlash > 0 ? 0.022 : 0.14;
    const decay = Math.pow(decayRate, dt);
    for (let i = 0; i < density.length; i++) {
      density[i] *= decay;
    }

    // Deposit new UI traces from the currently active TX modulation
    const mod = MODS[currentIdx];
    const tracesThisFrame = Math.max(4, Math.round((switchFlash > 0 ? 18 : 13) * (dt * 60)));
    const weight = switchFlash > 0 ? 0.15 : 0.11;
    for (let k = 0; k < tracesThisFrame; k++) {
      depositTrace(mod.m, weight);
    }

    renderFrame();
  }

  window.addEventListener('resize', renderFrame);
  document.addEventListener('site-lang-change', () => { syncControls(); renderFrame(); });
  requestAnimationFrame(tick);
})();

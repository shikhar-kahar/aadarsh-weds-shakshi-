/* Pavilion "Sweep the petals aside" photo section for Aadarsh & Shakshi */
(function () {
  const PHOTOS = [
    { src: '/photo-3.jpeg', alt: 'Aadarsh & Shakshi' },
    { src: '/photo-5.jpeg', alt: 'Aadarsh & Shakshi — Save the date' },
    { src: '/photo-6.jpeg', alt: 'Aadarsh & Shakshi — Palace portrait' },
    { src: '/photo-4.jpeg', alt: 'Aadarsh & Shakshi — Together' },
    { src: '/photo-1.jpeg', alt: 'Aadarsh & Shakshi — Garden walk' },
    { src: '/photo-2.jpeg', alt: 'Aadarsh & Shakshi — On the steps' },
  ];

  const COPY = {
    en: {
      heading: "We're so happy to celebrate this day with you",
      lead: "Having you with us means the world. We can't wait to welcome you.",
      hint: 'Sweep the petals aside',
      galleryLabel: 'A few moments together',
    },
    hi: {
      heading: 'आपके साथ यह शुभ दिन मनाने की बेहद खुशी है',
      lead: 'आपका साथ हमारे लिए सबसे अनमोल है। हम आपके स्वागत का बेसब्री से इंतज़ार कर रहे हैं।',
      hint: 'पंखुड़ियाँ हटाकर तस्वीर देखें',
      galleryLabel: 'हमारी कुछ ख़ास झलकियाँ',
    },
  };

  function injectStyles() {
    if (document.getElementById('pavilion-moment-css')) return;
    const style = document.createElement('style');
    style.id = 'pavilion-moment-css';
    style.textContent = `
      #moment {
        position: relative;
        text-align: center;
        padding: 46px 20px 36px;
        overflow: visible;
        user-select: none;
        -webkit-user-select: none;
      }
      #moment .pv-title {
        font-family: var(--script, 'Pinyon Script', cursive);
        font-weight: 400;
        font-size: clamp(32px, 8.6vw, 44px);
        line-height: 1.12;
        color: var(--ink, #3a211d);
        margin: 0 auto 12px;
        max-width: 14em;
      }
      #moment .pv-lead {
        font-family: var(--serif, 'Cormorant Garamond', Georgia, serif);
        font-size: 16.5px;
        line-height: 1.5;
        color: var(--ink-2, #5e4437);
        max-width: 28em;
        margin: 0 auto 6px;
        opacity: 0.9;
      }
      #moment .pv-rule {
        display: block;
        width: 112px;
        height: auto;
        margin: 10px auto 6px;
        opacity: 0.72;
        pointer-events: none;
      }
      #moment .heap {
        position: relative;
        width: 90%;
        max-width: 344px;
        aspect-ratio: 4 / 3;
        margin: 22px auto 12px;
        touch-action: pan-y;
        cursor: grab;
      }
      #moment .heap:active { cursor: grabbing; }
      #moment .heap .print {
        position: absolute;
        inset: 0;
        transform: rotate(-1.6deg);
        background: #fbf6ee;
        padding: 3.4%;
        border-radius: 2px;
        box-shadow: 0 1px 2px rgba(70, 50, 35, 0.18), 0 10px 26px -8px rgba(70, 50, 35, 0.34);
      }
      #moment .heap .print img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 54% 24%;
        pointer-events: none;
      }
      #moment .heap-canvas {
        z-index: 5;
      }
      #moment .pv-hint {
        position: relative;
        z-index: 6;
        font-family: var(--serif, 'Cormorant Garamond', Georgia, serif);
        font-style: italic;
        font-size: 15px;
        letter-spacing: 0.04em;
        color: var(--gold, #8a6a32);
        margin: 8px 0 0;
      }
      #moment .pv-strip-wrap {
        position: relative;
        z-index: 6;
        margin-top: 28px;
      }
      #moment .pv-strip-label {
        font-family: var(--serif, 'Cormorant Garamond', Georgia, serif);
        font-size: 11px;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--gold, #8a6a32);
        margin: 0 0 14px;
        opacity: 0.88;
      }
      #moment .pv-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 14px;
        max-width: 344px;
        margin: 0 auto;
        padding: 0 4px;
      }
      #moment .pv-card {
        appearance: none;
        border: 0;
        background: #fbf6ee;
        padding: 6px 6px 14px;
        border-radius: 2px;
        box-shadow: 0 1px 3px rgba(70, 50, 35, 0.16), 0 8px 20px -10px rgba(70, 50, 35, 0.34);
        cursor: pointer;
        transition: transform 0.28s ease, box-shadow 0.28s ease;
        transform: rotate(var(--tilt, 0deg));
        -webkit-tap-highlight-color: transparent;
      }
      #moment .pv-card:nth-child(1) { --tilt: -1.8deg; }
      #moment .pv-card:nth-child(2) { --tilt: 1.5deg; }
      #moment .pv-card:nth-child(3) { --tilt: 1.2deg; }
      #moment .pv-card:nth-child(4) { --tilt: -1.4deg; }
      #moment .pv-card:nth-child(5) { --tilt: -1.1deg; }
      #moment .pv-card:nth-child(6) { --tilt: 1.7deg; }
      #moment .pv-card:hover {
        transform: rotate(0deg) translateY(-3px) scale(1.02);
        box-shadow: 0 4px 10px rgba(70, 50, 35, 0.2), 0 14px 28px -10px rgba(70, 50, 35, 0.4);
      }
      #moment .pv-card img {
        display: block;
        width: 100%;
        aspect-ratio: 4 / 5;
        object-fit: cover;
        object-position: center 20%;
        border-radius: 1px;
      }
      #moment .pv-card.active {
        box-shadow: 0 0 0 1.5px var(--gold, #b88a3b), 0 10px 24px -10px rgba(70, 50, 35, 0.42);
      }
      html[lang="hi"] #moment .pv-title {
        font-family: var(--deva, 'Tiro Devanagari Hindi', serif);
        font-size: clamp(24px, 6.2vw, 31px);
      }
      html[lang="hi"] #moment .pv-lead,
      html[lang="hi"] #moment .pv-hint,
      html[lang="hi"] #moment .pv-strip-label {
        font-family: var(--deva, 'Tiro Devanagari Hindi', serif);
        font-style: normal;
        letter-spacing: 0;
        text-transform: none;
      }
      .pv-lightbox {
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: rgba(24, 14, 12, 0.92);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 20px;
        backdrop-filter: blur(6px);
      }
      .pv-lightbox.open { display: flex; }
      .pv-lb-frame {
        position: relative;
        background: #fbf6ee;
        padding: 10px 10px 18px;
        border-radius: 3px;
        max-width: min(92vw, 520px);
        max-height: 86vh;
        box-shadow: 0 24px 70px rgba(0, 0, 0, 0.55);
      }
      .pv-lb-frame img {
        display: block;
        max-width: 100%;
        max-height: 76vh;
        object-fit: contain;
        border-radius: 1px;
      }
      .pv-lb-btn {
        position: fixed;
        background: rgba(251, 246, 238, 0.16);
        color: #fff6e8;
        border: 1px solid rgba(251, 246, 238, 0.35);
        border-radius: 999px;
        width: 42px;
        height: 42px;
        font-size: 22px;
        line-height: 1;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .pv-lb-close { top: 18px; right: 18px; }
      .pv-lb-prev { left: 16px; top: 50%; transform: translateY(-50%); }
      .pv-lb-next { right: 16px; top: 50%; transform: translateY(-50%); }
      .pv-lb-count {
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        color: rgba(255, 246, 232, 0.85);
        font-family: 'Cormorant Garamond', Georgia, serif;
        font-size: 14px;
        letter-spacing: 0.16em;
      }
    `;
    document.head.appendChild(style);
  }

  function currentLang() {
    return document.documentElement.lang === 'hi' ? 'hi' : 'en';
  }

  function ensureLightbox() {
    let lb = document.getElementById('pv-lightbox');
    if (lb) return lb;
    lb = document.createElement('div');
    lb.id = 'pv-lightbox';
    lb.className = 'pv-lightbox';
    lb.innerHTML = `
      <button type="button" class="pv-lb-btn pv-lb-close" aria-label="Close">&times;</button>
      <button type="button" class="pv-lb-btn pv-lb-prev" aria-label="Previous">&#8249;</button>
      <div class="pv-lb-frame"><img alt="Aadarsh & Shakshi"></div>
      <button type="button" class="pv-lb-btn pv-lb-next" aria-label="Next">&#8250;</button>
      <div class="pv-lb-count"></div>
    `;
    document.body.appendChild(lb);

    let idx = 0;
    const img = lb.querySelector('img');
    const count = lb.querySelector('.pv-lb-count');
    const show = (i) => {
      idx = (i + PHOTOS.length) % PHOTOS.length;
      img.src = PHOTOS[idx].src;
      img.alt = PHOTOS[idx].alt;
      count.textContent = `${idx + 1} / ${PHOTOS.length}`;
      lb.classList.add('open');
    };
    const close = () => lb.classList.remove('open');

    lb.querySelector('.pv-lb-close').addEventListener('click', close);
    lb.querySelector('.pv-lb-prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.pv-lb-next').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    lb._show = show;
    return lb;
  }

  function applyCopy(sec) {
    const c = COPY[currentLang()];
    sec.querySelector('.pv-title').textContent = c.heading;
    sec.querySelector('.pv-lead').textContent = c.lead;
    sec.querySelector('.pv-hint').textContent = c.hint;
  }

  let mounted = false;
  function mount() {
    if (mounted && document.getElementById('moment')) return;
    const paper = document.getElementById('paper');
    if (!paper) return;
    const anchor = paper.querySelector('#celebrations') || paper.querySelector('#countdown');
    if (!anchor) return;

    injectStyles();
    mounted = true;

    const sec = document.createElement('section');
    sec.id = 'moment';
    sec.className = 'sec in';
    sec.innerHTML = `
      <h2 class="pv-title"></h2>
      <p class="pv-lead"></p>
      <div class="heap" id="heap">
        <div class="print">
          <img id="pv-hero-img" src="${PHOTOS[0].src}" alt="${PHOTOS[0].alt}" decoding="async">
        </div>
      </div>
      <p class="pv-hint"></p>
    `;

    anchor.parentNode.insertBefore(sec, anchor);
    applyCopy(sec);

    // Mount Pavilion's exact physics petal heap!
    if (typeof window.petalHeap === 'function') {
      const heap = sec.querySelector('#heap');
      window.petalHeap(heap, {
        petals: [0, 1, 2, 3, 4, 5].map((i) => `/invite/pavilion/kit/petal_${i}.webp`),
        count: 320,
        area: sec,
      }).catch((err) => console.error('petalHeap error:', err));
    }

    // Keep text synced with English / Hindi toggle
    new MutationObserver(() => applyCopy(sec)).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang'],
    });
  }

  // Wait for engine.js to populate #paper (and re-mount if language switch re-renders #paper)
  function init() {
    mount();
    const paper = document.getElementById('paper');
    if (paper) {
      new MutationObserver(() => {
        if (!document.getElementById('moment')) {
          mounted = false;
          mount();
        }
      }).observe(paper, { childList: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* Pavilion Dusk String-Lights Closing Card */
(function () {
  const FOOT_COPY = {
    en: {
      namesHtml: 'Aadarsh &amp;<br>Shakshi',
      date: '26 · 01 · 2027 · RAJNANDGAON',
      note: 'With love, laughter &amp; forever ahead',
    },
    hi: {
      namesHtml: 'आदर्श संग<br>साक्षी',
      date: '26 · 01 · 2027 · राजनांदगांव',
      note: 'प्रेम, मुस्कान और सदा के साथ के लिए',
    },
  };

  function injectFootStyles() {
    if (document.getElementById('pv-footer-css')) return;
    const style = document.createElement('style');
    style.id = 'pv-footer-css';
    style.textContent = `
      footer.signoff.pv-dusk {
        position: relative;
        z-index: 1;
        min-height: 88svh;
        margin-top: 28px;
        padding: 290px 24px 72px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        overflow: hidden;
        background: linear-gradient(
          180deg,
          var(--paper, #f8efe6) 0%,
          #f3dfd3 7%,
          #dfb9b5 15%,
          #b895a5 24%,
          #887e99 34%,
          #6b6e84 44%,
          #5c6078 74%,
          #4e526b 100%
        );
        color: #f7f0e4;
      }
      footer.signoff.pv-dusk::before {
        display: none;
      }
      footer.signoff.pv-dusk::after {
        display: none;
      }
      footer.signoff.pv-dusk #contacts {
        position: relative;
        z-index: 2;
        width: 100%;
        max-width: 340px;
        margin: 34px auto 0;
        padding: 18px 8px 6px;
        background: transparent;
        color: #f7f0e4;
      }
      footer.signoff.pv-dusk #contacts .h {
        color: #f2dab0;
        background: none;
        -webkit-text-fill-color: #f2dab0;
        text-shadow: 0 2px 12px rgba(24, 18, 36, 0.25);
        font-size: clamp(32px, 8.8vw, 40px);
        margin-bottom: 6px;
      }
      footer.signoff.pv-dusk #contacts .sec-orn {
        opacity: 0.85;
        filter: brightness(1.18) saturate(0.85);
      }
      footer.signoff.pv-dusk #contacts .contacts,
      footer.signoff.pv-dusk #contacts .list {
        border-color: rgba(233, 207, 146, 0.28);
      }
      footer.signoff.pv-dusk #contacts li,
      footer.signoff.pv-dusk #contacts .row,
      footer.signoff.pv-dusk #contacts .c-row {
        border-color: rgba(233, 207, 146, 0.28);
        color: #f7f0e4;
      }
      footer.signoff.pv-dusk #contacts span,
      footer.signoff.pv-dusk #contacts p {
        color: #f7f0e4;
      }
      footer.signoff.pv-dusk #contacts a {
        color: #e9cf92;
        border-color: rgba(233, 207, 146, 0.55);
        text-decoration-color: rgba(233, 207, 146, 0.55);
      }
      .pv-acp-bar {
        background: #464a62;
        border-top: 1px solid rgba(233, 207, 146, 0.25);
        padding: 15px 20px calc(15px + var(--safe-b, 0px));
        text-align: center;
        color: #e9cf92;
        font-family: var(--serif, 'Cormorant Garamond', Georgia, serif);
        font-size: 13.5px;
        font-weight: 500;
        letter-spacing: 0.14em;
        line-height: 1.6;
      }
      .pv-acp-bar a {
        color: inherit;
        text-decoration: none;
        font-variant-numeric: tabular-nums;
      }
      /* Prevent horizontal overflow from slide animations & keep floating controls cleanly inside viewport */
      html, body, .col, #paper {
        overflow-x: clip;
      }
      #controls {
        position: fixed !important;
        right: max(14px, calc((100% - min(100%, var(--col, 480px))) / 2 + 14px)) !important;
        bottom: calc(16px + var(--safe-b, 0px)) !important;
        z-index: 40 !important;
      }
      /* Cohesive translucent champagne-gold controls (match dusk & parchment) */
      #controls .lang,
      #controls .sound {
        background: rgba(74, 78, 102, 0.78) !important;
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(233, 207, 146, 0.55) !important;
        color: #f3dfb6 !important;
        box-shadow: 0 6px 20px rgba(32, 24, 42, 0.24) !important;
        transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
      }
      #controls .lang:hover,
      #controls .sound:hover {
        background: rgba(74, 78, 102, 0.92) !important;
        border-color: rgba(233, 207, 146, 0.85) !important;
        transform: scale(1.05);
      }
      footer.signoff.pv-dusk #lights {
        position: absolute;
        left: 0;
        top: 52px;
        width: 100%;
        height: 365px;
        display: block;
        pointer-events: none;
        z-index: 2;
      }
      footer.signoff.pv-dusk .foot-stars {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 1;
      }
      footer.signoff.pv-dusk .foot-stars i {
        position: absolute;
        width: 3px;
        height: 3px;
        border-radius: 50%;
        background: #f7e2a8;
        box-shadow: 0 0 6px 1px rgba(247, 226, 168, 0.72);
        animation: pv-twinkle 3.4s ease-in-out infinite;
      }
      @keyframes pv-twinkle {
        0%, 100% { opacity: 0.22; transform: scale(0.85); }
        50% { opacity: 0.95; transform: scale(1.25); }
      }
      footer.signoff.pv-dusk .foot-crest {
        position: relative;
        z-index: 2;
        padding: 44px 28px 38px;
        max-width: 340px;
        width: 100%;
        margin: 12px auto 0;
        border: 1px solid rgba(233, 207, 146, 0.36);
        border-radius: 170px 170px 18px 18px;
        background: radial-gradient(ellipse at 50% 35%, rgba(233, 207, 146, 0.09), transparent 72%);
      }
      footer.signoff.pv-dusk .foot-crest::before {
        content: "";
        position: absolute;
        inset: 7px;
        border: 1px solid rgba(233, 207, 146, 0.18);
        border-radius: 164px 164px 13px 13px;
        pointer-events: none;
      }
      footer.signoff.pv-dusk .foot-orn {
        font-size: 13px;
        letter-spacing: 0.35em;
        color: #e9cf92;
        margin: 0 0 12px;
        opacity: 0.9;
      }
      footer.signoff.pv-dusk .foot-names {
        font-family: var(--script, 'Pinyon Script', cursive);
        font-weight: 400;
        font-size: clamp(46px, 13vw, 58px);
        line-height: 1.05;
        color: #f7f0e4;
        margin: 0;
        text-shadow: 0 2px 14px rgba(24, 18, 36, 0.25);
      }
      footer.signoff.pv-dusk .foot-date {
        font-family: var(--serif, 'Cormorant Garamond', Georgia, serif);
        font-size: 12px;
        font-weight: 500;
        letter-spacing: 0.24em;
        text-transform: uppercase;
        color: #e9cf92;
        margin: 18px 0 0;
      }
      footer.signoff.pv-dusk .foot-note {
        font-family: var(--serif, 'Cormorant Garamond', Georgia, serif);
        font-style: italic;
        font-size: 16px;
        line-height: 1.55;
        color: #ebe4d8;
        margin: 16px auto 0;
        max-width: 260px;
        opacity: 0.92;
      }
      footer.signoff.pv-dusk .foot-sprig {
        display: block;
        width: 130px;
        margin: 20px auto 0;
        opacity: 0.9;
        pointer-events: none;
      }
      footer.signoff.pv-dusk .acp-bar {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 3;
        background: #fbf4e4;
        border-top: 1px solid rgba(154, 116, 50, 0.35);
        padding: 13px 20px calc(13px + var(--safe-b, 0px));
        text-align: center;
        color: #7a5620;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 12.5px;
        font-weight: 600;
        letter-spacing: 0.04em;
        line-height: 1.55;
      }
      footer.signoff.pv-dusk .acp-bar a {
        color: inherit;
        text-decoration: none;
        font-variant-numeric: tabular-nums;
      }
      html[lang="hi"] footer.signoff.pv-dusk .foot-names {
        font-family: var(--deva, 'Tiro Devanagari Hindi', serif);
        font-size: clamp(32px, 8.5vw, 40px);
        line-height: 1.3;
      }
      html[lang="hi"] footer.signoff.pv-dusk .foot-date,
      html[lang="hi"] footer.signoff.pv-dusk .foot-note {
        font-family: var(--deva, 'Tiro Devanagari Hindi', serif);
        font-style: normal;
        letter-spacing: 0.04em;
        text-transform: none;
      }
    `;
    document.head.appendChild(style);
  }

  function applyFootCopy(foot) {
    const lang = document.documentElement.lang === 'hi' ? 'hi' : 'en';
    const c = FOOT_COPY[lang];
    const n = foot.querySelector('.foot-names');
    const d = foot.querySelector('.foot-date');
    const t = foot.querySelector('.foot-note');
    if (n) n.innerHTML = c.namesHtml;
    if (d) d.textContent = c.date;
    if (t) t.innerHTML = c.note;
  }

  function upgradeFooter() {
    const foot = document.querySelector('#paper footer.signoff');
    if (!foot || foot.classList.contains('pv-dusk')) return;
    injectFootStyles();
    foot.classList.add('pv-dusk');
    foot.innerHTML = `
      <div class="foot-stars" aria-hidden="true">
        <i style="left:14%;top:18%;animation-delay:0s"></i>
        <i style="left:82%;top:22%;animation-delay:1.1s"></i>
        <i style="left:22%;top:36%;animation-delay:.6s"></i>
        <i style="left:76%;top:41%;animation-delay:1.9s"></i>
        <i style="left:10%;top:64%;animation-delay:1.4s"></i>
        <i style="left:88%;top:68%;animation-delay:.4s"></i>
        <i style="left:28%;top:78%;animation-delay:2.2s"></i>
        <i style="left:70%;top:80%;animation-delay:.9s"></i>
      </div>
      <canvas id="lights"></canvas>
      <div class="foot-crest">
        <p class="foot-orn">&#10022; &nbsp; &#10022; &nbsp; &#10022;</p>
        <h2 class="foot-names"></h2>
        <p class="foot-date"></p>
        <p class="foot-note"></p>
        <img class="foot-sprig" src="/invite/pavilion/kit/sprig_0.webp" alt="" decoding="async" loading="lazy">
      </div>
    `;
    const paper = document.getElementById('paper');
    const contacts = paper && paper.querySelector('#contacts');
    if (contacts) {
      foot.appendChild(contacts);
    }
    if (paper && !paper.querySelector('.pv-acp-bar')) {
      const bar = document.createElement('div');
      bar.className = 'pv-acp-bar';
      bar.innerHTML = '<div>A.C.P Invites</div><div><a href="tel:7000371321">7000371321</a></div>';
      paper.appendChild(bar);
    }
    applyFootCopy(foot);
    if (typeof window.stringLights === 'function') {
      const cv = foot.querySelector('#lights');
      if (cv) window.stringLights(cv);
    }
    new MutationObserver(() => applyFootCopy(foot)).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang'],
    });
  }

  function initFoot() {
    upgradeFooter();
    const paper = document.getElementById('paper');
    if (paper) {
      new MutationObserver(() => upgradeFooter()).observe(paper, { childList: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFoot);
  } else {
    initFoot();
  }
})();

/* Pavilion Gifts Wax-Seal 3D Envelope (after "Getting there" / #travel) */
(function () {
  const GIFT_COPY = {
    en: {
      heading: 'Gifts',
      sub: 'YOUR PRESENCE IS THE GREATEST GIFT',
      lead: 'Your presence and heartfelt blessings are all we truly wish for as we begin our journey together.',
      hint: 'Tap the seal',
      cardLines: [
        'With Blessings',
        'May love, laughter & happiness',
        'always bless Aadarsh & Shakshi.',
      ],
    },
    hi: {
      heading: 'आशीर्वाद',
      sub: 'आपकी उपस्थिति ही सबसे अनमोल उपहार है',
      lead: 'हमारी नई शुरुआत पर आपका स्नेह और आशीर्वाद ही हमारे लिए सबसे बड़ा उपहार है।',
      hint: 'मोहर को छुएँ',
      cardLines: [
        'सस्नेह आशीर्वाद',
        'आदर्श एवं साक्षी का जीवन',
        'सदा प्रेम और खुशियों से भरा रहे।',
      ],
    },
  };

  function injectGiftStyles() {
    if (document.getElementById('pv-gifts-css')) return;
    const style = document.createElement('style');
    style.id = 'pv-gifts-css';
    style.textContent = `
      #gifts {
        position: relative;
        text-align: center;
        padding: 46px 22px 42px;
        overflow-x: clip;
      }
      #gifts .pv-gift-title {
        font-family: var(--script, 'Pinyon Script', cursive);
        font-weight: 400;
        font-size: clamp(38px, 10vw, 48px);
        line-height: 1.08;
        color: var(--ink, #3a211d);
        margin: 0 0 8px;
      }
      #gifts .pv-gift-sub {
        font-family: var(--serif, 'Cormorant Garamond', Georgia, serif);
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--gold-deep, #7a5620);
        margin: 0 auto 14px;
        max-width: 24ch;
        line-height: 1.5;
      }
      #gifts .pv-gift-lead {
        font-family: var(--serif, 'Cormorant Garamond', Georgia, serif);
        font-size: 16.5px;
        line-height: 1.55;
        color: var(--ink-soft, #5e4437);
        max-width: 30ch;
        margin: 0 auto 22px;
      }
      #gifts .pv-env-wrap {
        position: relative;
        max-width: 300px;
        width: 86%;
        margin: 18px auto 8px;
      }
      #gifts #env {
        position: relative;
        z-index: 3;
        width: 100%;
        aspect-ratio: 2.8 / 1.95;
        cursor: pointer;
      }
      #gifts #env .env3d {
        position: absolute;
        left: 0;
        bottom: 0;
        width: 100%;
        height: 205%;
        display: block;
      }
      #gifts .pv-gift-sub,
      #gifts .pv-gift-lead {
        transition: opacity 0.35s ease;
      }
      #gifts:has(#env.opened) .pv-gift-sub,
      #gifts:has(#env.opened) .pv-gift-lead {
        opacity: 0;
        pointer-events: none;
      }
      #gifts #env.opened + .pv-gift-hint {
        visibility: hidden;
      }
      #gifts:has(#env.opened) + .pv-gift-hint,
      #gifts:has(#env.opened) .pv-gift-hint {
        visibility: hidden;
      }
      #gifts .pv-card-overlay {
        position: absolute;
        left: 11%;
        right: 11%;
        bottom: 94%;
        height: 68%;
        z-index: 6;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 4px 10px;
        text-align: center;
        opacity: 0;
        transform: translateY(10px);
        pointer-events: none;
        transition: opacity 0.14s ease, transform 0.2s ease;
      }
      #gifts:has(#env.card-ready) .pv-card-overlay {
        opacity: 1;
        transform: translateY(0);
        pointer-events: auto;
        transition: opacity 0.3s ease, transform 0.35s ease;
      }
      #gifts .pv-card-h {
        font-family: var(--script, 'Pinyon Script', cursive);
        font-weight: 400;
        font-size: clamp(24px, 6.2vw, 29px);
        line-height: 1.05;
        color: #3a211d;
        margin: 0 0 6px;
        white-space: nowrap;
      }
      #gifts .pv-card-p {
        font-family: var(--serif, 'Cormorant Garamond', Georgia, serif);
        font-weight: 500;
        font-size: clamp(12px, 3.2vw, 13.5px);
        line-height: 1.38;
        color: #4a322a;
        margin: 0 0 11px;
        max-width: 100%;
      }
      #gifts .pv-card-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: #7a5620;
        color: #fffaf0;
        text-decoration: none;
        font-family: var(--serif, 'Cormorant Garamond', Georgia, serif);
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.13em;
        text-transform: uppercase;
        padding: 7px 16px;
        border-radius: 999px;
        box-shadow: 0 4px 10px rgba(90, 62, 22, 0.22);
        transition: transform 0.2s ease, background 0.2s ease;
        white-space: nowrap;
      }
      #gifts .pv-card-btn:hover {
        background: #664718;
        transform: scale(1.03);
      }
      html[lang="hi"] #gifts .pv-card-h {
        font-family: var(--deva, 'Tiro Devanagari Hindi', serif);
        font-size: clamp(20px, 5vw, 24px);
      }
      html[lang="hi"] #gifts .pv-card-p {
        font-family: var(--deva, 'Tiro Devanagari Hindi', serif);
        font-size: 13px;
      }
      #gifts .pv-gift-hint {
        font-family: var(--serif, 'Cormorant Garamond', Georgia, serif);
        font-style: italic;
        font-size: 14.5px;
        letter-spacing: 0.04em;
        color: var(--gold-deep, #8a6a32);
        margin: 6px 0 0;
      }
      html[lang="hi"] #gifts .pv-gift-title {
        font-family: var(--deva, 'Tiro Devanagari Hindi', serif);
        font-size: clamp(28px, 7.2vw, 34px);
      }
      html[lang="hi"] #gifts .pv-gift-sub,
      html[lang="hi"] #gifts .pv-gift-lead,
      html[lang="hi"] #gifts .pv-gift-hint {
        font-family: var(--deva, 'Tiro Devanagari Hindi', serif);
        font-style: normal;
        letter-spacing: 0;
        text-transform: none;
      }
    `;
    document.head.appendChild(style);
  }

  let giftsMounted = false;
  function mountGifts() {
    if (giftsMounted && document.getElementById('gifts')) return;
    const paper = document.getElementById('paper');
    if (!paper) return;
    const travel = paper.querySelector('#travel');
    const anchor = travel ? travel.nextSibling : paper.querySelector('#family');
    if (!anchor && !travel) return;

    injectGiftStyles();
    giftsMounted = true;

    const lang = document.documentElement.lang === 'hi' ? 'hi' : 'en';
    const c = GIFT_COPY[lang];

    const sec = document.createElement('section');
    sec.id = 'gifts';
    sec.className = 'sec in';
    sec.innerHTML = `
      <h2 class="pv-gift-title">${c.heading}</h2>
      <p class="pv-gift-sub">${c.sub}</p>
      <p class="pv-gift-lead">${c.lead}</p>
      <div class="pv-env-wrap">
        <div id="env">${c.cardLines.map((l) => `<p>${l}</p>`).join('')}</div>
        <div class="pv-card-overlay">
          <p class="pv-card-h">${c.cardLines[0]}</p>
          <p class="pv-card-p">${c.cardLines[1]}<br>${c.cardLines[2]}</p>
          <a class="pv-card-btn" href="https://wa.me/918871250835?text=${encodeURIComponent('Congratulations Aadarsh & Shakshi! Wishing you a lifetime of love, laughter & blessings.')}" target="_blank" rel="noopener">Send on WhatsApp</a>
        </div>
      </div>
      <p class="pv-gift-hint">${c.hint}</p>
    `;

    if (travel && travel.parentNode) {
      travel.parentNode.insertBefore(sec, travel.nextSibling);
    } else if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(sec, anchor);
    }

    const envEl = sec.querySelector('#env');
    if (envEl) {
      const waMsg = encodeURIComponent(
        'Congratulations Aadarsh & Shakshi! Wishing you a lifetime of love, laughter & blessings.'
      );
      const waUrl = `https://wa.me/918871250835?text=${waMsg}`;
      import('/invite/pavilion/envelope3d.js?v=8')
        .then(({ envelope3d }) =>
          envelope3d(envEl, {
            seal: '/invite/pavilion/kit/seal_0.webp',
            card: '/invite/pavilion/kit/card_0.webp',
            paper: '/invite/pavilion/kit/envelope_0.webp',
            copy: 'Send on WhatsApp',
            copied: 'Opening...',
            whatsappUrl: waUrl,
          })
        )
        .catch((err) => console.error('envelope3d error:', err));
    }

    new MutationObserver(() => {
      const l = document.documentElement.lang === 'hi' ? 'hi' : 'en';
      const cc = GIFT_COPY[l];
      const t = sec.querySelector('.pv-gift-title');
      const s = sec.querySelector('.pv-gift-sub');
      const ld = sec.querySelector('.pv-gift-lead');
      const h = sec.querySelector('.pv-gift-hint');
      if (t) t.textContent = cc.heading;
      if (s) s.textContent = cc.sub;
      if (ld) ld.textContent = cc.lead;
      if (h) h.textContent = cc.hint;
      const ch = sec.querySelector('.pv-card-h');
      const cp = sec.querySelector('.pv-card-p');
      if (ch) ch.textContent = cc.cardLines[0];
      if (cp) cp.innerHTML = `${cc.cardLines[1]}<br>${cc.cardLines[2]}`;
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  function initGifts() {
    mountGifts();
    const paper = document.getElementById('paper');
    if (paper) {
      new MutationObserver(() => {
        if (!document.getElementById('gifts')) {
          giftsMounted = false;
          mountGifts();
        }
      }).observe(paper, { childList: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGifts);
  } else {
    initGifts();
  }
})();

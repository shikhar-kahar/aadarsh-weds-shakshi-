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

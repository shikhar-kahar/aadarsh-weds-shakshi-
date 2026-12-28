/* Distinct, cinema-grade royal scroll animations — GSAP + ScrollTrigger + Lenis */
(function () {
  let lenis = null;
  let initializedForLang = null;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement('script');
      s.src = src;
      s.defer = true;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function injectMotionCSS() {
    if (document.getElementById('pv-motion-css')) return;
    const style = document.createElement('style');
    style.id = 'pv-motion-css';
    style.textContent = `
      .pv-scroll-bar {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        height: 2.5px;
        z-index: 9990;
        pointer-events: none;
        transform-origin: 0% 50%;
        transform: scaleX(0);
        background: linear-gradient(90deg, #b88a3b 0%, #f0d8a0 50%, #b8456a 100%);
        box-shadow: 0 0 8px rgba(184, 138, 59, 0.45);
      }
      .timeline { perspective: 900px; }
      .pv-tl-progress {
        position: absolute;
        left: 50%;
        top: 8px;
        bottom: 8px;
        width: 2px;
        margin-left: -1px;
        transform-origin: top center;
        transform: scaleY(0);
        background: linear-gradient(180deg, #b88a3b 0%, #d4a652 50%, #b8456a 100%);
        box-shadow: 0 0 6px rgba(184, 138, 59, 0.35);
        pointer-events: none;
        z-index: 0;
      }
      @keyframes pv-float-soft {
        0%, 100% { transform: translateY(0px) rotate(-0.6deg); }
        50% { transform: translateY(-6px) rotate(0.6deg); }
      }
      footer.signoff.pv-dusk .foot-sprig {
        animation: pv-float-soft 5.2s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);
  }

  function ensureScrollBar() {
    let bar = document.querySelector('.pv-scroll-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'pv-scroll-bar';
      document.body.appendChild(bar);
    }
    return bar;
  }

  function setupLenis() {
    if (lenis || typeof window.Lenis !== 'function') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    if (window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
    }
    if (window.gsap) {
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    }
  }

  function animatePaper() {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const paper = document.getElementById('paper');
    if (!gsap || !ScrollTrigger || !paper || !paper.children.length) return;

    injectMotionCSS();
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    setupLenis();

    const lang = document.documentElement.lang || 'en';
    // Wait until the opening gate unlocks scroll before creating ScrollTriggers
    if (document.body.classList.contains('sealed')) return;
    if (initializedForLang === lang && paper.dataset.gsapDone === '1') return;
    initializedForLang = lang;
    paper.dataset.gsapDone = '1';

    ScrollTrigger.getAll().forEach((st) => st.kill());

    paper.querySelectorAll('.reveal').forEach((el) => {
      el.classList.add('in');
      el.style.transition = 'none';
    });

    const silk = 'power3.out';

    // 0. Top gold shimmer scroll progress bar
    const bar = ensureScrollBar();
    gsap.to(bar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.25 },
    });

    // 1. Hero palace parallax depth
    const hero = document.getElementById('hero');
    const heroArt = document.getElementById('heroArt');
    const heroWords = document.getElementById('heroWords');
    if (hero && heroArt) {
      gsap.to(heroArt, {
        yPercent: 12,
        scale: 1.07,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
      });
    }
    if (hero && heroWords) {
      gsap.to(heroWords, {
        yPercent: -18,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
      });
    }

    // 2. Headings — calligraphy left-to-right clip-path wipe (NOT pop!)
    paper.querySelectorAll('.sec > .h, #moment .pv-title, #gifts .pv-gift-title').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0.15, clipPath: 'inset(0% 100% 0% 0%)' },
        {
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.15,
          ease: 'power2.inOut',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: el, start: 'top 78%', once: true },
        }
      );
    });

    // 3. Ornaments & dividers — center-outward silk unroll
    paper.querySelectorAll('.sec-orn').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, scaleX: 0 },
        {
          opacity: 1,
          scaleX: 1,
          duration: 0.95,
          ease: silk,
          scrollTrigger: { trigger: el, start: 'top 80%', once: true },
        }
      );
    });

    // 4. Date scratch cards — 3D horizontal deal-in flip
    const dateCards = paper.querySelectorAll('#date .scratch, #date .card, #date .slot, #date .date-cards > *, #date .sc-row > *');
    if (dateCards.length) {
      gsap.fromTo(
        dateCards,
        { opacity: 0, rotateY: -78, transformPerspective: 800 },
        {
          opacity: 1,
          rotateY: 0,
          duration: 1.0,
          stagger: 0.15,
          ease: silk,
          scrollTrigger: { trigger: '#date', start: 'top 86%', once: true },
        }
      );
    }

    // 5. Invitation arch — vertical curtain unveil
    const arch = paper.querySelector('#archCard');
    if (arch) {
      gsap.fromTo(
        arch,
        { opacity: 0.2, clipPath: 'inset(10% 0% 10% 0%)', y: 20 },
        {
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          y: 0,
          duration: 1.35,
          ease: 'power2.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: arch, start: 'top 78%', once: true },
        }
      );
    }

    // 6. Story paragraph & milestones — alternating horizontal drift
    const story = paper.querySelector('#story .story');
    if (story) {
      gsap.fromTo(
        story,
        { opacity: 0, x: -30 },
        {
          opacity: 1,
          x: 0,
          duration: 0.95,
          ease: silk,
          scrollTrigger: { trigger: story, start: 'top 78%', once: true },
        }
      );
    }
    paper.querySelectorAll('.story-line li').forEach((li, i) => {
      gsap.fromTo(
        li,
        { opacity: 0, x: i % 2 === 0 ? -36 : 36 },
        {
          opacity: 1,
          x: 0,
          duration: 0.9,
          ease: silk,
          scrollTrigger: { trigger: li, start: 'top 80%', once: true },
        }
      );
    });

    // 7. Petal-sweep Polaroid — gentle fade on whole section so petals never detach from the print
    const momentHeap = paper.querySelector('#moment');
    if (momentHeap) {
      gsap.fromTo(
        momentHeap,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 1.0,
          ease: 'power2.out',
          scrollTrigger: { trigger: momentHeap, start: 'top 78%', once: true },
        }
      );
    }

    // 8. Glowing gold timeline spine drawing downward on scroll
    const timeline = paper.querySelector('.timeline');
    if (timeline) {
      let spine = timeline.querySelector('.pv-tl-progress');
      if (!spine) {
        spine = document.createElement('div');
        spine.className = 'pv-tl-progress';
        timeline.prepend(spine);
      }
      gsap.to(spine, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: timeline, start: 'top 75%', end: 'bottom 60%', scrub: 0.4 },
      });
    }

    // 9. Day pills — calm drop-in from above (no bounce)
    paper.querySelectorAll('.tl-day').forEach((pill) => {
      gsap.fromTo(
        pill,
        { opacity: 0, y: -16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          ease: silk,
          scrollTrigger: { trigger: pill, start: 'top 80%', once: true },
        }
      );
    });

    // 10. Jharokha ceremony cards — alternating storybook swing & opposite text slide
    paper.querySelectorAll('.timeline .tl').forEach((row, idx) => {
      const art = row.querySelector('.art');
      const txt = row.querySelector('.txt');
      const odd = idx % 2 === 0;
      if (art) {
        gsap.fromTo(
          art,
          { opacity: 0, x: odd ? -58 : 58, rotate: odd ? -6 : 6 },
          {
            opacity: 1,
            x: 0,
            rotate: 0,
            duration: 1.05,
            ease: silk,
            scrollTrigger: { trigger: row, start: 'top 78%', once: true },
          }
        );
      }
      if (txt) {
        gsap.fromTo(
          txt,
          { opacity: 0, x: odd ? 42 : -42 },
          {
            opacity: 1,
            x: 0,
            duration: 0.95,
            delay: 0.12,
            ease: silk,
            scrollTrigger: { trigger: row, start: 'top 78%', once: true },
          }
        );
      }
    });

    // 11. Countdown numbers — calm clock flip-down
    const cdCells = paper.querySelectorAll('#countdown .cd > div, #countdown .count > div');
    if (cdCells.length) {
      gsap.fromTo(
        cdCells,
        { opacity: 0, rotateX: -72, transformPerspective: 600 },
        {
          opacity: 1,
          rotateX: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: silk,
          scrollTrigger: { trigger: cdCells[0], start: 'top 78%', once: true },
        }
      );
    }

    // 12. Venue palace painting — bottom-to-top curtain unveil + subtle scroll parallax
    const venueImg = paper.querySelector('#venue img');
    if (venueImg) {
      gsap.fromTo(
        venueImg,
        { opacity: 0.3, clipPath: 'inset(18% 0% 0% 0%)' },
        {
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.3,
          ease: 'power2.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: venueImg, start: 'top 80%', once: true },
        }
      );
      gsap.to(venueImg, {
        y: -20,
        ease: 'none',
        scrollTrigger: { trigger: '#venue', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }

    // 13. Travel, Map & 3D Gifts envelope — smooth directional slides
    paper.querySelectorAll('#travel li, #travel .stay-card').forEach((el, i) => {
      gsap.fromTo(
        el,
        { opacity: 0, x: i % 2 === 0 ? -24 : 24 },
        {
          opacity: 1,
          x: 0,
          duration: 0.85,
          ease: silk,
          scrollTrigger: { trigger: el, start: 'top 80%', once: true },
        }
      );
    });

    const envWrap = paper.querySelector('#gifts #env');
    if (envWrap) {
      gsap.fromTo(
        envWrap,
        { opacity: 0, y: 42, rotate: 3.5 },
        {
          opacity: 1,
          y: 0,
          rotate: 0,
          duration: 1.1,
          ease: silk,
          scrollTrigger: { trigger: envWrap, start: 'top 78%', once: true },
        }
      );
    }

    // 14. Family headings & EVERY list item — calm alternating drift right as each line enters view
    paper.querySelectorAll('#family .caps, #family h3, #family li, #family p').forEach((el, i) => {
      if (el.classList.contains('h')) return;
      el.style.overflowWrap = 'break-word';
      gsap.fromTo(
        el,
        { opacity: 0, x: i % 2 === 0 ? -24 : 24 },
        {
          opacity: 1,
          x: 0,
          duration: 0.72,
          ease: silk,
          scrollTrigger: { trigger: el, start: 'top 75%', once: true },
        }
      );
    });

    // 15. Dusk closing arch crest — slow majestic rise (no blur/pop)
    const crest = paper.querySelector('.foot-crest');
    if (crest) {
      gsap.fromTo(
        crest,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: { trigger: crest, start: 'top 78%', once: true },
        }
      );
    }

    // 16. Contacts — sleek right-to-left slide
    const contactRows = paper.querySelectorAll('#contacts li, #contacts .row, #contacts a');
    if (contactRows.length) {
      gsap.fromTo(
        contactRows,
        { opacity: 0, x: 26 },
        {
          opacity: 1,
          x: 0,
          duration: 0.78,
          stagger: 0.12,
          ease: silk,
          scrollTrigger: { trigger: '#contacts', start: 'top 80%', once: true },
        }
      );
    }

    // Refresh triggers once images/fonts settle and when the opening gate unlocks scroll
    setTimeout(() => ScrollTrigger.refresh(), 300);
    setTimeout(() => ScrollTrigger.refresh(), 1200);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  }

  function boot() {
    Promise.all([
      loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js'),
      loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/ScrollTrigger.min.js'),
      loadScript('https://cdn.jsdelivr.net/npm/lenis@1.1.20/dist/lenis.min.js'),
    ])
      .then(() => {
        animatePaper();
        // Initialize ScrollTriggers only after the opening palace gate finishes & unlocks scrolling
        new MutationObserver(() => {
          if (!document.body.classList.contains('sealed')) {
            setTimeout(() => animatePaper(), 120);
            setTimeout(() => { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); }, 650);
          }
        }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
        window.addEventListener('load', () => {
          if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        });
        window.addEventListener('orientationchange', () => {
          setTimeout(() => { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); }, 250);
        });
        const paper = document.getElementById('paper');
        if (paper) {
          let timer = null;
          new MutationObserver(() => {
            clearTimeout(timer);
            timer = setTimeout(() => {
              paper.dataset.gsapDone = '0';
              animatePaper();
            }, 180);
          }).observe(paper, { childList: true });
        }
        new MutationObserver(() => {
          const p = document.getElementById('paper');
          if (p) p.dataset.gsapDone = '0';
          setTimeout(animatePaper, 220);
        }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
      })
      .catch((err) => console.warn('motion.js load skipped:', err));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

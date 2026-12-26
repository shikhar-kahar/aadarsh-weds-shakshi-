/*
 * Deepotsav: Ayodhya's decoration (theme.decor "deepotsav", loaded by layouts/keepsake.js, 2 November
 * 2026). A line of clay diyas, drawn in code, curves under the countdown. As it comes into view they
 * light one after another from the middle outwards, as the ghats light in the opening, and then their
 * flames keep flickering. With reduced motion, or in a still preview, they are simply lit.
 *
 * Only adds elements: the engine's own countdown, reveals and words stay as they are.
 */
(() => {
  const still = () => new URLSearchParams(location.search).has("quiet") || document.documentElement.classList.contains("quiet") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = 13;
  const DIYA = `<svg viewBox="0 0 24 34" aria-hidden="true">
    <circle class="dp-glow" cx="12" cy="13" r="11" fill="url(#dpGlow)"/>
    <path class="dp-flame" d="M12 3.5C14.6 8 15.4 11.4 12 16C8.6 11.4 9.4 8 12 3.5Z" fill="url(#dpFlame)"/>
    <path d="M2.5 19.5Q12 33 21.5 19.5Z" fill="url(#dpClay)"/>
    <path d="M2.5 19.5H21.5" stroke="#E9B48F" stroke-width="1.2" stroke-linecap="round"/>
  </svg>`;
  let off = () => {};

  function deepotsav(paper) {
    off();
    const sec = paper.querySelector("#countdown");
    if (!sec || sec.querySelector(".dp-row")) return;
    const row = document.createElement("div");
    row.className = "dp-row";
    row.setAttribute("aria-hidden", "true");
    row.innerHTML = `<svg class="dp-defs" width="0" height="0"><defs>
      <radialGradient id="dpGlow"><stop offset="0" stop-color="#FFD98A" stop-opacity=".75"/><stop offset=".45" stop-color="#F0A53C" stop-opacity=".28"/><stop offset="1" stop-color="#F0A53C" stop-opacity="0"/></radialGradient>
      <linearGradient id="dpFlame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFF6DC"/><stop offset=".45" stop-color="#FFC94D"/><stop offset="1" stop-color="#E8781C"/></linearGradient>
      <linearGradient id="dpClay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8683A"/><stop offset="1" stop-color="#7A3418"/></linearGradient>
    </defs></svg>` + Array.from({ length: N }, (_, i) => {
      // A gentle arch, the middle diya highest, like a garland of lamps.
      const u = (i - (N - 1) / 2) / ((N - 1) / 2);
      return `<span class="dp" style="--y:${(-10 * u * u).toFixed(1)}px;--d:${(-(i * 0.37) % 1.6).toFixed(2)}s">${DIYA}</span>`;
    }).join("");
    const after = sec.querySelector("#countTo") || sec.lastElementChild;
    after.after(row);
    const diyas = [...row.querySelectorAll(".dp")];
    // From the middle outwards.
    const order = diyas.map((d, i) => [d, Math.abs(i - (N - 1) / 2)]).sort((a, b) => a[1] - b[1]);
    if (still()) { diyas.forEach((d) => d.classList.add("lit")); return; }
    const timers = [];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      // The middle one first, then each pair either side of it together.
      order.forEach(([d], j) => timers.push(setTimeout(() => d.classList.add("lit"), 250 + Math.ceil(j / 2) * 170)));
    }, { threshold: 0.6 });
    io.observe(row);
    off = () => { io.disconnect(); timers.forEach(clearTimeout); };
  }

  (window.SaathDecor = window.SaathDecor || {}).deepotsav = deepotsav;
})();

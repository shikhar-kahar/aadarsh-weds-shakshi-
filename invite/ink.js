/*
 * Colour helpers shared by the stationery pages: every theme colour used for text is moved just far
 * enough from its ground to be read (WCAG contrast), towards dark on light grounds and light on dark.
 */
(() => {
  const rgb = (h) => { const n = parseInt(h.replace("#", "").slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const hex = (c) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const luminance = (h) => { const [r, g, b] = rgb(h); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
  const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const isDark = (h) => luminance(h) < 0.3;

  // The first shade of `fg`, moving away from `bg`, that reaches `target`:1 against it.
  function shade(fg, bg, target = 4.6, lighten = 0) {
    const bL = luminance(bg), to = bL < 0.3 ? [255, 248, 232] : [24, 14, 4];
    const base = mix(rgb(fg), [255, 255, 255], lighten);
    for (let t = 0; t <= 1; t += 0.02) { const c = hex(mix(base, to, t)); if (contrast(luminance(c), bL) >= target) return c; }
    return hex(to);
  }

  // A gold foil gradient whose lightest stop still reads on the ground.
  const foil = (gold, bg) => {
    const deep = shade(gold, bg, 6), mid = shade(gold, bg, 4.2), hi = shade(gold, bg, 3.4, 0.35);
    return `linear-gradient(100deg, ${deep} 0%, ${mid} 22%, ${hi} 38%, ${deep} 55%, ${hi} 72%, ${deep} 100%)`;
  };

  window.SaathInk = { rgb, hex, mix, luminance, contrast, isDark, shade, foil };
})();

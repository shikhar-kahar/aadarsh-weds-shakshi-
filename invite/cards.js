(async () => {
  const q = new URLSearchParams(location.search);
  const kind = q.get("card") || "save";
  // "hi" is the card in the invite's second language, whichever it is (data.lang2, 10 November 2026):
  // ?lang= gives "hi" or that language's own code ("mr"). TAG below is its real language tag.
  const lang = ["hi", "mr", "bn", "as", "pa", "ur", "te", "gu", "ta"].includes(q.get("lang")) ? "hi" : "en";
  // The page is in the card's language, not the invite's: lines added without one of their own (the
  // PDF's venue, families and contacts) take the Hindi styles in a Hindi card. Surabhi's Hindi PDF of
  // an English invite set its addresses and families in a Latin face, as empty boxes (5 November 2026).
  document.documentElement.lang = lang;
  const slug = (q.get("c") || "demo").replace(/[^a-z0-9-]/gi, "");
  const SIZES = { save: [1080, 1350], fn: [1080, 1350], thanks: [1080, 1350], story: [1080, 1920], og: [1200, 630], invite: [576, 864] };
  // The invitation made 9:16 for a screen (?fit=screen): the video and the PDF's invitation page,
  // with the painted frame on the screen's edges instead of a 6x9 card on paper (Gautam, 1 November 2026).
  const SCREEN = kind === "invite" && q.get("fit") === "screen";
  const [W, H] = SCREEN ? [576, 1024] : SIZES[kind] || SIZES.save;
  const card = document.getElementById("card");
  Object.assign(card.style, { width: `${W}px`, height: `${H}px` });
  card.classList.add(kind);
  // Drawn for a phone's screen: the video invite and the invite PDF, whose pages are opened at
  // /__export. The lines round the names come larger and heavier, since families read them small in
  // WhatsApp (the collab bride Dipanwita, 3 November 2026). Card downloads (/__render) keep their sizes.
  const PHONE = location.pathname.startsWith("/__export");
  if (PHONE) card.classList.add("phone");
  document.documentElement.lang = lang;

  // The page sets window.SAATH = { root, data, hd } (web/src/lib/server/invite-html.ts). Full-size art
  // (SAATH.hd, a gated URL prefix) is used only for paid downloads; previews use the screen-size art.
  const SAATH = window.SAATH || {};
  const ROOT = SAATH.root || "";
  let data = null;
  if (SAATH.draft || q.has("draft")) try { data = JSON.parse(localStorage.getItem("saath-draft") || "null"); } catch {}
  data ||= SAATH.data || (await (await fetch(`${ROOT}couples/${slug}/invite.json`)).json());
  // The second language beyond Hindi, its words from langs.js (as the invite, engine.js), and the tag
  // and right-to-left for Urdu on every line in it.
  const L2 = ["mr", "bn", "as", "pa", "ur", "te", "gu", "ta"].includes(data.lang2) ? data.lang2 : "hi";
  const PK = L2 === "hi" ? null : await new Promise((ok) => {
    if (window.SaathLangs) return ok(window.SaathLangs[L2] || null);
    const s = document.createElement("script"); s.src = `${SAATH.root || ""}langs.js`;
    s.onload = () => ok(window.SaathLangs?.[L2] || null); s.onerror = () => ok(null);
    document.head.appendChild(s);
  });
  const TAG = lang === "en" ? "en" : L2;
  const LA = `lang="${TAG}"${TAG === "ur" ? ' dir="auto"' : ""}`;
  const L2A = `lang="${L2}"${L2 === "ur" && lang === "hi" ? ' dir="auto"' : ""}`;
  document.documentElement.lang = TAG;
  let tid =(q.get("t") || data.theme || "jharokha").replace(/[^a-z0-9-]/gi, "");
  // A walk-through's cards are drawn in the painted collection it walks through.
  const WALK_ID = SAATH.bases?.[tid] ? tid : null;
  if (SAATH.bases?.[tid]) tid = SAATH.bases[tid];
  const base = `${ROOT}themes/${tid}/`;
  const theme = await (await fetch(`${base}theme.json`)).json();
  const hdBase = SAATH.hd ? `${SAATH.hd}${tid}/` : base;
  const hd = (k) => (theme.art?.[k] ? `${hdBase}${theme.art[k]}` : null);
  // A hero made to hold the couple's photos (Hum Dono's polaroids) would be empty on the story card
  // and the link preview: the theme names other art for them. It is screen-size art, not in the HD set.
  const cardHero = theme.art?.cardHero || null;
  const heroSrc = cardHero ? `${base}${cardHero.file}` : hd("hero");
  const media = (src) => (/^(data:|blob:|https?:|\/)/.test(src) ? src : `${ROOT}couples/${slug}/${src}`);
  // The couple's own lettering (data.fonts, 14 November 2026) in place of the design's script, and
  // capitals for the small lines (--caps), as on the invite (engine.js).
  const LETTERS = data?.fonts || {}, isFace = (n) => typeof n === "string" && /^[A-Za-z ]{2,40}$/.test(n);
  // One invite's own colours (data.custom.palette, set by us), over the design's, as engine.js sets them.
  const ownPalette = data?.custom?.palette && typeof data.custom.palette === "object" ? Object.fromEntries(Object.entries(data.custom.palette).filter(([k, v]) => /^(ink|paper|accent|accent2|gold|night)$/.test(k) && /^#[0-9a-f]{6}$/i.test(String(v)))) : {};
  const P = { ...theme.palette, ...ownPalette }, F = isFace(LETTERS.script) && isFace(LETTERS.caps) ? { ...theme.fonts, script: LETTERS.script, caps: LETTERS.caps } : theme.fonts || {};
  // One invite's names in the design's display face, not its script (custom.namesDisplay, as walk.js): Ayushi's capitals,
  // which Shiv Vivah's script ran together, read in Cinzel on her video and now her PDF too (17 December 2026).
  const NAMES_FACE = data?.custom?.namesDisplay === true ? (isFace(F.display) ? F.display : isFace(F.caps) ? F.caps : null) : null;
  const I = window.SaathInk;

  // An Islamic wedding never shows a Hindu line or deity, and a nikah design no Hindu line or deity for
  // anyone (Gautam, 23 November 2026): the same rules as engine.js (islamic, invocationFor), so every
  // card, the PDF and the video's invitation match the invite.
  const NIKAH_DESIGNS = ["noor", "mehtab", "walk-shalimar"];
  const HINDU_EMBLEMS = ["ganesha", "ganesha-simple", "radha-krishna", "shiva-parvati", "kalash", "om", "swastik"];
  const ISLAMIC_FN = /\bni?k+a+h|\bnikha\b|walim|valim|rukhsat/i;
  const HINDU_LINE = /[ऀ-ॿ]|உ|శ్రీ|শ্রী|শ্ৰী/;
  const ARABIC = /[؀-ۿﭐ-﷿]/;
  const hinduPicked = HINDU_EMBLEMS.includes(data?.emblem) && ["muslim", "sikh", "christian", "none"].includes(data?.community);
  const ourNikah = (e) => (e?.id === "wedding" && (e?.name?.en || "").trim() === "Nikah" && e?.name?.hi !== "विवाह") || (e?.id === "reception" && (e?.name?.en || "").trim() === "Walima" && e?.name?.hi !== "रिसेप्शन");
  const islamic = !hinduPicked && (data?.community === "muslim" || (data?.events || []).some((e) => ISLAMIC_FN.test(e?.name?.en || "") && !ourNikah(e)));
  const nikahDesign = NIKAH_DESIGNS.includes(data?.theme || q.get("t") || "");
  const takesDeity = !islamic && !nikahDesign;

  // Fonts from the theme, with a plain request too for families that lack italics.
  // display=block hides text until its font arrives, so the card waits for these sheets and their
  // faces before it calls itself ready (a download taken earlier came out with no words).
  const fam = [...new Set([F.script, F.serif, F.caps, F.deva, F.devaDisplay, NAMES_FACE, "Tiro Devanagari Hindi", "Cormorant Garamond"].filter(Boolean))];
  const sheets = [];
  for (const href of [`https://fonts.googleapis.com/css2?${fam.map((n) => `family=${n.replace(/ /g, "+")}:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600`).join("&")}&display=block`, `https://fonts.googleapis.com/css2?${fam.map((n) => `family=${n.replace(/ /g, "+")}`).join("&")}&display=block`]) {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = href;
    sheets.push(new Promise((r) => { l.onload = l.onerror = r; }));
    document.head.appendChild(l);
  }
  // Pinyon Script's capital S reads as a T or an L, so its S comes from Allura, as on the invite
  // (engine.js applyTheme): that one letter, asked for on its own.
  const CAP_S = { "Pinyon Script": "Allura" };
  const capS = CAP_S[F.script || "Pinyon Script"];
  if (capS) {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?family=${capS.replace(/ /g, "+")}&text=S&display=block`;
    sheets.push(new Promise((r) => { l.onload = l.onerror = r; }));
    document.head.appendChild(l);
  }
  // An Arabic invocation (Bismillah, 31 October 2026) gets its own face, asked for on its own: Amiri
  // has none of the weights the first request names, which would fail that request for every face.
  // The server that draws downloads has no Arabic font of its own.
  if (islamic || data?.community === "muslim" || /[؀-ۿ]/.test(String(data?.invocation || ""))) {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Amiri&display=block";
    sheets.push(new Promise((r) => { l.onload = l.onerror = r; }));
    document.head.appendChild(l);
  }
  // Emoji the couple typed (a 🙏 ending their closing line, 3 November 2026) need a face of their
  // own: the Chrome that draws exports on Lambda has none, and draws a box.
  const EMOJI = /\p{Emoji_Presentation}/u.test(JSON.stringify(data || {}));
  if (EMOJI) {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=block";
    sheets.push(new Promise((r) => { l.onload = l.onerror = r; }));
    document.head.appendChild(l);
  }
  // Everything the card may set in words: the couple's, and the line we put above the invitation.
  const ALL_TEXT = `${JSON.stringify(data || {})}${theme.invocation || ""}`;
  // A Bengali invocation (1 November 2026) the same way: Tiro Bangla has one weight. And Bengali
  // letters anywhere in the invite (17 November 2026).
  if (data?.community === "bengali" || data?.community === "assamese" || /[ঀ-৿]/.test(ALL_TEXT) || L2 === "bn" || L2 === "as") {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Tiro+Bangla&display=block";
    sheets.push(new Promise((r) => { l.onload = l.onerror = r; }));
    document.head.appendChild(l);
  }
  // The other second languages' faces, and Gurmukhi for a Sikh invocation (ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ), each
  // asked for on its own, since none has the weights the first request names (10 November 2026).
  // Telugu, Gujarati and Tamil too (13 November 2026, engine.js L2_FACE), and their faces for an
  // invocation in their script whatever the second language (a Telugu card's శ్రీరస్తు శుభమస్తు అవిఘ్నమస్తు).
  const L2_FACE = { mr: "Tiro Devanagari Marathi", bn: "Tiro Bangla", as: "Tiro Bangla", pa: "Tiro Gurmukhi", ur: "Gulzar", te: "Tiro Telugu", gu: "Noto Serif Gujarati", ta: "Tiro Tamil" };
  const l2Face = L2 === "hi" ? null : F[L2] || L2_FACE[L2];
  // A tradition's own line (INVOCATION, below) is in no field of the invite, so its script is named here.
  const TRADITION_SCRIPT = { telugu: "శ్రీ", tamil: "உ", bengali: "শ্রী", assamese: "শ্ৰী" };
  const invText = `${data?.invocation || ""}${data?.invocationHi || ""}${theme.invocation || ""}${TRADITION_SCRIPT[data?.community] || ""}`;
  const scriptFaces = [[/[ఀ-౿]/, "Tiro Telugu"], [/[઀-૿]/, "Noto Serif Gujarati"], [/[஀-௿]/, "Tiro Tamil"]].filter(([re]) => data?.invocation !== false && re.test(invText)).map(([, f]) => f);
  // A face for every script the invite's words use, whatever its second language, behind the faces
  // the card names (otherFaces, below): the server that draws downloads has no Indian fonts of its
  // own, and a Gujarati invite's ॥ श्री गणेशाय नमः ॥ printed as boxes in the 6 x 9 PDF (17 November
  // 2026). Devanagari's is the design's own Hindi face, which the first requests load already.
  const devaFace = F.deva || "Tiro Devanagari Hindi";
  const SCRIPTS = [[/[ऀ-ॿ]/, devaFace], [/[઀-૿]/, F.gu || "Noto Serif Gujarati"], [/[ঀ-৿]/, "Tiro Bangla"], [/[਀-੿]/, "Tiro Gurmukhi"], [/[ఀ-౿]/, "Tiro Telugu"], [/[஀-௿]/, "Tiro Tamil"], [/[؀-ۿ]/, "Gulzar"]];
  // The invocation's script counts too: a Telugu family's శ్రీరస్తు శుభమస్తు అవిఘ్నమస్తు, their tradition's
  // line, loaded Tiro Telugu but left it out of the faces the line is set in, and printed as boxes of
  // question marks in Tejomayi's PDF (23 November 2026).
  const usedFaces = SCRIPTS.filter(([re]) => re.test(ALL_TEXT) || (data?.invocation !== false && re.test(invText))).map(([, f]) => f).filter((f) => f !== l2Face && f !== devaFace);
  const ownFaces = [l2Face, L2 === "ur" ? "Noto Nastaliq Urdu" : null, data?.invocation !== false && /[਀-੿]/.test(`${data?.invocation || ""}${theme.invocation || ""}`) ? "Tiro Gurmukhi" : null, ...scriptFaces, ...usedFaces];
  for (const face of new Set(ownFaces.filter((x) => x && x !== "Tiro Bangla"))) {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?family=${face.replace(/ /g, "+")}&display=block`;
    sheets.push(new Promise((r) => { l.onload = l.onerror = r; }));
    document.head.appendChild(l);
  }

  const pick = (v) => (v && typeof v === "object" ? (lang === "hi" ? v.hi || v.en : v.en) : v) || "";
  // A function's place written as a dash or a dot alone ("-", "."): the couple's way of saying it has no place to show,
  // so its page leaves out the main venue and its address too (Angela & Pratiyush, 8 December 2026).
  const noPlace = (ev) => /^[\s\p{P}]+$/u.test(pick(ev?.place));
  const placeOf = (ev) => (noPlace(ev) ? "" : pick(ev?.place));
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const nb0 = (v) => String(v ?? "").replace(/(^|\s)(Late|Smt\.|Shrimati|Shri|Sri|Dr\.|Mr\.|Mrs\.|Ms\.|श्रीमती|श्री|स्व\.|डॉ\.)\s+/g, "$1$2 ").replace(/\s+(&|एवं|और)\s+/g, " $1 ");
  // The other scripts' honorifics and joins too (engine.js nb), and a Marathi card's सौ. and व.
  const nb = (v) => {
    const s = nb0(v).replace(/(^|\s)(শ্রীমতী|শ্রী|শ্ৰীমতী|শ্ৰী|স্বৰ্গীয়|স্বর্গীয়|ਸ਼੍ਰੀਮਤੀ|ਸ੍ਰੀਮਤੀ|ਸ਼੍ਰੀ|ਸ੍ਰੀ|ਸਵ\.|ਡਾ\.|جناب|محترمہ|محترم|مرحوم|ڈاکٹر|శ్రీమతి|శ్రీ|కీ\.శే\.|స్వర్గీయ|డా\.|શ્રીમતી|શ્રી|સ્વ\.|ડૉ\.|திருமதி|திரு|அமரர்|டாக்டர்)\s+/g, "$1$2\xa0").replace(/\s+(ও|আৰু|ਅਤੇ|اور|మరియు|અને|மற்றும்)\s+/g, "\xa0$1 ");
    return L2 === "mr" ? s.replace(/(^|\s)(सौ\.|श्री\.|कै\.|चि\.|कु\.)\s+/g, "$1$2\xa0").replace(/\s+(व|आणि)\s+/g, "\xa0$1 ") : s;
  };
  // The parents' names, each line typed its own line (a second for the grandparents, engine.js parentLines).
  const parentLines = (b) => String(pick(b) || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => esc(nb(l))).join("<br>");
  // The parents, then any line naming another relation (G/D/O, N/O, the grandparents …) and every line
  // after it smaller, as engine.js parentBlock sets the website's (Nayanaa, 18 November 2026).
  const RELATION = /^(?:\(|[GN]\s*\/\s*[DSO]|[DSN]\s*\/\s*O\b|N\.?\s*O\.?\s|Grand|Gr\.?\s*[DS]|Dohit|Doht|Naati|Nat[ai]n\b|Pautra|Nephew|Niece|With best compliments|Swagat|स्वागत)|पोत[ाीे]|पौत्र|नात[ीि]|नातिन|दोहित|दौहित्र|भतीज|भांज|नात[ूु]/i;
  const parentBlock = (b) => {
    const lines = String(pick(b) || "").split("\n").map((l) => l.trim()).filter(Boolean);
    const at = lines.findIndex((l, i) => i > 0 && RELATION.test(l));
    if (at < 0) return lines.map((l) => esc(nb(l))).join("<br>");
    return lines.slice(0, at).map((l) => esc(nb(l))).join("<br>") + `<span class="par-more">${lines.slice(at).map((l) => `<span>${esc(nb(l))}</span>`).join("")}</span>`;
  };
  const loc = lang === "hi" ? PK?.meta.locale || "hi-IN" : "en-IN";
  // Assamese and Punjabi dates from langs.js, since Chrome has neither (engine.js fmt).
  // One invite's months in full in its second language (custom.monthsLong, engine.js fmt the same).
  const fmt = (iso, o0) => {
    const o = lang === "hi" && o0?.month === "short" && data?.custom?.monthsLong === true ? { ...o0, month: "long" } : o0;
    return lang === "hi" && PK?.meta.months ? window.SaathLangs.format(L2, iso, o) : new Intl.DateTimeFormat(loc, { timeZone: "Asia/Kolkata", ...o }).format(new Date(iso));
  };
  // Hindi invitations name the part of the day rather than writing am/pm: सुबह 10:30, शाम 7:00. The
  // other languages too, each in its own words (langs.js).
  const clock = (iso) => {
    // One invite's times with "PM" in capitals (custom.timeCaps, engine.js clock the same).
    if (lang !== "hi") return fmt(iso, { hour: "numeric", minute: "2-digit" }).replace(/\b([AP])\.?\s?M\.?(?![a-z])/gi, (all, x) => (data?.custom?.timeCaps === true ? `${x.toUpperCase()}M` : all));
    if (PK) return window.SaathLangs.clock(L2, iso);
    const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso)).split(":").map(Number);
    const part = h < 4 ? "रात" : h < 12 ? "सुबह" : h < 16 ? "दोपहर" : h < 20 ? "शाम" : "रात";
    return `${part} ${h % 12 || 12}:${String(m).padStart(2, "0")}`;
  };
  // An end time only when it's after the start: one left at the start (an iPhone's picker can't
  // clear it) read "2:00 pm to 2:00 pm" (3 November 2026).
  const until = (ev) => Boolean(ev.end && ev.start && new Date(ev.end) > new Date(ev.start));
  const T = {
    en: { save: "Save the date", follow: "Invitation to follow", amp: "&", blessing: "With the blessings of our elders, you are invited to the wedding of", ownVoice: "Together with our families, we invite you to our wedding", daughter: "Daughter of", son: "Son of", with: "with", at: (t) => `at ${t}`, qr: "Every celebration, the map and your reply are on your invitation page.", wear: "Wear", thanks: "Thank you", thanksLine: "for blessing our wedding", welcome: "Welcome to the wedding of" },
    hi: { save: "शुभ विवाह", follow: "निमंत्रण जल्द ही", amp: "संग", blessing: "पूज्य बुज़ुर्गों के आशीर्वाद से", ownVoice: "अपने परिवारों के साथ, हम आपको अपने विवाह में आमंत्रित करते हैं", daughter: "सुपुत्री", son: "सुपुत्र", with: "संग", close: "के शुभ विवाह में आप सपरिवार सादर आमंत्रित हैं।", at: (t) => `${t} बजे`, qr: "सभी समारोह, नक्शा और आपका जवाब, आपके निमंत्रण पृष्ठ पर।", wear: "पहनावा", thanks: "धन्यवाद", thanksLine: "हमारे विवाह को आशीर्वाद देने के लिए", welcome: "शुभ विवाह" },
  }[lang];
  T.range = lang === "hi" ? (a, b) => `${a} से ${b} तक` : (a, b) => `${a} to ${b}`;
  // A function with no set end (onwards, 11 November 2026): "6:00 pm onwards". A language beyond Hindi
  // without the words (langs.js cards.from) gives the time alone.
  T.from = lang === "hi" ? (PK ? PK.cards?.from || null : (t) => `${t} बजे से`) : (t) => `${t} onwards`;
  T.fests = lang === "hi" ? "उत्सव" : "celebrations";
  T.andJoin = lang === "hi" ? "एवं" : "&";
  // A language beyond Hindi: the invite's words (langs.js ui) and the cards' own.
  if (lang === "hi" && PK) {
    const { amp, blessing, ownVoice, daughter, son, with: w, close, welcome } = PK.ui;
    Object.assign(T, { amp, blessing, ownVoice, daughter, son, with: w, close, welcome, fests: PK.meta.fests, andJoin: PK.meta.andJoin }, PK.cards);
  }
  // An engagement, a function or a save-the-date (data.occasion) changes only the words that name it,
  // and the function whose time the invitation gives (as in engine.js).
  const occ = ["engagement", "save-the-date", "function"].includes(data.occasion) ? data.occasion : "wedding";
  // The words that name each function (engine.js SLOTS, OWN and WEDDING), here before the functions
  // are first read. A function's Hindi name is kept only while it names the same function as its
  // English one: the usual Wedding renamed to a Gaaye Holud in English kept विवाह under it
  // (engine.js FN_WORDS, 3 November 2026).
  const SLOTS = [
    ["haldi", /haldi|हल्दी|holud|हलुद|halad|हळद|nuoni|নোৱনি|হলুদ|ਹਲਦੀ|vatna|ਵਟਣਾ|maiyan|ਮਾਈਆਂ|mayun|مایوں|ہلدی|పసుపు|હળદર|હલદી|மஞ்சள்/, /pithi|पीठी|ubtan|manjha|مانجھا|मांझा|\btel\b|telbaan|ابٹن|pellikuthuru|pellikoothuru|pellikoduku|mangala ?snanam|పెళ్లికూతురు|పెళ్ళికూతురు|పెళ్లికొడుకు|పెళ్ళికొడుకు|మంగళ ?స్నానం|પીઠી|நலங்கு/],
    ["mehendi", /mehe?ndi|mehandi|मेहंदी|मेंहदी|मेहँदी|मेहेंदी|মেহেন্দি|মেহেন্দী|ਮਹਿੰਦੀ|مہندی|మెహందీ|మెహెందీ|મહેંદી|મેંદી|மெஹந்தி|மெஹெந்தி/, /henna|\balta\b|గోరింటాకు|மருதாணி/],
    ["sangeet", /sangeet|sangit|संगीत|jaago|ਜਾਗੋ|সঙ্গীত|ਸੰਗੀਤ|سنگیت|సంగీత్|સંગીત|சங்கீத்/, /garba|dandiya|cocktail|mehfil|giddha|ਗਿੱਧਾ|qawwali|قوالی|dholki|ڈھولکی|ढोलकी|ગરબા|દાંડિયા/],
    ["reception", /reception|रिसेप्शन|bou ?bh?aa?t|bow ?bh?aa?t|बौभात|রিসেপশন|ৰিচেপচন|ਰਿਸੈਪਸ਼ਨ|ریسیپشن|বৌভাত|రిసెప్షన్|રિસેપ્શન|ரிசெப்ஷன்|வரவேற்பு/, /walima|valima|dinner|banquet|feast|भोज|ولیمہ|ولیمے|విందు|ભોજન|விருந்து/],
  ];
  const OWN = [
    ["roka", /roka|रोका|ਰੋਕਾ/],
    ["engagement", /engag|sagai|सगाई|mangni|मंगनी|kurmai|ਕੁੜਮਾਈ|juroon|joron|জোৰণ|sakharpuda|साखरपुडा|বাগদান|منگنی|నిశ్చితార్థ|સગાઈ|நிச்சயதார்த்த/, /\bring\b|sakhar|nichay|aa?shirbaa?d|आशीर्वाद|আশীর্বাদ|আঙঠি/],
    ["pool", /pool|swim|पूल|स्विम/],
    ["baraat", /ba+ra+t|बारात|ghu[dr]+ ?cha[dr]+h?i|\bnikr?asi\b|निकासी|gho[dr]i|घुड़चढ़ी|घोड़ी/],
    ["sehra", /sehe?ra|सेहरा/],
    ["dinner", /dinner|banquet|feast|भोज|\bbhoj\b/],
    ["cocktail", /cocktail|कॉकटेल/],
    ["ganesh", /ganesh ?(sthapana?|pujan|poojan|puja|pooja)|गणेश ?(स्थापना|पूजन|पूजा)|ગણેશ ?(સ્થાપના|પૂજન|પૂજા)|వినాయక ?(పూజ|చవితి)|விநாயகர் ?பூஜை|binayak|vinayak ?(sthapana?|pujan|poojan|puja|pooja)|बिनायक|विनायक ?(स्थापना|पूजन|पूजा)/],
    ["bhaat", /^(?!.*(bo[uw] ?bh?aa?t|बौभात|বৌভাত))(?=.*(\bbhaa?t\b|(^|[^\u0900-\u097f])भात|\bmaa?yra\b|\bmahera\b|माहेरा|(^|[^\u0900-\u097f])मायर[ाो]|\bmameru\b|મામેરુ))/],
    // Gulabi Mahal's (26 November 2026), kept the same as engine.js.
    ["bhajan", /bhajan|भजन/],
    ["varmala", /var ?ma+la|jai ?ma+la|वरमाला|जयमाला|\baksha[td]a\b|अक्षता|अक्षदा/],
    ["bidaai", /\b[bv]ida+i\b|विदाई|बिदाई/],
  ];
  // The nikah and a Sufi night's qawwali, where a theme paints them (Ivory's, 27 November 2026, for Sufiyan &
  // Sana), with a second baraat by car (art.fn.baraat2, for the second baraat). Read for the paintings only: as a
  // word the nikah stays the wedding (FN_WORDS, ownHi), and a theme without them keeps what it showed before.
  const ART_ONLY = [
    ["nikah", /nika+h|निकाह|نکاح/],
    ["qawwali", /qawwal|qavval|\bsufi\b|सूफ़ी|सूफी|क़व्वाली|कव्वाली|قوالی|صوفی/],
  ];
  const WEDDING = /wedding|shaadi|shadi|vivah|nikah|phera|lagan|anand|mandap|biye|bibaha?o?|शादी|विवाह|निकाह|फेरे|मंडप|बिये|\bbiya\b|lagna|laavan|লগ্ন|বিয়া|বিবাহ|लग्न|ਵਿਆਹ|ਅਨੰਦ|ਲਾਵਾਂ|نکاح|شادی|పెళ్లి(?!కూ|కొ)|పెళ్ళి(?!కూ|కొ)|వివాహ|కళ్యాణ|కల్యాణ|ముహూర్త|લગ્ન|વિવાહ|હસ્તમેળાપ|திருமண|கல்யாண|விவாக|முகூர்த்த/;
  const nameOf = (e) => `${e.name?.en || ""} ${e.name?.hi || ""}`.toLowerCase();
  const findIn = (list, s) => { for (const [k, a, b] of list) { if (a.test(s)) return [k, 0]; if (b?.test(s)) return [k, 1]; } return null; };
  const FN_WORDS = [...SLOTS, ...OWN, ["wedding", WEDDING], ["haldi", /halad|हळद/], ["reception", /स्वागत|वलीमा/], ["wedding", /phere|muhurt|मुहूर्त|आनंद कारज/], ["engagement", /निश्चय|sagaa+i|sagaee/]];
  const fnOf = (s) => findIn(FN_WORDS, (s || "").toLowerCase())?.[0] || "";
  // A Hindi name for several functions matched on any the English shares (engine.js ownHi, 5 November 2026).
  const fnsOf = (s) => { const t = (s || "").toLowerCase(); return new Set(FN_WORDS.filter(([, a, b]) => a.test(t) || b?.test(t)).map(([k]) => k)); };
  // A Hindi the couple wrote under an English of their own keeps (engine.js typedHi, 30 November 2026).
  const typedHi = (e) => !fnOf(e.name.en) && (/^event-/.test(e.id || "") || e.name.hi.trim().split(/\s+/).length > 1);
  const ownHi = (e) => { const hi = fnsOf(e?.name?.hi); if (hi.size && typedHi(e)) return true; if (hi.size < 2) return !hi.size || hi.has(fnOf(e.name.en)); const en = fnsOf(e.name.en); return [...hi].some((k) => en.has(k)); };
  // Unless we set the invite to keep every one as written (custom.ownHi, engine.js).
  if (Array.isArray(data.events) && data.custom?.ownHi !== true) data.events = data.events.map((e) => (e?.name?.hi && !ownHi(e) ? { ...e, name: { en: e.name.en } } : e));
  // An English function card gives the Hindi name under its own only when at least half the functions keep one: a
  // single रिसेप्शन under Reception, the others renamed in English and their Hindi dropped, read as a glitch (Parag,
  // 24 November 2026). Every function at first, which took the Hindi off 68 invites where most functions have it.
  const withHi = Array.isArray(data.events) ? data.events.filter((e) => e?.name?.hi).length : 0;
  const allHi = withHi > 0 && withHi * 2 >= data.events.length;
  const evs = (data.events || []).filter((e) => e.name && e.start);
  // "Haldi & Mehendi"; more than two are "the celebrations".
  const fnNames = (() => {
    const n = [...evs].sort((a, b) => new Date(a.start) - new Date(b.start)).map((e) => pick(e.name));
    if (n.length > 2 || !n.length) return T.fests;
    return n.length > 1 ? `${n[0]} ${T.andJoin} ${n[1]}` : n[0];
  })();
  const OCC = {
    en: {
      engagement: { blessing: "With the blessings of our elders, you are invited to the engagement of", ownVoice: "Together with our families, we invite you to our engagement", thanksLine: "for blessing our engagement", welcome: "Welcome to the engagement of" },
      function: { blessing: `With the blessings of our elders, you are invited to the ${fnNames} of`, ownVoice: `Together with our families, we invite you to our ${fnNames}`, thanksLine: `for blessing our ${fnNames}`, welcome: `Welcome to the ${fnNames} of` },
      "save-the-date": { blessing: "With the blessings of our elders, please save the date for the wedding of", ownVoice: "Please save the date for our wedding", welcome: "Save the date for the wedding of" },
    },
    hi: {
      engagement: { ownVoice: "अपने परिवारों के साथ, हम आपको अपनी सगाई में आमंत्रित करते हैं", close: "के सगाई समारोह में आप सपरिवार सादर आमंत्रित हैं।", thanksLine: "हमारी सगाई को आशीर्वाद देने के लिए", welcome: "शुभ सगाई" },
      function: { ownVoice: `अपने परिवारों के साथ, हम आपको अपने ${fnNames} समारोह में आमंत्रित करते हैं`, close: `के ${fnNames} समारोह में आप सपरिवार सादर आमंत्रित हैं।`, thanksLine: `हमारे ${fnNames} समारोह को आशीर्वाद देने के लिए`, welcome: fnNames },
      "save-the-date": { ownVoice: "कृपया हमारे विवाह की तिथि याद रखें", close: "के शुभ विवाह की तिथि कृपया याद रखें।", welcome: "शुभ विवाह की तिथि" },
    },
  };
  // A language beyond Hindi words the occasion from its pack (langs.js occ), as the invite does.
  if (lang === "hi" && PK) {
    const o = PK.occ[occ]?.(fnNames) || {};
    Object.assign(T, Object.fromEntries(["blessing", "ownVoice", "close", "thanksLine", "welcome", "follow"].filter((k) => o[k] !== undefined).map((k) => [k, o[k]])));
  } else Object.assign(T, OCC[lang][occ] || {});
  // The couple's own words for the invitation's first line and the welcome (data.words, 2 November
  // 2026), in this language only, as the invite shows them.
  const own = (k) => { const s = data.words?.[k]?.[lang]; return typeof s === "string" ? s.trim() : ""; };
  if (own("inviteLine")) T.blessing = T.ownVoice = own("inviteLine");
  if (own("welcome")) T.welcome = own("welcome");
  if (own("with")) T.with = own("with");
  // Before each family's parents: "Precious daughter of", "Beloved son of" (issue #41, 18 November 2026).
  if (own("son")) T.son = own("son");
  if (own("daughter")) T.daughter = own("daughter");
  const mainEv = occ === "engagement"
    ? evs.find((e) => /engag|sagai|ring|mangni|sakhar|nichay/i.test(e.id || "")) || evs.find((e) => /roka|tilak/i.test(e.id || ""))
    : occ === "function" ? [...evs].sort((a, b) => new Date(a.start) - new Date(b.start))[0] : null;
  const INVOCATION ={ "north-hindu": "॥ श्री गणेशाय नमः ॥", marwari: "॥ श्री गणेशाय नमः ॥", gujarati: "॥ श्री गणेशाय नमः ॥", marathi: "॥ श्री गणेशाय नमः ॥", tamil: "உ", telugu: "శ్రీరస్తు శుభమస్తు అవిఘ్నమస్తు", bengali: "শ্রী শ্রী প্রজাপতয়ে নমঃ", assamese: "শ্ৰী শ্ৰী প্ৰজাপতয়ে নমঃ", muslim:"بسم الله الرحمن الرحيم" };
  // A function's slot from its name, then its id, and the painting each function shows, never one
  // twice: the same rules as engine.js (SLOTS, fnArt), so a function's card matches the invite.
  const slotOf = (e) => {
    const n = nameOf(e), id = (e.id || "").toLowerCase();
    const byId = findIn(SLOTS, id) || (WEDDING.test(id) ? ["wedding"] : null);
    return findIn(SLOTS, n) || (WEDDING.test(n) ? ["wedding", 0] : null) || (byId ? [byId[0], 2] : ["wedding", 3]);
  };
  const SLOT = (e) => slotOf(e || {})[0];
  // The function whose time goes beside the wedding date: the one at the date and time the couple
  // gave, else the one that day named for the wedding, else the one that day nearest that time. With
  // nothing that day, the time the couple gave (engine.js mainEvent and secDate, 3 November 2026).
  const istDay = (iso) => { const t = new Date(iso).getTime(); return Number.isFinite(t) ? new Date(t + 19800000).toISOString().slice(0, 10) : ""; };
  // The time the couple gave under the date counts once they've changed it from the start's 7 pm
  // (engine.js gaveTime, 5 November 2026): then it's the time beside the date, not the function's.
  const gaveTime = () => { const t = new Date(data.wedding).getTime(); return Number.isFinite(t) && new Date(t + 19800000).toISOString().slice(11, 16) !== "19:00"; };
  const onWeddingDay = () => {
    const at = new Date(data.wedding).getTime(), day = istDay(data.wedding);
    const on = day ? evs.filter((e) => istDay(e.start) === day) : [];
    const named = (e) => SLOT(e) === "wedding" && slotOf(e)[1] === 0 && !/roka|engag|sagai|tilak|\bring\b/i.test(nameOf(e));
    return on.find((e) => new Date(e.start).getTime() === at) || on.find((e) => /^(wedding|nikah|vivah|shaadi|pheras|lagan|anand)/i.test(e.id || "") && (named(e) || slotOf(e)[1] >= 2)) || [...on].reverse().find(named)
      || [...on].sort((a, b) => Math.abs(new Date(a.start) - at) - Math.abs(new Date(b.start) - at))[0];
  };
  // A function at a venue of its own that is the main venue all the same (engine.js atMainVenue).
  const atMainVenue = (e) => {
    const v = data.venue;
    if (!v || !e) return false;
    const words = (s) => ` ${String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
    const lines = (b) => [b?.en, b?.hi].filter((s) => typeof s === "string" && s.trim()).map(words);
    const map = typeof v.map === "string" ? v.map.trim() : "";
    if (map && typeof e.map === "string" && e.map.trim() === map) return true;
    const address = lines(v.address);
    if (lines(e.address).some((a) => address.includes(a))) return true;
    const names = [v.name?.en, v.name?.hi].map((s) => words(String(s || "").split(",")[0])).filter((n) => n.trim().length >= 5);
    return [...lines(e.place), ...lines(e.address)].some((x) => names.some((n) => x.includes(n)));
  };
  // The invitation's place: the main venue's, or that of the function the date points at when it's at
  // a venue of its own, its place or else its address, with the town (engine.js invPlace, 11 November 2026).
  // The day's wedding itself first, when a function that day is named for it (engine.js WEDDING_FN).
  const WEDDING_FN = /\b(wedding|vivah|vivaah|shaadi|shadi|nikah|nikaah|anand karaj|pheras?|muhurtham?|lagna|kalyanam|biye|marriage)\b|विवाह|शादी|निकाह|फेरे|लग्न|বিয়ে|ਅਨੰਦ|పెళ్లి(?!కూ|కొ)|పెళ్ళి(?!కూ|కొ)|వివాహ|కళ్యాణ|కల్యాణ|ముహూర్త|લગ્ન|હસ્તમેળાપ|திருமண|கல்யாண|முகூர்த்த/i;
  const invPlace = (picked) => {
    // One invite's own place line on the invitation (custom.words.invPlace, engine.js invPlace).
    const ownPlace = (() => { const v = data.custom?.words?.invPlace; const s = v && typeof v === "object" ? v[lang] ?? (lang === "en" ? "" : v.en) : ""; return typeof s === "string" ? s.trim() : ""; })();
    if (ownPlace) return ownPlace;
    const city = String(pick(data.city) || "").trim();
    // One invite that always names its main venue (custom.mainVenue, engine.js invPlace).
    const town = city.split(/[,/]/)[0].trim().toLowerCase();
    // The venue with its town, unless its name already gives the town (engine.js invPlace).
    const venueTown = () => { const n = String(pick(data.venue.name)).trim(); return town && n.toLowerCase().includes(town) ? n : `${n}${city ? `, ${city}` : ""}`; };
    if (data.custom?.mainVenue === true) return pick(data.venue?.name) ? venueTown() : "";
    const m = (picked?.id && evs.find((e) => istDay(e.start) === istDay(data.wedding) && WEDDING_FN.test(`${e.name?.en || ""} ${e.name?.hi || ""}`))) || picked;
    if (m?.id && istDay(m.start) === istDay(data.wedding) && (pick(m.address) || m.map) && !atMainVenue(m)) {
      const own = String(pick(m.place) || pick(m.address) || "").trim();
      if (own) return town && !own.toLowerCase().includes(town) ? `${own}, ${city}` : own;
    }
    return pick(data.venue?.name) ? venueTown() : "";
  };
  // The functions shown with the wedding date (keyDate), open to everyone or to this family's guests,
  // and on another day than the wedding (engine.js keyDates, 11 November 2026).
  const side = `side:${data.groomFirst ? "groom" : "bride"}`;
  const keyDates = () => (occ === "save-the-date" || !data.wedding ? [] : evs.filter((e) => (e.keyDate === true || e.keyDate === side) && istDay(e.start) !== istDay(data.wedding) && (!e.for?.length || e.for.includes("all") || e.for.includes(side))).sort((a, b) => new Date(a.start) - new Date(b.start)));
  // The paintings of one ceremony (a pool, a dinner's feast, the Ganesh Sthapana, the baraat's ghodi,
  // the sehra, the bhaat's thaal) go only to their own function or where the couple put them, never to
  // a function with no painting of its own: a ghodi under a Tilak (20 November 2026).
  const ONLY_OWN = ["pool", "dinner", "ganesh", "baraat", "sehra", "bhaat", "cocktail", "bhajan", "varmala", "bidaai", "nikah", "qawwali", "baraat2"];
  const NEAR = { haldi: "mehendi", mehendi: "haldi", sangeet: "reception", reception: "sangeet", roka: "engagement", engagement: "roka", dinner: "reception", ganesh: "wedding", cocktail: "sangeet", nikah: "wedding", qawwali: "sangeet" };
  // A walk-through whose cards are drawn from its own film (theme.art.fnFromWalk: Pehla Nimantran) has
  // a still for many functions its painted set has no painting for: the walk's rooms (walk.json), each
  // with a board the walk writes the function on. A Tilak's PDF page had taken the set's motif, Mooshak
  // over a blank card (17 November 2026); now it takes the walk's Tilak, and a function with no still
  // of its own a plain one of its time of day, as the walk does (walk.js stillFor). The card shows the
  // still without its board: under it, where a function's still has its people, or above it on a plain
  // one, softened at the edges like the set's paintings.
  async function walkStills() {
    if (kind !== "fn" || !theme.art?.fnFromWalk || !WALK_ID) return null;
    try {
      const w = await (await fetch(`${ROOT}walks/${WALK_ID}/walk.json`)).json();
      const list = (w.scenes || []).find((s) => s.type === "room" && s.stills?.length)?.stills;
      if (!list?.length) return null;
      const at = new URL(`${ROOT}${w.art || `themes/${tid}/`}`, location.href);
      return list.map((s) => ({ ...s, url: new URL(s.src, at).href }));
    } catch { return null; }
  }
  const flat = (t) => String(t).normalize("NFD").replace(/़/g, "").toLowerCase();
  const hasWord = (said, w) => { const k = flat(w); return /^[a-z]/.test(k) ? new RegExp(`(^|[^a-z])${k.replace(/[^a-z ]/g, "")}`).test(said) : said.includes(k); };
  const namedBy = (ev, words) => { const said = flat([ev.id, ev.name?.en, ev.name?.hi].filter(Boolean).join(" ")); return (words || []).some((w) => hasWord(said, w)); };
  const stillFor = (stills, evs) => {
    const plain = stills.filter((x) => !x.match?.length);
    const timeOf = (ev) => (Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "numeric", hourCycle: "h23" }).format(new Date(ev.start))) < 16 ? "day" : "night");
    // Plain stills in turn, by date, for the functions without one of their own.
    const turn = new Map(), seen = { day: 0, night: 0 };
    for (const ev of [...evs].sort((a, b) => new Date(a.start) - new Date(b.start))) if (!stills.some((x) => x.match?.length && namedBy(ev, x.match))) turn.set(ev, seen[timeOf(ev)]++);
    return (ev) => {
      const own = stills.find((x) => x.match?.length && namedBy(ev, x.match));
      const pool = plain.filter((x) => (x.time || "day") === timeOf(ev));
      const list = pool.length ? pool : plain.length ? plain : stills;
      const st = own || list[(turn.get(ev) || 0) % list.length];
      const [, top, , bottom] = Array.isArray(st.sign) ? st.sign : [0, 0.5, 1, 0.5];
      // Under the board where the people are, or above it on a plain still: whichever band is clear of it.
      const under = own ? true : top < 1 - bottom;
      return { still: st.url, from: under ? Math.min(0.8, bottom + 0.012) : 0, to: under ? 1 : Math.max(0.2, top - 0.012) };
    };
  };
  // The band of the still, its edges softened into an oval like the set's paintings, drawn into a
  // picture of its own: a CSS mask prints with hairlines round its box in the PDF (the emblem's, pdf.mjs).
  async function bakeStill(s) {
    try {
      const im = await new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = no; i.src = s.still; });
      const w = im.naturalWidth, y0 = Math.round(im.naturalHeight * s.from), h = Math.max(1, Math.round(im.naturalHeight * s.to) - y0);
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const g = c.getContext("2d");
      g.drawImage(im, 0, y0, w, h, 0, 0, w, h);
      g.globalCompositeOperation = "destination-in";
      g.translate(w / 2, h / 2);
      g.scale(w / 2, h / 2);
      const fade = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      fade.addColorStop(0.58, "rgba(0,0,0,1)");
      fade.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = fade;
      g.fillRect(-1, -1, 2, 2);
      return c.toDataURL("image/webp", 0.92);
    } catch { return null; }
  }
  const stills = await walkStills();
  const fnArt = (evs) => {
    // An Islamic wedding never shows the pheras' fire (Gautam, 30 November 2026, the nikah site): where the theme paints
    // the nikah, a function that would take the wedding's painting (a Shaadi, a Rukhsati, one we can't name) takes it.
    const fn = { ...theme.art?.fn, ...(islamic && theme.art?.fn?.nikah ? { wedding: theme.art.fn.nikah } : {}), ...(theme.art?.motif ? { motif: theme.art.motif } : {}) };
    // A painting with a Hindu rite's things in it (a kalash, a coconut, a row of diyas: theme.json art.notForNikah) is
    // never an Islamic wedding's: its mayun, mangni or dholki takes the nearest painting, else the motif.
    if (islamic) for (const k of theme.art?.notForNikah || []) delete fn[k];
    const asks = evs.filter((e) => nameOf(e).trim() && e.start).map((e) => {
      const [slot, sure] = slotOf(e);
      const own = findIn([...OWN, ...ART_ONLY], nameOf(e)) || findIn([...OWN, ...ART_ONLY], (e.id || "").toLowerCase());
      if (own && fn[own[0]]) return { e, slot, key: own[0], sure: own[1] };
      // A theme's picture for any function (art.fn.generic, engine.js fnArt).
      return { e, slot, key: sure >= 3 && fn.generic ? "generic" : slot, sure };
    }).sort((a, b) => a.sure - b.sure || (b.e.id === b.key) - (a.e.id === a.key) || new Date(a.e.start) - new Date(b.e.start));
    const out = new Map(), used = new Set();
    const give = (a, k) => { out.set(a.e, fn[k]); used.add(k); };
    // A painting from another design for one function, set by us (data.custom.fnArt, engine.js fnArt).
    for (const a of asks) { const m = String(data.custom?.fnArt?.[a.e.id] || "").match(/^([a-z0-9-]{2,40})\/([a-z0-9]{2,20})$/); if (m) out.set(a.e, `../${m[1]}/fn-${m[2]}.webp`); }
    for (const a of asks) if (!out.has(a.e) && typeof a.e.art === "string" && Object.hasOwn(fn, a.e.art)) give(a, a.e.art);
    // With a walk's stills, a function takes its slot's painting only when its name or id says it's
    // that slot's (a Tilak isn't the wedding), and every other one takes a still of the walk.
    for (const a of asks) if (!out.has(a.e) && fn[a.key] && !used.has(a.key) && !(stills && a.sure >= 3)) give(a, a.key);
    if (stills) {
      const still = stillFor(stills, asks.filter((a) => !out.has(a.e)).map((a) => a.e));
      for (const a of asks) if (!out.has(a.e)) out.set(a.e, still(a.e));
      return out;
    }
    for (const a of asks) {
      if (out.has(a.e)) continue;
      const k = [`${a.key}2`, NEAR[a.key], "generic", "motif", ...Object.keys(fn).filter((x) => !ONLY_OWN.includes(x))].find((x) => fn[x] && !used.has(x));
      if (k) give(a, k);
    }
    return out;
  };

  // Inks, measured against the ground the words actually sit on.
  const ground = kind === "invite" && theme.art.frame ? await zoneColour(hd("frame"), theme.art.frameZone) : P.paper;
  const set = (k, v) => card.style.setProperty(k, v);
  set("--paper", P.paper);
  if (theme.art.paper) set("--paper-tex", `url(${hd("paper")})`);
  // The veil one invite lays over its paper (data.custom.paperVeil, engine.js), on this card alone.
  const veil = String(data?.custom?.paperVeil || "");
  if (/^#[0-9a-f]{8}$/i.test(veil)) card.style.backgroundImage = `linear-gradient(${veil}, ${veil}), var(--paper-tex)`;
  set("--ink", I.shade(P.ink, ground, 9));
  // On a dark ground the soft ink keeps closer to the ink, as engine.js does (Nayanaa's Paithani, 20 November 2026).
  set("--soft", I.shade(I.hex(I.mix(I.rgb(P.ink), I.rgb(ground), I.luminance(ground) < 0.35 ? 0.14 : 0.3)), ground, 4.8));
  // One invite of ours (custom.boldText, Nayanaa, 20 November 2026): every line in the ink and a step heavier
  // (cards.css .bold-text), as its website draws them.
  if (data?.custom?.boldText === true) { set("--soft", "var(--ink)"); card.classList.add("bold-text"); }
  // One invite of ours, its lettering as large as each card holds (custom.bigText, the Wadhwas' Sahej Path, 22 December 2026).
  const BIG = data?.custom?.bigText === true;
  if (BIG) card.classList.add("big-text");
  set("--gold", P.gold);
  set("--gold-text", I.shade(P.gold, ground, 4.6));
  set("--foil", I.foil(P.gold, ground));
  const emo = EMOJI ? `, "Noto Color Emoji"` : "";
  // Devanagari in a Latin face falls back to the design's Hindi face, never to the machine's: the
  // export server has none, and printed each letter as a box (engine.css does the same).
  // A second language beyond Hindi takes its script's face for every line in it (l2Face), and behind
  // the Latin faces too, for a name typed in that script.
  const l2Back = l2Face ? `, "${l2Face}"${L2 === "ur" ? ', "Noto Nastaliq Urdu"' : ""}` : "";
  // Behind every face, one for each other script the invite uses (usedFaces), and behind a second
  // language's face that isn't Devanagari the design's Hindi face, for any Devanagari left in it.
  const otherFaces = usedFaces.map((f) => `, "${f}"`).join("");
  const devaAfter = l2Face && L2 !== "mr" ? `, "${devaFace}"` : "";
  const devaBack = `${l2Back}, "${devaFace}"${otherFaces}`;
  set("--script", `${capS ? `"${capS}", ` : ""}"${F.script || "Pinyon Script"}"${devaBack}${emo}, cursive`);
  if (NAMES_FACE) set("--names", `"${NAMES_FACE}"${devaBack}, Georgia${emo}, serif`);
  // One invite's lists page (its families) in the website's look (custom.invRule, Spandan & Disha, 18 December 2026): the
  // design's ornament under the heading in place of the plain rule, small gold capitals, upright names (cards.css .site-lines).
  if (data.custom?.invRule === true) { card.classList.add("site-lines"); if (theme.art?.divider) set("--rule-art", `url("${hd("divider")}")`); }
  set("--serif", `"${F.serif || "Cormorant Garamond"}"${devaBack}, Georgia${emo}, serif`);
  set("--caps", F.caps ? `"${F.caps}", var(--serif)` : "var(--serif)");
  set("--deva", l2Face ? `${l2Back.slice(2)}${devaAfter}${otherFaces}${emo}, serif` : `"${devaFace}"${otherFaces}${emo}, serif`);
  set("--deva-display", l2Face ? `${l2Back.slice(2)}${devaAfter}${otherFaces}, serif` : `"${F.devaDisplay || devaFace}"${otherFaces}, serif`);
  set("--arch", `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" preserveAspectRatio="none"><path d="M0 400V120C0 70 40 45 80 40 105 36 120 22 132 10 140 2 145 0 150 0s10 2 18 10c12 12 27 26 52 30 40 5 80 30 80 80v280Z"/></svg>')}")`);

  // The two of them in the order the couple chose: the bride first, or the groom (data.groomFirst).
  // A title stays with its name ("Dr. Nayanaa"), never on a line of its own: the function cards' sign-off broke as
  // "Pratikraj Salian & Dr." / "Nayanaa Varsaale" (Nayanaa, 20 November 2026). A no-break space after it (engine.js too).
  const keepTitle = (s) => (typeof s === "string" && !s.includes("<") ? s.replace(/(^|\s)(Dr|Mr|Mrs|Ms|Smt|Shri|Sri|Late|Prof|Er|Adv|Capt|Col|Maj|Lt)(\.?)\s+(?=\S)/gi, "$1$2$3 ") : s);
  const two = (hers, his) => (data.groomFirst ? [his, hers] : [hers, his]).map(keepTitle);
  const [her, him] = two(lang === "hi" ? data.her.hi || data.her.en : data.her.en, lang === "hi" ? data.him.hi || data.him.en : data.him.en);
  // The formal invitation card names them in full when the couple gave their full names, as the
  // editor promises ("as on the formal card"). The other cards keep the names they go by.
  const formal = (p) => keepTitle(lang === "hi" ? p.full?.hi || p.hi || p.full?.en || p.en : p.full?.en || p.en);
  const names = (inline) => `<div class="names${inline ? " inline" : ""}"><p class="nm" ${LA}>${esc(her)}</p><p class="amp" ${LA}>${esc(T.amp)}</p><p class="nm" ${LA}>${esc(him)}</p></div>`;
  // A family's own divider (data.custom.divider "crescent", engine.js CRESCENT), or none (custom.hide "ornaments").
  const rule = () => (data.custom?.divider === "crescent" ? `<svg class="rule orn" viewBox="0 0 150 14"><g fill="currentColor"><path d="M10 6.75h49v.5H10zM91 6.75h49v.5H91z" opacity=".75"/><path d="M64.5 4.4c.25 1.9.7 2.35 2.6 2.6-1.9.25-2.35.7-2.6 2.6-.25-1.9-.7-2.35-2.6-2.6 1.9-.25 2.35-.7 2.6-2.6Z"/><path d="M85.5 4.4c.25 1.9.7 2.35 2.6 2.6-1.9.25-2.35.7-2.6 2.6-.25-1.9-.7-2.35-2.6-2.6 1.9-.25 2.35-.7 2.6-2.6Z"/><path d="M74.57 2.42A4.6 4.6 0 1 0 79.16 8.97A4.0 4.0 0 0 1 74.57 2.42Z"/></g></svg>` : Array.isArray(data.custom?.hide) && data.custom.hide.includes("ornaments") ? "" : theme.art.divider ? `<img class="rule" src="${hd("divider")}" alt="">` : `<svg class="rule orn" viewBox="0 0 150 14"><g fill="none" stroke="currentColor" stroke-width=".8"><path d="M6 7h50M94 7h50"/><path d="M75 1.6 80.4 7 75 12.4 69.6 7Z"/></g></svg>`);
  // The script face's own ampersand reads as a numeral at small sizes, so the signature uses the serif italic one.
  const sign = () => `${esc(her)} <span class="sign-amp" ${LA}>${lang === "hi" ? esc(T.amp) : "&amp;"}</span> ${esc(him)}`;
  // No names at the foot of the function and day cards for one invite (custom.hide "fnNames", set by us: Prerna &
  // Abhishek and the Guptas asked, 11 December 2026). The thank-you card keeps its signature.
  const fnSign = (inner) => (Array.isArray(data.custom?.hide) && data.custom.hide.includes("fnNames") ? "" : `<p class="sign" ${LA}>${inner}</p>`);
  // A function only one family invites ("Who's invited" is that side alone) is theirs, so its card
  // signs with their child's name alone (Aashi, 9 November 2026: "I don't want my fiancé's name on
  // the haldi mehendi invite").
  const ownSide = (ev) => {
    const f = Array.isArray(ev?.for) ? ev.for : [];
    if (f.length !== 1 || (f[0] !== "side:bride" && f[0] !== "side:groom")) return null;
    const p = f[0] === "side:bride" ? data.her : data.him;
    return (lang === "hi" ? p?.hi || p?.en : p?.en) || null;
  };
  const corners = () => (theme.art.corner ? ["tl", "tr", "bl", "br"].map((c) => `<img class="corner ${c}" src="${hd("corner")}" alt="">`).join("") : "");
  const wedding = data.wedding;
  const longDate =(iso) => fmt(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  let html = "", zone = { left: 0.1, top: 0.08, right: 0.9, bottom: 0.92 };
  if (kind === "save") {
    // On a screen this card is the video's last, a letter's ending: their names without the date,
    // which the invitation and every function have given by then (Dipanwita, 3 November 2026), unless
    // the video asks for it (?date=1: a pre-wedding design's, or one with no invitation or function
    // card, Gautam, 11 November 2026).
    zone = { left: 0.12, top: 0.1, right: 0.88, bottom: 0.9 };
    html = corners() + `<div class="zone"><div class="stack">
      ${/* On dark paper the reversed logo (data.logoDark), as engine.js logoMark: Satya & Kashish's dark-ink monogram all but vanished on
          Sheesh Mahal's closing card (13 December 2026). The paper is the invite's own (P), so a light palette set over a dark theme keeps the dark logo. */ ""}
      ${data.logo?.picked && data.logoSrc ? `<img class="motif logo${["storymap", "custom", "upload", "arch"].includes(data.logo.family) ? " whole" : ""}" src="${esc(I.luminance(P.paper) < 0.3 && data.logoDark ? data.logoDark : data.logoSrc)}" alt="">` : theme.art.motif ? `<img class="motif" src="${hd("motif")}" alt="">` : ""}
      <p class="kicker" ${LA}>${esc(T.save)}</p>
      ${/* One couple's closing card without their names under their logo (custom.hide "closeNames", engine.js closeNames). */ Array.isArray(data.custom?.hide) && data.custom.hide.includes("closeNames") ? "" : names(false)}
      ${rule()}
      ${wedding && (!PHONE || q.get("date") === "1") ? `<p class="date" ${LA}>${esc(longDate(wedding))}</p>` : ""}
      <p class="city" ${LA}>${esc(pick(data.city))}</p>
      <div class="gap"></div>
      <p class="note" ${LA}>${esc(T.follow)}</p>
    </div></div>`;
  } else if (kind === "fn" && /^day:\d{4}-\d{2}-\d{2}:[\w,-]+$/.test(q.get("event") || "")) {
    // One day's functions on one card (custom.videoDays, Rajeshwari & Krishna's video, 28 November 2026: exports.ts
    // sends event=day:<date>:<ids>): the weekday and the date, then each function's time, name and place, each its
    // own layer so the video brings them in one after another.
    const ids = (q.get("event") || "").split(":")[2].split(",");
    const evs = ids.map((id) => (data.events || []).find((e) => e.id === id)).filter(Boolean);
    const first = evs[0] || data.events?.[0];
    set("--mood", I.shade(theme.moods?.[data.custom?.moodAs?.[first?.id] || SLOT(first)]?.accent || P.gold, P.paper, 4.6));
    const when = (ev) => (until(ev) ? T.range(clock(ev.start), clock(ev.end)) : ev.onwards === true && T.from ? T.from(clock(ev.start)) : clock(ev.start));
    zone = { left: 0.1, top: 0.08, right: 0.9, bottom: 0.92 };
    html = corners() + `<div class="zone"><div class="stack day-card">
      <p class="caps" ${LA}>${esc(fmt(first.start, { weekday: "long" }))}</p>
      <p class="event" ${LA}>${esc(fmt(first.start, { day: "numeric", month: "long" }))}</p>
      ${evs.map((ev) => `<div class="day-ev">${ev.noTime === true ? "" : `<p class="when" ${LA}>${esc(when(ev))}</p>`}<p class="day-nm" ${LA}>${esc(pick(ev.name))}</p>${placeOf(ev) ? `<p class="place" ${LA}>${esc(placeOf(ev))}</p>` : ""}</div>`).join("")}
      ${fnSign(sign())}
    </div></div>`;
  } else if (kind === "fn") {
    // One invite of ours (custom.boldEvents, Sonali, 18 November 2026): its function cards take the heavier
    // date, place and address the PDF and video draw (.card.phone), on the card downloads too.
    if (data.custom?.boldEvents === true) card.classList.add("phone");
    const ev = (data.events || []).find((e) => e.id === q.get("event")) || data.events?.[0];
    // One invite's function in another slot's colour (custom.moodAs, engine.js, 30 November 2026).
    const slot = SLOT(ev), mood = theme.moods?.[data.custom?.moodAs?.[ev?.id] || slot];
    set("--mood", I.shade(mood?.accent || P.gold, P.paper, 4.6));
    const file = fnArt(data.events || []).get(ev);
    const art = typeof file === "string" ? `${hdBase}${file}` : file?.still ? await bakeStill(file) : null;
    // A function at the main venue, its place left empty or named for the venue, gives the venue's
    // address too ("write the proper address", Dipanwita, 3 November 2026). One at a venue of its
    // own gives its own.
    const key = (s) => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const place = key(pick(ev.place)), hall = key(pick(data.venue?.name));
    const atVenue = !noPlace(ev) && !pick(ev.address) && hall && (!place || place.startsWith(hall) || (place.length > 3 && hall.startsWith(place)));
    // At the main venue when others are elsewhere, at least its town (engine.js townLine, 4 November 2026).
    const away = (e) => Boolean(pick(e.address) || e.map);
    const town = !noPlace(ev) && !away(ev) && (data.events || []).some(away) ? pick(data.city) : "";
    // The couple can leave the venue's address to the Location page alone (data.fnAddress, 4 December 2026).
    const addr = pick(ev.address) || (atVenue && data.fnAddress !== false ? pick(data.venue?.address) : "") || town;
    zone = { left: 0.1, top: 0.08, right: 0.9, bottom: 0.92 };
    html = corners() + `<div class="zone"><div class="stack">
      ${art ? `<img class="fn-art" src="${art}"${file?.still ? ' style="width:calc(76cqw * var(--k))"' : ""} alt="">` : ""}
      <p class="caps" ${LA}>${esc(fmt(ev.start, { weekday: "long", day: "numeric", month: "long" }))}</p>
      <p class="event" ${LA}>${esc(pick(ev.name))}</p>
      ${lang === "en" && allHi && ev.name.hi ? `<p class="event-hi" ${L2A}>${esc(ev.name.hi)}</p>` : ""}
      ${ev.noTime === true ? "" : `<p class="when" ${LA}>${until(ev) ? esc(T.range(clock(ev.start), clock(ev.end))) : ev.onwards === true && T.from ? esc(T.from(clock(ev.start))) : esc(clock(ev.start))}</p>`}
      ${placeOf(ev) ? `<p class="place" ${LA}>${esc(placeOf(ev))}</p>` : ""}
      ${pick(data.venue?.name) && !pick(ev.place) && !pick(ev.address) ? `<p class="caps venue-line" ${LA}>${esc(pick(data.venue.name))}</p>` : ""}
      ${addr ? `<p class="addr" ${LA}>${esc(addr)}</p>` : ""}
      ${pick(data.custom?.fnNotes?.[ev.id]) ? `<p class="addr" ${LA}>${String(pick(data.custom.fnNotes[ev.id])).split("\n").map((l) => esc(l.trim())).filter(Boolean).join("<br>")}</p>` : ""}
      ${pick(ev.dress) && data.fnDressOff !== true ? `<div class="dress" ${LA}>${ev.palette?.length ? `<span class="sw">${ev.palette.slice(0, 3).map((c) => `<i style="background:${esc(c)}"></i>`).join("")}</span>` : ""}<span>${esc(T.wear)}: ${String(pick(ev.dress)).split("\n").map((l) => esc(l.trim())).filter(Boolean).join("<br>")}</span></div>` : ""}
      ${fnSign(ownSide(ev) ? esc(ownSide(ev)) : sign())}
    </div></div>`;
  } else if (kind === "invite") {
    zone = theme.art.frameZone ? { ...theme.art.frameZone } : { left: 0.14, top: 0.12, right: 0.86, bottom: 0.88 };
    const tall = SCREEN && theme.art.frame ? await screenFrame(hd("frame"), zone) : null;
    if (tall) zone = tall.zone;
    // A little air inside the painted border.
    const padX = (zone.right - zone.left) * 0.04, padY = (zone.bottom - zone.top) * 0.03;
    zone = { left: zone.left + padX, right: zone.right - padX, top: zone.top + padY, bottom: zone.bottom - padY };
    // The couple's chosen line, else the design's own (Ayodhya's जय सियाराम), else their tradition's.
    // A Gujarati invite's Ganesha line is in Gujarati letters, on its English card too, as Kankotri
    // Film's walk, its video and the invite page give it (engine.js ourInvocation, 17 November 2026).
    // Never a Hindu line on an Islamic wedding or a nikah design, never the Bismillah where the family picked a Hindu deity.
    const ours = INVOCATION[data.community];
    const inv = (() => {
      if (data.invocation === false) return null;
      const own = (lang === "hi" && data.invocationHi) || data.invocation;
      if (own) return own;
      if (islamic) return theme.invocation && !HINDU_LINE.test(theme.invocation) ? theme.invocation : INVOCATION.muslim;
      const line = theme.invocation || (L2 === "gu" && ours === "॥ श्री गणेशाय नमः ॥" ? "॥ શ્રી ગણેશાય નમઃ ॥" : ours);
      if (!line || (nikahDesign && (HINDU_LINE.test(line) || ARABIC.test(line))) || (hinduPicked && ARABIC.test(line))) return null;
      return line;
    })();
    // A line in Devanagari on a card whose second language has another script takes the design's
    // Hindi face whole, its ॥ too, rather than the second language's face with Devanagari behind it.
    const devaLine = Boolean(inv) && /[ऀ-ॿ]/.test(inv) && !/[^\sऀ-ॿ।॥.,]/.test(inv) && Boolean(l2Face) && L2 !== "mr";
    // Parents of only spaces or line breaks are none, as in engine.js (Dhanashree, 23 November 2026).
    const hasPar = (par) => !!String(pick(par)).trim();
    const hasParents = hasPar(data.parents?.her) || hasPar(data.parents?.him);
    // A line after the names that we set for one family (data.custom.words.inviteAfter), as engine.js shows it.
    const after = (() => { const v = data.custom?.words?.inviteAfter; const s = v && typeof v === "object" ? v[lang] ?? (lang === "en" ? "" : v.en) : ""; return typeof s === "string" ? s.trim() : ""; })();
    // And the line before the invitation's first words (custom.words.inviteFrom), as engine.js shows it:
    // Aimen's card read "request the pleasure of your company…" without her parents' names (12 November 2026).
    const from = (() => { const v = data.custom?.words?.inviteFrom; const s = v && typeof v === "object" ? v[lang] ?? (lang === "en" ? "" : v.en) : ""; return typeof s === "string" ? s.trim() : ""; })();
    const main = mainEv || (occ === "save-the-date" ? null : onWeddingDay() || (wedding ? { start: wedding } : null));
    const url = SAATH.url || `${q.get("base") || "https://saath.studio/i/"}${slug}`;
    // The date goes without its time for an invite we left it out of (custom.hide "dateWhen", engine.js
    // secDate): one time for a day of several functions read as the pheras' (Surabhi, 16 November 2026).
    // A design's blessing painting heads the card, as on a printed one: whole, above every word.
    const blessing = data.blessing === false || islamic || !theme.art.blessing ? null : hd("blessing");
    // Each name with its parents under it, or, for one invite of ours (custom.parentsAround, Sonali,
    // 18 November 2026), each family's line as one sentence, the first name's above it, as engine.js draws it.
    const person = (p, par, word, first) => {
      const name = `<p class="nm" ${LA}>${esc(formal(p))}</p>`;
      if (!hasPar(par)) return name;
      if (data.custom?.parentsAround !== true) return `${name}<p class="of" ${LA}>${esc(word)}</p><p class="parents" ${LA}>${parentBlock(par)}</p>`;
      const of = `<p class="of-line" ${LA}>${esc(word)} <span>${parentLines(par)}</span></p>`;
      return first ? `${of}${name}` : `${name}${of}`;
    };
    html = `<img class="art" src="${tall?.src || hd("frame")}" alt=""><div class="zone"><div class="stack">
      ${blessing ? `<img class="blessing" src="${blessing}" alt="">` : takesDeity && typeof data.emblem === "string" && /^[a-z-]{2,24}$/.test(data.emblem) ? `<i class="emblem" aria-hidden="true" style="--emblem:url('${ROOT}emblems/${data.emblem}.png')"></i>` : ""}
      ${/* Their monogram over the invitation, as their website shows it (custom.invLogo, one invite's, set by us: Spandan & Disha,
          16 December 2026, "Missing the design" where the website has their SD monogram). As the website's logoMark: any logo it draws, picked or the
          design's own seal. */ data.custom?.invLogo === true && data.logoSrc ? `<img class="motif logo inv-logo${["storymap", "custom", "upload", "arch"].includes(data.logo.family) ? " whole" : ""}" src="${esc(I.luminance(P.paper) < 0.3 && data.logoDark ? data.logoDark : data.logoSrc)}" alt="">` : ""}
      ${inv ? `<p class="om${/[a-z]/i.test(inv) && !/[ऀ-ॿ]/.test(inv) ? " latin" : String(inv).trim() === "﷽" ? " sign" : ""}" dir="auto"${devaLine ? ` style="font-family:&quot;${esc(devaFace)}&quot;, serif"` : ""}${/[؀-ۿﭐ-﷿]/.test(inv) ? ' lang="ar"' : /[਀-੿]/.test(inv) ? ' lang="pa"' : /[ঀ-৿]/.test(inv) ? (L2 === "as" || data.community === "assamese" ? ' lang="as"' : ' lang="bn"') : /[ఀ-౿]/.test(inv) ? ' lang="te"' : /[઀-૿]/.test(inv) ? ' lang="gu"' : /[஀-௿]/.test(inv) ? ' lang="ta"' : ""}>${String(inv).split("\n").map((l) => l.trim()).filter(Boolean).map((l) => `<span>${esc(l)}</span>`).join("")}</p>` : ""}
      ${/* The design's ornament under that line, as the website's invitation has it (custom.invRule): Spandan & Disha's red
          flourish under their Bengali line (18 December 2026). */ inv && data.custom?.invRule === true ? rule() : ""}
      ${from ? `<p class="from" ${LA}>${from.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => `<span>${esc(nb(l))}</span>`).join("")}</p>` : ""}
      <p class="lede" ${LA}>${esc(hasParents ? T.blessing : T.ownVoice)}</p>
      ${two(person(data.her, data.parents?.her, T.daughter, !data.groomFirst), person(data.him, data.parents?.him, T.son, Boolean(data.groomFirst))).join(`
      <p class="with" ${LA}>${esc(T.with)}</p>
      `)}
      ${hasParents && T.close ? `<p class="close" ${L2A}>${esc(T.close)}</p>` : ""}
      ${after ? `<p class="after" ${LA}>${after.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => `<span>${esc(nb(l))}</span>`).join("")}</p>` : ""}
      ${Array.isArray(data.custom?.hide) && data.custom.hide.includes("invWhen") ? "" : `
      ${/* The date a video scratches on the invitation itself (?scratch=1, custom.scratchInInvite) reads as the date
          alone, bold, with no weekday or time under the foil (Krishna, 27 November 2026: "just show the date in bold").
          A main function given by its date alone (noTime) gives no time here either, as engine.js whenOf: the invitation
          had read "at 9:00 pm" for Gaurav & Nikita's "रात्रि शुभ वेला में" (Gautam's yes, 17 December 2026). */ ""}
      ${wedding ? `<p class="date${q.get("scratch") === "1" ? " has-foil" : ""}" ${LA}>${esc(q.get("scratch") === "1" ? fmt(wedding, { day: "numeric", month: "long", year: "numeric" }) : longDate(wedding))}${main && main.noTime !== true && q.get("scratch") !== "1" && !data.custom?.hide?.includes?.("dateWhen") ? `, ${esc(main.onwards === true && T.from ? T.from(clock(main !== mainEv && gaveTime() ? wedding : main.start)) : T.at(clock(main !== mainEv && gaveTime() ? wedding : main.start)))}` : ""}${q.get("scratch") === "1" ? '<span class="v-foil" aria-hidden="true"><canvas></canvas></span>' : ""}</p>` : ""}
      ${invPlace(main) ? `<p class="venue" ${LA}>${esc(invPlace(main))}</p>` : ""}
      ${keyDates().map((e) => `<p class="key" ${LA}><span class="key-n">${esc(String(pick(e.name)).trim())}</span> · ${esc(longDate(e.start))}</p>`).join("")}`}
      <div class="qr-row">${qrSvg(url, getComputedStyle(card).getPropertyValue("--ink").trim())}<p class="qr-text" ${LA}>${esc(T.qr)}</p></div>
    </div></div>`;
  } else if (kind === "thanks") {
    zone = { left: 0.12, top: 0.09, right: 0.88, bottom: 0.91 };
    const ph = data.photos?.[0]?.src;
    html = corners() + `<div class="zone"><div class="stack">
      ${ph ? `<img class="photo" src="${esc(media(ph))}" alt="">` : theme.art.motif ? `<img class="motif" src="${hd("motif")}" alt="">` : ""}
      <p class="nm" ${LA}>${esc(T.thanks)}</p>
      <p class="kicker" ${LA}>${esc(T.thanksLine)}</p>
      ${rule()}
      <p class="sign" ${LA}>${sign()}</p>
      ${wedding ? `<p class="caps" ${LA}>${esc(fmt(wedding, { day: "numeric", month: "long", year: "numeric" }))}</p>` : ""}
    </div></div>`;
  } else if (kind === "story") {
    zone = { left: 0.1, top: 0.6, right: 0.9, bottom: 0.95 };
    // The painting is cropped round the couple, wherever they stand in it.
    const cy = cardHero ? cardHero.focus[1] : theme.art.heroCouple ? (theme.art.heroCouple.top + theme.art.heroCouple.bottom) / 2 : 0;
    html = `<img class="hero-top" src="${heroSrc}" style="object-position:50% ${(cy * 100).toFixed(0)}%" alt=""><div class="hero-fade"></div><div class="zone"><div class="stack">
      <p class="kicker" ${LA}>${esc(T.save)}</p>
      ${names(true)}
      ${rule()}
      ${wedding ? `<p class="date" ${LA}>${esc(longDate(wedding))}</p>` : ""}
      <p class="city" ${LA}>${esc(pick(data.city))}</p>
      <div class="gap"></div>
      <p class="note" ${LA}>${esc(T.follow)}</p>
    </div></div>`;
  } else if (kind === "og") {
    zone = { left: 0.04, top: 0.1, right: 0.56, bottom: 0.9 };
    const c = theme.art.heroCouple;
    const pos = cardHero ? `${(cardHero.focus[0] * 100).toFixed(1)}% ${(cardHero.focus[1] * 100).toFixed(1)}%`
      : c ? `${(((c.left + c.right) / 2) * 100).toFixed(1)}% ${(((c.top + c.bottom) / 2) * 100).toFixed(1)}%` : "50% 70%";
    html = `<img class="og-art" src="${heroSrc}" style="object-position:${pos}" alt=""><div class="og-fade"></div><div class="zone"><div class="stack">
      <p class="kicker" ${LA}>${esc(T.welcome)}</p>
      ${names(true)}
      ${rule()}
      ${wedding ? `<p class="date" ${LA}>${esc(longDate(wedding))}</p>` : ""}
      <p class="city" ${LA}>${esc(pick(data.city))}</p>
    </div></div>`;
  }
  card.innerHTML = html;
  const z = card.querySelector(".zone");
  if (z) Object.assign(z.style, { left: `${zone.left * 100}%`, top: `${zone.top * 100}%`, width: `${(zone.right - zone.left) * 100}%`, height: `${(zone.bottom - zone.top) * 100}%` });

  const wait = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
  await Promise.all([...card.querySelectorAll("img")].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; }))));
  await wait(Promise.all(sheets), 6000);
  // Ask for each face the card's words use, with those words, so every subset (Devanagari too) is in.
  const faces = new Map();
  for (const el of card.querySelectorAll("*")) {
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    if (!text) continue;
    const cs = getComputedStyle(el);
    const face = `${cs.fontStyle} ${cs.fontWeight} 32px ${cs.fontFamily}`;
    faces.set(face, (faces.get(face) || "") + text);
  }
  await wait(Promise.all([...faces].map(([face, text]) => document.fonts.load(face, text).catch(() => {}))), 6000);
  // And the emoji, which may only be set later (the video's closing line is added once the card is ready).
  if (EMOJI) await wait(document.fonts.load('32px "Noto Color Emoji"', (JSON.stringify(data).match(/\p{Emoji_Presentation}/gu) || []).join("")).catch(() => {}), 6000);
  await document.fonts.ready;
  // The ornament a lists page draws as a background (custom.invRule, .site-lines): loaded before the card says it's
  // ready, as the exporter waits for pictures, not backgrounds (Spandan & Disha's families page came out without it).
  if (data.custom?.invRule === true && theme.art?.divider) await wait(new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = hd("divider"); }), 6000);
  await new Promise((r) => setTimeout(r, 120));
  fit();
  scratchFoil();
  document.body.dataset.ready = "1";

  // The invitation's date under a gold foil to scratch (?scratch=1), for a video that reveals the date on
  // the invitation itself rather than on a scratch card of its own after it (workers/export filmInviteScratch,
  // custom.scratchInInvite: Rajeshwari & Krishna, 26 November 2026). The foil is painted once the card has
  // fitted, a pointer drawn over it wears it away, and past half gone, or on a tap, it fades off.
  function scratchFoil() {
    const box = card.querySelector(".date.has-foil .v-foil");
    const cv = box?.querySelector("canvas");
    if (!cv) return;
    const r = box.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
    const c = cv.getContext("2d"), W = cv.width, H = cv.height;
    const g = c.createLinearGradient(0, 0, W, H);
    [["#a87a2f", 0], ["#e9c77a", 0.22], ["#c4964a", 0.42], ["#f6e0a6", 0.62], ["#b98a3d", 0.82], ["#e2bd70", 1]].forEach(([col, at]) => g.addColorStop(at, col));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // A fine glitter, the same on every render (a seeded walk, not Math.random).
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < (W * H) / 260; i++) { c.fillStyle = `rgba(255,248,225,${0.12 + rnd() * 0.3})`; c.fillRect(rnd() * W, rnd() * H, dpr * (0.6 + rnd()), dpr * (0.6 + rnd())); }
    // A four-pointed star in the middle, as on the website's foil.
    const cx = W / 2, cy = H / 2, R = H * 0.26, k = 0.18;
    c.fillStyle = "rgba(255,250,232,0.92)";
    c.beginPath(); c.moveTo(cx, cy - R);
    c.quadraticCurveTo(cx + R * k, cy - R * k, cx + R, cy); c.quadraticCurveTo(cx + R * k, cy + R * k, cx, cy + R);
    c.quadraticCurveTo(cx - R * k, cy + R * k, cx - R, cy); c.quadraticCurveTo(cx - R * k, cy - R * k, cx, cy - R);
    c.fill();
    let down = false, moves = 0, last = null;
    const at = (e) => { const b = cv.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * W, y: ((e.clientY - b.top) / b.height) * H }; };
    const done = () => box.classList.add("done");
    const gone = () => { const a = c.getImageData(0, 0, W, H).data; let clear = 0; for (let i = 3; i < a.length; i += 16) if (a[i] < 40) clear++; return clear / (a.length / 16); };
    cv.addEventListener("pointerdown", (e) => { down = true; last = at(e); });
    cv.addEventListener("pointermove", (e) => {
      if (!down || box.classList.contains("done")) return;
      const p = at(e);
      c.globalCompositeOperation = "destination-out"; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = H * 0.62;
      c.beginPath(); c.moveTo(last.x, last.y); c.lineTo(p.x, p.y); c.stroke();
      last = p;
      if (++moves % 4 === 0 && gone() > 0.5) done();
    });
    window.addEventListener("pointerup", () => { down = false; });
    box.addEventListener("click", done);
  }

  // Shrink everything together until the words sit inside the zone, never past it. Names on one
  // line that would have to shrink a lot go onto two lines instead.
  function fit() {
    const stack = card.querySelector(".stack");
    if (!stack || !z) return;
    // The invitation made 9:16 has room to spare round its words, which read small on a phone in the
    // video and the PDF: it starts larger and comes down only as far as it must (3 November 2026).
    const start = kind === "og" ? 0.62 : BIG ? 1.5 : SCREEN ? 1.3 : 1;
    // A name on two lines measures wider than its letters, by the room kept at its sides for the swashes (cards.css .nm).
    // That room isn't overflow: counted as such it shrank every word on the card (the Wadhwas' Sahej Path, 22 December 2026).
    const spare = (e) => (e.classList.contains("nm") && e.classList.contains("wrap") ? parseFloat(getComputedStyle(e).fontSize) * 0.25 : 0);
    const over = () => stack.scrollHeight > z.clientHeight + 1 || [...stack.querySelectorAll(".nm, .event, .names.inline, .city")].some((e) => e.scrollWidth > z.clientWidth + 1 + spare(e));
    // A full name on the invitation that would shrink the whole card for itself goes onto two lines
    // instead, at the card's size, as on the website (Nayanaa's "Dr. Nayanaa Varsaale", 18 November 2026).
    if (card.classList.contains("invite")) {
      stack.style.setProperty("--k", start);
      for (const n of stack.querySelectorAll(".nm")) {
        n.classList.remove("wrap");
        if (/\S\s+\S/.test(n.textContent.trim()) && n.scrollWidth > z.clientWidth * 1.08) n.classList.add("wrap");
      }
    }
    const shrink = (floor) => {
      let k = start;
      stack.style.setProperty("--k", k);
      while (over() && k > floor) { k -= 0.02; stack.style.setProperty("--k", k.toFixed(2)); }
      return k;
    };
    let k = shrink(0.4);
    const inline = stack.querySelector(".names.inline");
    // One line only while it stays large and fits; otherwise two lines, which may go smaller
    // (a wide face such as Playfair needs it for a name like Siddharthvardhan).
    if (inline && (k < start * 0.78 || over())) {
      inline.classList.remove("inline");
      k = shrink(0.26);
    } else if (over()) k = shrink(0.26);
    // A function's name the same way: one line while it stays large, else two even lines (Surabhi's
    // "Baraat Swagat, Varmala and Pheras" had shrunk its whole page to half, 5 November 2026).
    const event = stack.querySelector(".event:not(.v-name)");
    if (event && kind === "fn" && k < start * 0.78 && /\s/.test(event.textContent.trim())) {
      event.classList.add("wrap");
      k = shrink(0.26);
    }
    // One invite's parents' lines one line each (custom.invOneLine, engine.js the same), each shrunk to the card's width
    // rather than broken mid-name: Spandan & Disha's "Shri Swapan Kumar / Dutta" (18 December 2026).
    if (card.classList.contains("invite") && data.custom?.invOneLine === true) for (const p of stack.querySelectorAll(".parents")) {
      p.style.whiteSpace = "nowrap";
      p.style.fontSize = "";
      if (p.scrollWidth > z.clientWidth) p.style.fontSize = `${((parseFloat(getComputedStyle(p).fontSize) * z.clientWidth) / p.scrollWidth * 0.97).toFixed(2)}px`;
    }
    card.dataset.k = k.toFixed(2);
  }

  // The frame lengthened to 9:16, never stretched as a whole. A side border that repeats (Shubho
  // Drishti's paisleys) gets whole repeats added in its middle, which leaves no seam. Any other keeps
  // its corners and its top and bottom borders exactly as painted and lengthens only its sides
  // (Kamal's lotus creeper, about a fifth). Returns { src, zone }, the zone moved to the new height,
  // or null to keep the painting as it is.
  async function screenFrame(src, zb) {
    try {
      const im = await new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = no; i.src = src; });
      const w = im.naturalWidth, h = im.naturalHeight, h2 = Math.round((w * 16) / 9);
      const y0 = Math.round(zb.top * h), y1 = Math.round(zb.bottom * h);
      if (h2 <= h || y1 - y0 < h * 0.3) return null;
      const src0 = document.createElement("canvas"); src0.width = w; src0.height = h;
      src0.getContext("2d").drawImage(im, 0, 0);
      // The left border's rows, as brightness, each column centred on its mean.
      const bw = Math.max(4, Math.round(zb.left * w * 0.9)), rows = y1 - y0;
      const px = src0.getContext("2d").getImageData(0, y0, bw, rows).data;
      const seg = new Float32Array(rows * bw);
      for (let i = 0; i < rows * bw; i++) seg[i] = px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2];
      for (let x = 0; x < bw; x++) { let s = 0; for (let y = 0; y < rows; y++) s += seg[y * bw + x]; s /= rows; for (let y = 0; y < rows; y++) seg[y * bw + x] -= s; }
      let best = 0, period = 0;
      for (let p = Math.round(h * 0.02); p < Math.min(Math.round(h * 0.3), rows - 1); p++) {
        let ab = 0, aa = 0, bb = 0;
        for (let i = 0, n = (rows - p) * bw; i < n; i++) { const a = seg[i], b = seg[i + p * bw]; ab += a * b; aa += a * a; bb += b * b; }
        const c = ab / Math.sqrt(aa * bb + 1e-9);
        if (c > best) { best = c; period = p; }
      }
      const out = document.createElement("canvas"); out.width = w; out.height = h2;
      const g = out.getContext("2d");
      let top, bottom;
      if (best > 0.6) {
        // Whole repeats copied in at the middle, then the whole eased to 9:16 (under 1%).
        const k = Math.max(1, Math.round((h2 - h) / period)), m = Math.round((y0 + y1) / 2), hc = h + k * period;
        const comp = document.createElement("canvas"); comp.width = w; comp.height = hc;
        const cg = comp.getContext("2d");
        cg.drawImage(src0, 0, 0, w, m + k * period, 0, 0, w, m + k * period);
        cg.drawImage(src0, 0, m, w, h - m, 0, m + k * period, w, h - m);
        g.drawImage(comp, 0, 0, w, h2);
        top = y0 / hc; bottom = (hc - (h - y1)) / hc;
      } else {
        const add = h2 - h;
        g.drawImage(src0, 0, 0, w, y0, 0, 0, w, y0);
        g.drawImage(src0, 0, y0, w, rows, 0, y0, w, rows + add);
        g.drawImage(src0, 0, y1, w, h - y1, 0, y1 + add, w, h - y1);
        top = y0 / h2; bottom = (y1 + add) / h2;
      }
      return { src: out.toDataURL("image/webp", 0.92), zone: { ...zb, top, bottom } };
    } catch { return null; }
  }

  // The colour of the painting inside its plain zone, so inks are measured against what is really there.
  async function zoneColour(src, zb) {
    try {
      // Asked for with CORS, so the pixels can be read when the art comes from storage or the asset host.
      const im = await new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = no; i.src = src; });
      const c = document.createElement("canvas"); c.width = 64; c.height = 96;
      const g = c.getContext("2d"); g.drawImage(im, 0, 0, 64, 96);
      const b = zb || { left: 0.3, top: 0.3, right: 0.7, bottom: 0.7 };
      const d = g.getImageData(Math.round(b.left * 64), Math.round(b.top * 96), Math.max(1, Math.round((b.right - b.left) * 64)), Math.max(1, Math.round((b.bottom - b.top) * 96))).data;
      const s = [0, 0, 0]; let n = 0;
      for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; }
      return n ? I.hex(s.map((v) => v / n)) : P.paper;
    } catch { return P.paper; }
  }

  // A QR code to the guest page, drawn as squares in the card's ink with a full quiet zone.
  function qrSvg(text, ink) {
    const qr = qrcode(0, "M"); qr.addData(text); qr.make();
    const n = qr.getModuleCount(), m = 4, size = n + m * 2;
    let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
    // Scanners want dark squares on light: on a dark card (Ayodhya's indigo, Sheesh Mahal's night)
    // the tile takes the design's light ink and the squares its paper, as the video's and the PDF's do.
    let tile = ground, dots = ink || P.ink;
    if (lum(tile) < lum(dots)) [tile, dots] = [dots, tile];
    return `<svg class="qr" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR code for the invitation page"><rect width="${size}" height="${size}" rx="1.2" fill="${tile}"/><path d="${d}" fill="${dots}"/></svg>`;
  }
  // The relative brightness of any CSS colour, through the browser's own parser.
  function lum(colour) {
    const t = document.createElement("i");
    t.style.color = colour;
    document.body.appendChild(t);
    const [r, g, b] = (getComputedStyle(t).color.match(/[0-9.]+/g) || [0, 0, 0]).map(Number);
    t.remove();
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
})();

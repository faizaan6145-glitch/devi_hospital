(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const t = (k, en) => window.I18N.t(k, en);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} },
  };

  /* ---------- theme ---------- */
  const themeBtn = $("#theme-toggle");
  const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";
  function syncThemeLabel() {
    themeBtn.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
  }
  themeBtn.addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    store.set("divi-theme", next);
    syncThemeLabel();
  });
  syncThemeLabel();

  /* ---------- hero slider ---------- */
  const hero = $("#home");
  const slides = $$(".slide", hero);
  const bars = $$(".bar", hero);
  const DURATION = 6000;
  let current = 0;
  let timer = null;
  hero.style.setProperty("--dur", DURATION + "ms");

  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, n) => {
      const on = n === current;
      s.classList.toggle("is-active", on);
      s.setAttribute("aria-hidden", String(!on));
    });
    bars.forEach((b, n) => {
      b.classList.remove("is-active");
      if (n === current) { void b.offsetWidth; b.classList.add("is-active"); }
    });
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (reduce) return;
    timer = setTimeout(() => show(current + 1), DURATION);
  }
  bars.forEach((b, n) => b.addEventListener("click", () => show(n)));
  if (!reduce) {
    hero.addEventListener("mouseenter", () => { hero.classList.add("is-paused"); clearTimeout(timer); });
    hero.addEventListener("mouseleave", () => { hero.classList.remove("is-paused"); show(current); });
  }
  show(0);

  /* ---------- nav ---------- */
  const nav = $(".nav", hero);
  const toggle = $(".nav__toggle", nav);
  const closeMenu = () => { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); };
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  $$(".nav__links a", nav).forEach((a) => a.addEventListener("click", closeMenu));

  const topLinks = $$(".nav__links > li > a", nav);
  const targets = topLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        topLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    targets.forEach((x) => io.observe(x));
  }

  /* ---------- about: read more ---------- */
  const about = $("#about");
  const aboutBtn = $("#about-toggle");
  const aboutMore = $("#about-more");
  aboutBtn.addEventListener("click", () => {
    const open = aboutMore.hidden;
    aboutMore.hidden = !open;
    about.classList.toggle("is-open", open);
    aboutBtn.setAttribute("aria-expanded", String(open));
    aboutBtn.dataset.en = open ? "Show less" : "Read more";
    aboutBtn.dataset.i18n = open ? "btn.less" : "btn.more";
    aboutBtn.textContent = t(aboutBtn.dataset.i18n, aboutBtn.dataset.en);
  });
  $("#about-arrow").addEventListener("click", () => aboutBtn.click());

  /* ---------- specialities + 3D orbit ---------- */
  const PRACTO = "https://www.practo.com/hyderabad/clinic/divi-speciality-clinics-chanda-nagar-3";
  const DEPTS = {
    dermatology: {
      title: "Dermatology", select: "Dermatology",
      text: "Diagnosis and treatment of skin conditions for all ages.",
      doc: "Dr. Mallikarjun, MBBS, DDVL",
      tags: ["Fungal infection", "Hair loss and baldness", "Melasma", "Vitiligo and white patches",
        "Old age skin problems", "Acne and pimples", "Wart removal", "Dandruff", "Eczema and dermatitis"],
      more: { key: "more.practo", label: "See our clinic on Practo", href: PRACTO },
    },
    paediatrics: {
      title: "Paediatrics", select: "Paediatrics",
      text: "Care for newborns and children, from vaccines to long-term health concerns.",
      doc: "Dr. Ganaboina Prathyusha, MBBS, DCH, DNB",
      tags: ["Newborn care", "Anaemia and blood-related diseases", "Asthma", "Immunisation",
        "Infectious diseases", "Neurodevelopmental assessment", "Growth assessment", "Preterm care"],
    },
    cosmetology: {
      title: "Cosmetology", select: "Cosmetology",
      text: "Aesthetic skin care and cosmetic procedures, planned with you after a consultation.",
      doc: "Dr. Mallikarjun, MBBS, DDVL",
      tags: ["Pigmentation", "Melasma", "Laser wart removal", "Laser removal of skin growths"],
      more: { key: "more.cosm", label: "More about cosmetology", href: "https://www.arjunsdermatology.com/cosmetologist/" },
    },
    hair: {
      title: "Hair and scalp", select: "Hair and scalp",
      text: "Assessment and treatment for hair and scalp problems, with a plan based on the cause.",
      doc: "Dr. Mallikarjun, MBBS, DDVL",
      tags: ["Hair loss and baldness", "Dandruff"],
    },
    gynaecology: {
      title: "Gynaecology", select: "Gynaecology",
      text: "Care for women's health concerns at every stage of life.",
      doc: "Dr. Sritheja, MBBS, MS (Obstetrics & Gynaecology)",
      tags: [
        { t: "Gynaecology disorders", href: "https://divifertility.com/department/gynaecology/" },
        { t: "PCOD", href: "https://divifertility.in/pcos-clinic.html" },
      ],
    },
    pregnancy: {
      title: "Pregnancy care", select: "Pregnancy care",
      text: "Antenatal and maternity care from an obstetrician, to support you through pregnancy and delivery.",
      doc: "Dr. Sritheja, MBBS, MS (Obstetrics & Gynaecology)",
      tags: [{ t: "Complete pregnancy care", href: "https://divifertility.in/complete-pregnancy-care.html" }],
    },
    fertility: {
      title: "Fertility and IVF", select: "Fertility and IVF",
      text: "Evaluation and treatment for couples who are finding it hard to conceive.",
      doc: "Dr. Sritheja, MBBS, MS (Obstetrics & Gynaecology)",
      tags: [
        { t: "Infertility", href: "https://divifertility.com/department/infertility/" },
        { t: "IVF", href: "https://divifertility.in/ivf.html" },
      ],
    },
  };

  const orbit = $("#orbit");
  const orbs = $$(".orb", orbit);
  const card = $("#card");
  const cardIcon = $("#card-icon");
  const cardTitle = $("#card-title");
  const cardText = $("#card-text");
  const cardDoc = $("#card-doc");
  const cardTags = $("#card-tags");
  const cardMore = $("#card-more");
  const cardGo = $("#card-go");
  const selectEl = $("#f-speciality");
  let currentDept = "dermatology";
  let orbitAngle = 0;

  // polar angle of each orb on the ring, from its left/top percentages
  const orbTheta = {};
  orbs.forEach((o) => {
    const x = parseFloat(o.style.left) - 50;
    const y = parseFloat(o.style.top) - 50;
    orbTheta[o.dataset.id] = (Math.atan2(y, x) * 180) / Math.PI;
  });

  function rotateOrbitTo(id, instant) {
    const target = 90 - orbTheta[id]; // bring the chosen orb to the front (bottom of the ring)
    const delta = ((((target - orbitAngle) % 360) + 540) % 360) - 180;
    orbitAngle += delta;
    if (instant || reduce) orbit.classList.add("no-anim");
    orbit.style.setProperty("--a", orbitAngle + "deg");
    if (instant || reduce) requestAnimationFrame(() => requestAnimationFrame(() => orbit.classList.remove("no-anim")));
  }

  function renderTags(tags) {
    cardTags.textContent = "";
    tags.forEach((tag) => {
      const li = document.createElement("li");
      if (typeof tag === "string") {
        li.textContent = tag;
      } else {
        li.className = "has-link";
        const a = document.createElement("a");
        a.href = tag.href;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = tag.t;
        li.appendChild(a);
      }
      cardTags.appendChild(li);
    });
  }

  function renderCard(id) {
    const d = DEPTS[id];
    cardIcon.innerHTML = orbs.find((o) => o.dataset.id === id).querySelector("svg").innerHTML;
    cardTitle.textContent = t("dept." + id + ".title", d.title);
    cardText.textContent = t("dept." + id + ".text", d.text);
    cardDoc.textContent = d.doc;
    renderTags(d.tags);
    if (d.more) {
      cardMore.hidden = false;
      cardMore.href = d.more.href;
      cardMore.textContent = t(d.more.key, d.more.label);
    } else {
      cardMore.hidden = true;
    }
    card.classList.remove("is-swapping");
  }

  function setDept(id, instant) {
    if (!DEPTS[id]) return;
    currentDept = id;
    orbs.forEach((o) => {
      const on = o.dataset.id === id;
      o.classList.toggle("is-active", on);
      o.setAttribute("aria-pressed", String(on));
    });
    rotateOrbitTo(id, instant);
    if (instant || reduce) return renderCard(id);
    card.classList.add("is-swapping");
    setTimeout(() => renderCard(id), 180);
  }

  orbs.forEach((o, i) => {
    o.addEventListener("click", () => setDept(o.dataset.id));
    o.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const next = orbs[(i + (e.key === "ArrowRight" ? 1 : -1) + orbs.length) % orbs.length];
      next.focus();
      setDept(next.dataset.id);
    });
  });
  cardGo.addEventListener("click", () => { selectEl.value = DEPTS[currentDept].select; });
  $$("[data-dept]").forEach((a) => a.addEventListener("click", () => setDept(a.dataset.dept)));
  setDept("dermatology", true);

  /* ---------- skin explainer (scroll-driven) ---------- */
  const skin = $("#skin");
  const stack = $("#stack");
  const stepEls = $$(".step", skin);
  const stage = $(".skin__stage", skin);
  const layerEls = { epi: $(".slab--epi", stack), derm: $(".slab--derm", stack), hypo: $(".slab--hypo", stack) };
  const flatSkin = () => reduce || window.innerWidth <= 900;
  let skinTicking = false;

  function setSkinStep(i) {
    stepEls.forEach((s, n) => s.classList.toggle("is-active", n === i));
    const key = stepEls[i].dataset.layer;
    Object.entries(layerEls).forEach(([k, el]) => el.classList.toggle("is-on", k === key));
  }
  // eased --sep: scroll sets a target, a rAF loop glides toward it (no jumps, no blur)
  let sepNow = 12;
  let sepTarget = 12;
  let sepRaf = 0;
  function sepTick() {
    sepRaf = 0;
    const d = sepTarget - sepNow;
    if (Math.abs(d) < 0.05) sepNow = sepTarget;
    else { sepNow += d * 0.14; sepRaf = requestAnimationFrame(sepTick); }
    stage.style.setProperty("--sep", sepNow.toFixed(2) + "px");
  }
  function setSep(v, instant) {
    sepTarget = v;
    if (instant || reduce) { sepNow = v; stage.style.setProperty("--sep", v + "px"); return; }
    if (!sepRaf) sepRaf = requestAnimationFrame(sepTick);
  }
  function updateSkin() {
    skinTicking = false;
    if (flatSkin()) {
      skin.classList.add("is-flat");
      setSep(70, true);
      return;
    }
    skin.classList.remove("is-flat");
    const rect = skin.getBoundingClientRect();
    const total = skin.offsetHeight - window.innerHeight;
    const p = Math.min(1, Math.max(0, -rect.top / total));
    const eased = 1 - Math.pow(1 - Math.min(1, p * 1.6), 3);
    setSep(12 + eased * 118);
    setSkinStep(Math.min(2, Math.floor(p * 3)));
  }
  window.addEventListener("scroll", () => {
    if (!skinTicking) { skinTicking = true; requestAnimationFrame(updateSkin); }
  }, { passive: true });
  window.addEventListener("resize", updateSkin);
  updateSkin();

  // smoothed pointer tilt for a 3D stage (sets --px / --py)
  function attachTilt(el) {
    if (reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const step = () => {
      raf = 0;
      x += (tx - x) * 0.09;
      y += (ty - y) * 0.09;
      el.style.setProperty("--px", x.toFixed(4));
      el.style.setProperty("--py", y.toFixed(4));
      if (Math.abs(tx - x) > 0.0005 || Math.abs(ty - y) > 0.0005) raf = requestAnimationFrame(step);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      kick();
    });
    el.addEventListener("pointerleave", () => { tx = 0; ty = 0; kick(); });
  }
  attachTilt(stage);

  /* ---------- laser skin repair ---------- */
  const lz = $("#laser");
  const lzStage = $("#lz-stage");
  const lzSteps = $$(".lz__step", lz);
  const lzPlay = $("#lz-play");
  const lzProgress = $("#lz-progress");
  const LZ_MS = 5200;
  let lzIndex = 0;
  let lzPlaying = !reduce;
  let lzTimer = null;
  let lzVisible = false;
  lz.style.setProperty("--lz-dur", LZ_MS + "ms");

  function lzRestartBar() {
    lzProgress.classList.remove("run");
    void lzProgress.offsetWidth;
    if (lzPlaying && lzVisible) lzProgress.classList.add("run");
  }
  function lzSet(i) {
    lzIndex = (i + lzSteps.length) % lzSteps.length;
    lz.dataset.stage = String(lzIndex);
    lzSteps.forEach((b, n) => {
      b.classList.toggle("is-active", n === lzIndex);
      if (n === lzIndex) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    lzSchedule();
  }
  function lzSchedule() {
    clearTimeout(lzTimer);
    lzRestartBar();
    if (!lzPlaying || !lzVisible) return;
    lzTimer = setTimeout(() => lzSet(lzIndex + 1), LZ_MS);
  }
  function lzSyncPlay() {
    lzPlay.setAttribute("aria-pressed", String(lzPlaying));
    lzPlay.setAttribute("aria-label", lzPlaying ? "Pause animation" : "Play animation");
    lz.classList.toggle("is-paused", !lzPlaying);
  }
  lzSteps.forEach((b, n) => b.addEventListener("click", () => lzSet(n)));
  lzPlay.addEventListener("click", () => { lzPlaying = !lzPlaying; lzSyncPlay(); lzSchedule(); });
  $("#lz-book").addEventListener("click", () => { selectEl.value = "Dermatology"; });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      lzVisible = entries[0].isIntersecting;
      lzSchedule();
    }, { threshold: 0.3 }).observe(lzStage);
  } else {
    lzVisible = true;
  }
  lzSyncPlay();
  lzSet(0);
  attachTilt(lzStage);

  /* ---------- quiz ---------- */
  const qzBody = $("#qz-body");
  const qzDots = $$("#qz-dots li");
  const qzBack = $("#qz-back");
  const dateEl = $("#f-date");

  const Q1 = [
    { id: "adult", key: "quiz.o.adult", en: "For me" },
    { id: "child", key: "quiz.o.child", en: "For my child" },
    { id: "family", key: "quiz.o.family", en: "Pregnancy or planning a baby" },
  ];
  const Q2 = {
    adult: [
      { id: "skin", key: "quiz.o.skin", en: "A skin problem such as acne, pigmentation or a rash" },
      { id: "hair", key: "quiz.o.hair", en: "Hair loss or dandruff" },
      { id: "cosmetic", key: "quiz.o.cosmetic", en: "A cosmetic or laser treatment" },
      { id: "womens", key: "quiz.o.womens", en: "Women's health, such as periods or PCOD" },
    ],
    child: [
      { id: "cskin", key: "quiz.o.cskin", en: "A skin problem in my child" },
      { id: "ill", key: "quiz.o.ill", en: "Fever, cough, asthma or an infection" },
      { id: "growth", key: "quiz.o.growth", en: "Growth, development or vaccines" },
      { id: "newborn", key: "quiz.o.newborn", en: "A newborn or preterm baby" },
    ],
    family: [
      { id: "preg", key: "quiz.o.preg", en: "I am pregnant" },
      { id: "conceive", key: "quiz.o.conceive", en: "We are trying to conceive" },
      { id: "pcod", key: "quiz.o.pcod", en: "PCOD or irregular periods" },
    ],
  };
  const Q3 = [
    { id: "soon", key: "quiz.o.soon", en: "As soon as possible", days: 1 },
    { id: "week", key: "quiz.o.week", en: "This week", days: 3 },
    { id: "flex", key: "quiz.o.flex", en: "I am flexible", days: 7 },
  ];
  const MUK = { name: "Dr. Mallikarjun", cal: "https://calendly.com/divispecialityclinics/dr-mallikarjun" };
  const SRI = { name: "Dr. Sritheja", cal: "https://calendly.com/diviwomenandfertility/15" };
  const PRA = { name: "Dr. Ganaboina Prathyusha", cal: "https://calendly.com/divispecialityclinics/dr-ganaboina-prathyusha" };
  const OUTCOME = {
    skin: ["dermatology", MUK], hair: ["hair", MUK], cosmetic: ["cosmetology", MUK], womens: ["gynaecology", SRI],
    cskin: ["dermatology", MUK], ill: ["paediatrics", PRA], growth: ["paediatrics", PRA], newborn: ["paediatrics", PRA],
    preg: ["pregnancy", SRI], conceive: ["fertility", SRI], pcod: ["gynaecology", SRI],
  };
  const qz = { step: 1, a1: null, a2: null, a3: null };

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  function qzOptions(list, onPick) {
    const wrap = el("div", "qz__opts");
    list.forEach((o) => {
      const b = el("button", "qz__opt", t(o.key, o.en));
      b.type = "button";
      b.addEventListener("click", () => onPick(o));
      wrap.appendChild(b);
    });
    return wrap;
  }

  function renderQuiz(focus) {
    qzBody.textContent = "";
    qzDots.forEach((d, i) => d.classList.toggle("is-on", i < Math.min(qz.step, 3)));
    qzBack.hidden = qz.step === 1;
    let first = null;

    if (qz.step <= 3) {
      const titles = { 1: ["quiz.q1", "Who is the visit for?"], 2: ["quiz.q2", "What is the main concern?"], 3: ["quiz.q3", "When would you like to be seen?"] };
      qzBody.appendChild(el("p", "qz__step", t("quiz.step", "Question {n} of 3").replace("{n}", qz.step)));
      const h = el("h3", "qz__q", t(titles[qz.step][0], titles[qz.step][1]));
      h.tabIndex = -1;
      qzBody.appendChild(h);
      first = h;
      if (qz.step === 1) qzBody.appendChild(qzOptions(Q1, (o) => { qz.a1 = o.id; qz.step = 2; renderQuiz(true); }));
      if (qz.step === 2) qzBody.appendChild(qzOptions(Q2[qz.a1], (o) => { qz.a2 = o.id; qz.step = 3; renderQuiz(true); }));
      if (qz.step === 3) qzBody.appendChild(qzOptions(Q3, (o) => { qz.a3 = o; qz.step = 4; renderQuiz(true); }));
    } else {
      const [deptId, doc] = OUTCOME[qz.a2];
      const d = DEPTS[deptId];
      qzBody.appendChild(el("p", "qz__step", t("quiz.result", "Based on your answers, we suggest:")));
      const h = el("h3", "qz__q qz__q--result", t("dept." + deptId + ".title", d.title));
      h.tabIndex = -1;
      qzBody.appendChild(h);
      first = h;
      qzBody.appendChild(el("p", "qz__doc", doc.name));
      qzBody.appendChild(el("p", "qz__text", t("dept." + deptId + ".text", d.text)));
      const actions = el("div", "qz__actions");
      const book = el("a", "btn btn--primary", t("quiz.book", "Request this visit"));
      book.href = "#appointment";
      book.addEventListener("click", () => {
        selectEl.value = d.select;
        const when = new Date();
        when.setDate(when.getDate() + qz.a3.days);
        dateEl.value = new Date(when.getTime() - when.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      });
      const cal = el("a", "btn btn--light", t("quiz.consult", "Book on Calendly"));
      cal.href = doc.cal;
      cal.target = "_blank";
      cal.rel = "noopener";
      const again = el("button", "qz__again", t("quiz.again", "Start again"));
      again.type = "button";
      again.addEventListener("click", () => { qz.step = 1; qz.a1 = qz.a2 = qz.a3 = null; renderQuiz(true); });
      actions.append(book, cal, again);
      qzBody.appendChild(actions);
    }
    if (focus && first) first.focus({ preventScroll: true });
  }
  qzBack.addEventListener("click", () => { qz.step = Math.max(1, qz.step - 1); renderQuiz(true); });
  renderQuiz(false);

  /* ---------- before / after ---------- */
  const ba = $("#ba");
  const baHandle = $("#ba-handle");
  const baBefore = $("#ba-before");
  const baAfter = $("#ba-after");
  let baDrag = false;

  function setPos(p) {
    p = Math.min(100, Math.max(0, p));
    ba.style.setProperty("--pos", p + "%");
    baHandle.setAttribute("aria-valuenow", String(Math.round(p)));
  }
  function posFromEvent(e) {
    const r = ba.getBoundingClientRect();
    setPos(((e.clientX - r.left) / r.width) * 100);
  }
  ba.addEventListener("pointerdown", (e) => {
    baDrag = true;
    try { ba.setPointerCapture(e.pointerId); } catch (_) {}
    ba.classList.add("is-drag");
    posFromEvent(e);
  });
  ba.addEventListener("pointermove", (e) => { if (baDrag) posFromEvent(e); });
  const baEnd = () => { baDrag = false; ba.classList.remove("is-drag"); };
  ba.addEventListener("pointerup", baEnd);
  ba.addEventListener("pointercancel", baEnd);
  baHandle.addEventListener("keydown", (e) => {
    const cur = parseFloat(baHandle.getAttribute("aria-valuenow"));
    const keys = { ArrowLeft: cur - 5, ArrowRight: cur + 5, ArrowDown: cur - 5, ArrowUp: cur + 5, Home: 0, End: 100 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    setPos(keys[e.key]);
  });
  $$("#ba-list button").forEach((b) =>
    b.addEventListener("click", () => {
      $$("#ba-list button").forEach((x) => x.classList.toggle("is-on", x === b));
      baBefore.src = "images/results/" + b.dataset.b + ".jpg";
      baAfter.src = "images/results/" + b.dataset.a + ".jpg";
      baBefore.alt = "Before: " + b.textContent;
      baAfter.alt = "After: " + b.textContent;
      ba.style.setProperty("--ar", b.dataset.ar);
      setPos(50);
    })
  );
  ba.style.setProperty("--ar", "427 / 590");

  /* ---------- stats count-up ---------- */
  function runCount(node) {
    const end = +node.dataset.count;
    const suffix = node.dataset.suffix || "";
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min((now - t0) / 1400, 1);
      node.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if (!reduce && "IntersectionObserver" in window) {
    const co = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        runCount(e.target);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    $$("[data-count]").forEach((c) => co.observe(c));
  }

  /* ---------- gallery tabs ---------- */
  const tabs = $$('[role="tab"]');
  function selectTab(tab) {
    tabs.forEach((x) => {
      const on = x === tab;
      x.setAttribute("aria-selected", String(on));
      x.tabIndex = on ? 0 : -1;
      $("#" + x.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach((x, i) => {
    x.addEventListener("click", () => selectTab(x));
    x.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      next.focus();
      selectTab(next);
    });
  });

  /* ---------- lightbox ---------- */
  const lb = $("#lightbox");
  const lbImg = $("#lightbox-img");
  const lbCap = $("#lightbox-cap");
  let lbList = [];
  let lbIndex = 0;
  function lbShow(i) {
    lbIndex = (i + lbList.length) % lbList.length;
    const img = lbList[lbIndex];
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = img.alt;
  }
  $$(".grid button").forEach((btn) =>
    btn.addEventListener("click", () => {
      lbList = $$("img", btn.closest(".grid"));
      lbShow(lbList.indexOf($("img", btn)));
      lb.showModal();
    })
  );
  $(".lightbox__prev", lb).addEventListener("click", () => lbShow(lbIndex - 1));
  $(".lightbox__next", lb).addEventListener("click", () => lbShow(lbIndex + 1));
  $(".lightbox__close", lb).addEventListener("click", () => lb.close());
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") lbShow(lbIndex + 1);
    if (e.key === "ArrowLeft") lbShow(lbIndex - 1);
  });

  /* ---------- open / closed (10 AM to 9 PM, every day, India time) ---------- */
  const openEl = $("#open-status");
  const openText = $("#open-text");
  const badgeOpen = $("#badge-open");
  function updateOpen() {
    let h, m;
    try {
      const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      h = +parts.find((p) => p.type === "hour").value;
      m = +parts.find((p) => p.type === "minute").value;
    } catch (_) { return; }
    const mins = (h % 24) * 60 + m;
    const open = mins >= 10 * 60 && mins < 21 * 60;
    [openEl, badgeOpen].forEach((n) => {
      n.classList.toggle("is-open", open);
      n.classList.toggle("is-closed", !open);
    });
    openText.textContent = open
      ? t("ct.open.now", "Open now, until 9:00 PM")
      : t("ct.open.closed", "Closed now, opens daily at 10:00 AM");
  }
  updateOpen();
  setInterval(updateOpen, 60000);

  /* ---------- forms ---------- */
  function setErr(form, name, msg) {
    const field = form.elements[name];
    const out = $('.err[data-for="' + name + '"]', form);
    field.classList.toggle("is-bad", !!msg);
    field.setAttribute("aria-invalid", msg ? "true" : "false");
    if (out) out.textContent = msg;
  }
  const validator = (form) => {
    let ok = true;
    return {
      check(name, bad, msg) { setErr(form, name, bad ? msg : ""); if (bad) ok = false; },
      get ok() { return ok; },
    };
  };

  const form = $("#appt-form");
  const today = new Date();
  dateEl.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(form).entries());
    const digits = (v.phone || "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    const val = validator(form);
    val.check("name", !v.name.trim(), "Enter your name.");
    val.check("phone", digits.length !== 10, "Enter a 10-digit mobile number.");
    val.check("speciality", !v.speciality, "Choose a speciality.");
    val.check("date", !v.date || v.date < dateEl.min, "Choose today or a later date.");
    if (!val.ok) { $(".is-bad", form).focus(); return; }
    const lines = [
      "Hello DIVI Speciality Clinics, I would like to book a visit.",
      "Name: " + v.name.trim(), "Phone: " + digits,
      "Speciality: " + v.speciality, "Preferred date: " + v.date,
    ];
    if (v.note.trim()) lines.push("Reason: " + v.note.trim());
    window.open("https://wa.me/917031199199?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
  });

  const enquiry = $("#enquiry-form");
  enquiry.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(enquiry).entries());
    const val = validator(enquiry);
    val.check("first", !v.first.trim(), "Enter your first name.");
    val.check("email", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()), "Enter a valid email address.");
    val.check("message", !v.message.trim(), "Write a message.");
    if (!val.ok) { $(".is-bad", enquiry).focus(); return; }
    const body = ["Name: " + (v.first.trim() + " " + v.last.trim()).trim(), "Email: " + v.email.trim(), "", v.message.trim()].join("\n");
    window.location.href = "mailto:divispecialityclinics@gmail.com?subject=" + encodeURIComponent("Website enquiry") + "&body=" + encodeURIComponent(body);
  });

  /* ---------- feedback (PeekRating) ---------- */
  const fbForm = $("#fb-form");
  const fbErr = $("#fb-err");
  const fbThanks = $("#fb-thanks");
  const fbGoogle = $("#fb-google");
  const labelsNow = () => [
    t("fb.l1", "Poor"), t("fb.l2", "Fair"), t("fb.l3", "Good"), t("fb.l4", "Great"), t("fb.l5", "Superb"),
  ];
  const rating = new window.PeekRating($("#fb-rating"), {
    count: 5,
    shape: "star",
    labels: labelsNow(),
    activeColor: "var(--star-on)",
    idleColor: "var(--star-off)",
    tipColor: "var(--tip-bg)",
    tipTextColor: "#ffffff",
    size: 40,
    lift: 8,
    magnify: 1.18,
    popScale: 1.3,
    ariaLabel: "Rate your visit",
    onChange: () => { fbErr.textContent = ""; fbThanks.hidden = true; },
  });
  fbForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (rating.value === 0) {
      fbErr.textContent = t("fb.err", "Choose a rating before sending.");
      const first = $(".peek-rating__star", fbForm);
      if (first) first.focus();
      return;
    }
    const v = Object.fromEntries(new FormData(fbForm).entries());
    const lines = [
      "Rating: " + rating.value + " out of 5",
      "Name: " + (v.name.trim() || "Not given"),
      "",
      v.message.trim() || "(No comment)",
    ].join("\n");
    fbGoogle.hidden = rating.value < 4;
    fbThanks.hidden = false;
    window.location.href = "mailto:divispecialityclinics@gmail.com?subject=" +
      encodeURIComponent("Feedback: " + rating.value + "/5") + "&body=" + encodeURIComponent(lines);
  });

  /* ---------- language ---------- */
  window.I18N.onChange(() => {
    renderCard(currentDept);
    renderQuiz(false);
    updateOpen();
    rating.setLabels(labelsNow());
  });
  window.I18N.init();
})();

/* Motion and depth effects. Everything here is optional: the page works without it. */
(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- reveal on scroll (doctor cards, quotes, key values, photo strip) ---------- */
  const revealEls = $$(".reveal, .reveal-wipe");
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach((n) => n.classList.add("is-in"));
  } else {
    $$(".docs, .quotes, .strip").forEach((group) => {
      $$(".reveal, .reveal-wipe", group).forEach((n, i) => n.style.setProperty("--d", i * 90 + "ms"));
    });
    const ro = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        obs.unobserve(e.target);
      });
    }, { threshold: 0.18 });
    revealEls.forEach((n) => ro.observe(n));
  }

  /* ---------- hero parallax (pointer + scroll) ---------- */
  const hero = $("#home");
  const media = $("[data-parallax]", hero);
  const content = $("[data-parallax-content]", hero);
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.DIVI_POINTER = pointer; // read by hero3d.js
  let heroVisible = true;
  let raf = 0;

  function frame() {
    raf = 0;
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;
    const scroll = Math.min(window.scrollY, hero.offsetHeight);
    media.style.transform =
      "translate3d(" + (pointer.x * -18).toFixed(2) + "px," + (pointer.y * -12 + scroll * 0.18).toFixed(2) + "px,0) scale(1.1)";
    content.style.transform = "translate3d(" + (pointer.x * 8).toFixed(2) + "px," + (pointer.y * 5).toFixed(2) + "px,0)";
    if (Math.abs(pointer.tx - pointer.x) > 0.001 || Math.abs(pointer.ty - pointer.y) > 0.001) request();
  }
  function request() { if (!raf && heroVisible) raf = requestAnimationFrame(frame); }

  if (!reduce) {
    if (finePointer) {
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        pointer.tx = (e.clientX - r.left) / r.width - 0.5;
        pointer.ty = (e.clientY - r.top) / r.height - 0.5;
        request();
      });
      hero.addEventListener("pointerleave", () => { pointer.tx = 0; pointer.ty = 0; request(); });
    }
    window.addEventListener("scroll", request, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => { heroVisible = entries[0].isIntersecting; if (heroVisible) request(); }).observe(hero);
    }
    request();
  }

  /* ---------- 3D tilt cards ---------- */
  if (!reduce && finePointer) {
    $$("[data-tilt]").forEach((card) => {
      let rect = null;
      card.addEventListener("pointerenter", () => { rect = card.getBoundingClientRect(); card.classList.add("is-tilting"); });
      card.addEventListener("pointermove", (e) => {
        if (!rect) rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        card.style.setProperty("--rx", ((0.5 - py) * 7).toFixed(2) + "deg");
        card.style.setProperty("--ry", ((px - 0.5) * 9).toFixed(2) + "deg");
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", () => {
        rect = null;
        card.classList.remove("is-tilting");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ---------- magnetic buttons ---------- */
  if (!reduce && finePointer) {
    $$("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = "translate(" + (dx * 0.18).toFixed(1) + "px," + (dy * 0.28).toFixed(1) + "px)";
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }

  /* ---------- cursor ring ---------- */
  const ring = $("#cursor");
  if (ring && !reduce && finePointer) {
    let x = -100, y = -100, rx = -100, ry = -100, on = false;
    const hot = "a, button, [role='button'], [role='radio'], [role='slider'], input, select, textarea, summary, .grid button";
    document.addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      if (!on) { on = true; rx = x; ry = y; ring.classList.add("is-on"); }
      ring.classList.toggle("is-hot", !!e.target.closest(hot));
    });
    document.documentElement.addEventListener("pointerleave", () => { on = false; ring.classList.remove("is-on"); });
    (function loop() {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      ring.style.transform = "translate3d(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px,0)";
      requestAnimationFrame(loop);
    })();
  }
})();

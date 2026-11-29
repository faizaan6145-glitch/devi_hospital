/*
 * PeekRating, vanilla JS port of the React Bits component.
 * Same props, same behaviour, same markup classes. Styles live in styles.css.
 *
 *   const rating = new PeekRating(container, { count: 5, labels: [...], onChange: v => {} });
 *   rating.value        // read
 *   rating.setValue(3)  // write
 *   rating.setLabels([...])
 */
(function () {
  "use strict";

  var EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
  var NS = "http://www.w3.org/2000/svg";
  var SHAPES = {
    star: "M12 2.600l2.900 6 6.600.900-4.800 4.600 1.200 6.500L12 17.500l-5.900 3.100 1.200-6.500L2.500 9.500l6.600-.900z",
    heart: "M12 20.500s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.600a4.300 4.300 0 0 1 7.500 2.700c0 5.600-7.500 10.200-7.500 10.200z",
    bolt: "M13 2.500L4.500 13.500H11l-1 8 8.500-11H12z"
  };

  var clamp = function (v, min, max) { return Math.min(max, Math.max(min, v)); };
  var reducedMotion = function () {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  };

  function PeekRating(host, options) {
    var o = Object.assign({
      value: undefined,
      defaultValue: 0,
      onChange: null,
      onPreview: null,
      count: 5,
      shape: "star",
      icon: null,
      labels: [],
      activeColor: "#f5b400",
      idleColor: "#52525b",
      tipColor: "#27272a",
      tipTextColor: "#f5f5f5",
      size: 28,
      lift: 6,
      magnify: 1.15,
      riseDuration: 320,
      popScale: 1.3,
      showTip: true,
      allowClear: true,
      readOnly: false,
      disabled: false,
      ariaLabel: "Rating",
      className: ""
    }, options || {});

    var controlled = o.value !== undefined;
    var inner = o.defaultValue;
    var count = o.count;
    var interactive = !o.readOnly && !o.disabled;
    var st = { hover: null, pressing: false, pointerId: null, settled: false, rect: null, rtl: false };

    var getValue = function () { return clamp(controlled ? o.value : inner, 0, count); };

    /* ----- DOM ----- */
    var root = document.createElement("div");
    root.className = "peek-rating" + (o.className ? " " + o.className : "");
    root.setAttribute("role", o.readOnly ? "img" : "radiogroup");
    if (o.disabled) root.setAttribute("aria-disabled", "true");
    var vars = {
      "--pr-active": o.activeColor,
      "--pr-idle": o.idleColor,
      "--pr-tip": o.tipColor,
      "--pr-tip-text": o.tipTextColor,
      "--pr-size": o.size + "px",
      "--pr-gap": Math.round(o.size * 0.22) + "px",
      "--pr-room": o.lift + (interactive && o.showTip ? Math.round(o.size * 0.9) : 0) + "px",
      "--pr-rise": o.riseDuration + "ms"
    };
    Object.keys(vars).forEach(function (k) { root.style.setProperty(k, vars[k]); });

    var row = document.createElement("div");
    row.className = "peek-rating__row";
    root.appendChild(row);

    var tip = null;
    if (interactive && o.showTip) {
      tip = document.createElement("span");
      tip.className = "peek-rating__tip";
      tip.setAttribute("aria-hidden", "true");
      row.appendChild(tip);
    }

    var starEls = [], liftEls = [], glyphEls = [];
    function makeGlyph() {
      if (o.icon) {
        if (typeof o.icon === "string") { var s = document.createElement("span"); s.innerHTML = o.icon; return s.firstElementChild || s; }
        return o.icon.cloneNode(true);
      }
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("width", o.size);
      svg.setAttribute("height", o.size);
      svg.setAttribute("aria-hidden", "true");
      var p = document.createElementNS(NS, "path");
      p.setAttribute("d", SHAPES[o.shape] || SHAPES.star);
      p.setAttribute("fill", "currentColor");
      p.setAttribute("stroke", "currentColor");
      p.setAttribute("stroke-width", "1.5");
      p.setAttribute("stroke-linejoin", "round");
      svg.appendChild(p);
      return svg;
    }

    for (var i = 0; i < count; i++) {
      var star = document.createElement(o.readOnly ? "span" : "button");
      star.className = "peek-rating__star";
      if (!o.readOnly) {
        star.type = "button";
        star.setAttribute("role", "radio");
      } else {
        star.setAttribute("aria-hidden", "true");
      }
      var lift = document.createElement("span");
      lift.className = "peek-rating__lift";
      var glyph = document.createElement("span");
      glyph.className = "peek-rating__glyph";
      glyph.appendChild(makeGlyph());
      lift.appendChild(glyph);
      star.appendChild(lift);
      row.appendChild(star);
      starEls.push(star); liftEls.push(lift); glyphEls.push(glyph);
    }
    host.appendChild(root);

    /* ----- rendering ----- */
    function updateA11y() {
      var value = getValue();
      root.setAttribute("aria-label", o.readOnly ? value + " of " + count : o.ariaLabel);
      starEls.forEach(function (el, idx) {
        if (o.readOnly) return;
        var label = o.labels[idx] ? (idx + 1) + " of " + count + ", " + o.labels[idx] : (idx + 1) + " of " + count;
        el.setAttribute("aria-label", label);
        el.setAttribute("aria-checked", String(value === idx + 1));
        el.tabIndex = !interactive ? -1 : ((value === 0 ? idx === 0 : value === idx + 1) ? 0 : -1);
      });
    }

    function paint() {
      var value = getValue();
      var previewing = st.hover !== null && !st.settled;
      var shown = previewing ? st.hover + 1 : value;
      var still = reducedMotion();

      for (var i = 0; i < count; i++) {
        var lifted = previewing && !still && i <= st.hover;
        liftEls[i].style.transform = lifted
          ? "translateY(" + (-o.lift) + "px) scale(" + (i === st.hover ? o.magnify : 1) + ")"
          : "translateY(0px) scale(1)";
        glyphEls[i].dataset.lit = String(i < shown);
      }

      if (!tip) return;
      if (previewing && o.showTip) {
        var slot = row.clientWidth ? row.clientWidth / count : o.size;
        var visual = st.rtl ? count - 1 - st.hover : st.hover;
        var wasHidden = tip.dataset.show !== "true";
        if (wasHidden) tip.style.transition = "none";
        tip.textContent = o.labels[st.hover] != null ? o.labels[st.hover] : String(st.hover + 1);
        tip.style.transform = "translate(calc(" + (slot * (visual + 0.5)) + "px - 50%), 0)";
        if (wasHidden) { void tip.offsetWidth; tip.style.transition = ""; }
        tip.dataset.show = "true";
      } else {
        tip.dataset.show = "false";
      }
    }

    function setHover(index) {
      if (index === st.hover) return;
      st.hover = index;
      if (index !== null) st.settled = false;
      paint();
      if (o.onPreview) o.onPreview(index === null ? null : index + 1);
    }

    function measure() {
      st.rect = row.getBoundingClientRect();
      st.rtl = getComputedStyle(row).direction === "rtl";
    }

    function indexAt(x, y) {
      var rect = st.rect;
      if (!rect || !rect.width) return null;
      if (st.pressing && (y < rect.top - o.size || y > rect.bottom + o.size)) return null;
      var index = clamp(Math.floor(((x - rect.left) / rect.width) * count), 0, count - 1);
      return st.rtl ? count - 1 - index : index;
    }

    function commit(next, pop) {
      if (pop === undefined) pop = true;
      if (!controlled) inner = next;
      if (o.onChange) o.onChange(next);
      st.settled = true;
      updateA11y();
      paint();
      var g = glyphEls[next - 1];
      if (pop && next > 0 && o.popScale > 1 && g && typeof g.animate === "function" && !reducedMotion()) {
        g.getAnimations().forEach(function (a) { a.cancel(); });
        g.animate([
          { transform: "scale(1)", easing: EASE_OUT },
          { transform: "scale(" + o.popScale + ")", offset: 0.35, easing: EASE_OUT },
          { transform: "scale(1)" }
        ], { duration: 300 });
      }
    }

    /* ----- pointer ----- */
    row.addEventListener("pointerenter", function (e) {
      if (!interactive || e.pointerType !== "mouse") return;
      root.removeAttribute("data-instant");
      measure();
    });

    row.addEventListener("pointerdown", function (e) {
      if (!interactive || e.button !== 0 || st.pointerId !== null) return;
      root.removeAttribute("data-instant");
      try { row.setPointerCapture(e.pointerId); } catch (err) {}
      st.pointerId = e.pointerId;
      st.pressing = true;
      measure();
      setHover(indexAt(e.clientX, e.clientY));
    });

    row.addEventListener("pointermove", function (e) {
      if (!interactive) return;
      if (e.pointerType !== "mouse" && !st.pressing) return;
      if (st.pressing && e.pointerId !== st.pointerId) return;
      if (!st.pressing && !st.rect) measure();
      setHover(indexAt(e.clientX, e.clientY));
    });

    function endPress(e) {
      if (!st.pressing || e.pointerId !== st.pointerId) return;
      var hover = st.hover;
      st.pressing = false;
      st.pointerId = null;
      if (e.type === "pointerup" && hover !== null) {
        var next = hover + 1;
        commit(o.allowClear && next === getValue() ? 0 : next);
      }
      if (e.pointerType !== "mouse") setHover(null);
    }
    row.addEventListener("pointerup", endPress);
    row.addEventListener("pointercancel", endPress);
    row.addEventListener("lostpointercapture", endPress);
    row.addEventListener("pointerleave", function () { if (!st.pressing) setHover(null); });

    /* ----- keyboard ----- */
    if (!o.readOnly) {
      root.addEventListener("keydown", function (e) {
        if (!interactive) return;
        var value = getValue();
        var min = o.allowClear ? 0 : 1;
        var next;
        switch (e.key) {
          case "ArrowRight": case "ArrowUp": next = clamp(value + 1, min, count); break;
          case "ArrowLeft": case "ArrowDown": next = clamp(value - 1, min, count); break;
          case "Home": next = 1; break;
          case "End": next = count; break;
          case "Backspace": case "Delete":
            if (!o.allowClear) return;
            next = 0; break;
          case " ": case "Enter": {
            var index = starEls.indexOf(e.target.closest ? e.target.closest(".peek-rating__star") : e.target);
            if (index === -1) return;
            next = o.allowClear && index + 1 === value ? 0 : index + 1;
            break;
          }
          default: return;
        }
        e.preventDefault();
        root.setAttribute("data-instant", "true");
        st.hover = null;
        commit(next, false);
        var focusEl = starEls[Math.max(next, 1) - 1];
        if (focusEl) focusEl.focus();
      });
    }

    /* ----- reset when the page loses focus ----- */
    function reset() { st.pressing = false; st.pointerId = null; setHover(null); }
    document.addEventListener("visibilitychange", function () { if (document.hidden) reset(); });
    window.addEventListener("blur", reset);

    updateA11y();
    paint();

    /* ----- public API ----- */
    this.el = root;
    Object.defineProperty(this, "value", { get: getValue });
    this.setValue = function (v) {
      if (controlled) o.value = v; else inner = v;
      st.settled = true;
      updateA11y();
      paint();
    };
    this.setLabels = function (labels) {
      o.labels = labels || [];
      updateA11y();
      paint();
    };
  }

  window.PeekRating = PeekRating;
})();

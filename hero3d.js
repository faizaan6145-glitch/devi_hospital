/*
 * Hero 3D: a slow, glossy double helix that leans toward the pointer.
 * Loads three.js only on wide screens with WebGL and no reduced-motion preference.
 * If anything is missing, the canvas stays hidden and the hero looks the same without it.
 */
(() => {
  "use strict";

  const canvas = document.getElementById("hero3d");
  if (!canvas) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wide = window.matchMedia("(min-width: 960px)").matches;
  if (reduce || !wide) return;

  try {
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl") || probe.getContext("experimental-webgl"))) return;
  } catch (_) { return; }

  const s = document.createElement("script");
  s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  s.async = true;
  s.onload = start;
  s.onerror = () => {};
  document.head.appendChild(s);

  function start() {
    const THREE = window.THREE;
    if (!THREE) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 15);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(4, 6, 8);
    scene.add(key);
    const rim = new THREE.PointLight(0xd18ac1, 1.6, 40);
    rim.position.set(-6, -2, 4);
    scene.add(rim);

    const helix = new THREE.Group();
    scene.add(helix);

    const N = 34;
    const R = 1.5;
    const STEP = 0.52;
    const RISE = 0.3;
    const sphere = new THREE.SphereGeometry(0.2, 24, 24);
    const matA = new THREE.MeshStandardMaterial({ color: 0xd18ac1, metalness: 0.35, roughness: 0.22 });
    const matB = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.18 });
    const linePts = [];

    for (let i = 0; i < N; i++) {
      const a = i * STEP;
      const y = (i - N / 2) * RISE;
      const pa = new THREE.Vector3(Math.cos(a) * R, y, Math.sin(a) * R);
      const pb = new THREE.Vector3(Math.cos(a + Math.PI) * R, y, Math.sin(a + Math.PI) * R);
      const ma = new THREE.Mesh(sphere, matA);
      const mb = new THREE.Mesh(sphere, matB);
      ma.position.copy(pa);
      mb.position.copy(pb);
      helix.add(ma, mb);
      if (i % 2 === 0) linePts.push(pa, pb);
    }
    const rungs = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(linePts),
      new THREE.LineBasicMaterial({ color: 0xd18ac1, transparent: true, opacity: 0.45 })
    );
    helix.add(rungs);
    helix.rotation.z = -0.28;

    function resize() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);

    let visible = true;
    const hero = document.getElementById("home");
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(hero);
    }
    document.addEventListener("visibilitychange", () => { visible = !document.hidden && visible; });

    let tiltX = 0, tiltY = 0;
    const clock = new THREE.Clock();
    canvas.classList.add("is-ready");

    (function loop() {
      requestAnimationFrame(loop);
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const p = window.DIVI_POINTER || { x: 0, y: 0 };
      tiltX += (p.y * 0.5 - tiltX) * 0.06;
      tiltY += (p.x * 0.7 - tiltY) * 0.06;
      helix.rotation.y += dt * 0.35;
      helix.rotation.x = tiltX;
      helix.position.x = tiltY * 0.8;
      renderer.render(scene, camera);
    })();
  }
})();

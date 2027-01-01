// Scroll-driven opening scene: layered temple, sunrise, birds, petals, lamps and the couple.
(() => {
  const film = document.getElementById("home");
  const canvas = document.getElementById("filmCanvas");
  const ctx = canvas && canvas.getContext("2d");
  if (!ctx) return;
  const stage = canvas.parentElement;
  const pauseButton = document.getElementById("filmPause");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const IW = 1440, IH = 810;
  const HANGING = [[225, 248], [1186, 272]], PEDESTAL = [[166, 630], [1272, 627]];
  const PATH_LAMPS = [[525, 633], [657, 636], [797, 633], [822, 633], [727, 628]];

  const load = src => { const i = new Image(); i.onload = () => { dirty = true; }; i.src = src; return i; };
  const layer = {}; ["sky", "temple", "front-left", "front-right", "clouds"].forEach(n => layer[n] = load(`assets/hero/${n}.webp`));
  const people = {};
  fetch("assets/characters/film/manifest.json").then(r => r.json()).then(data => {
    for (const who of ["groom", "bride"]) {
      people[who] = { stride: data[who].stride };
      for (const action of ["walk", "welcome"]) {
        const a = data[who][action] || data[who].walk;
        people[who][action] = { ...a, images: a.frames.map(load) };
      }
    }
    dirty = true;
  }).catch(e => console.warn("Couple frames unavailable", e));

  let W = 0, H = 0, progress = 0, time = 0, last = 0, visible = true, dirty = true, running = !reduced, greeted = false;
  const pointer = { x: -999, y: -999, nx: 0, ny: 0 };
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = v => Math.max(0, Math.min(1, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  const birds = Array.from({ length: 7 }, () => ({ x: Math.random(), y: rand(.1, .36), depth: rand(.35, 1), phase: rand(0, 7), rate: rand(7, 10), dir: Math.random() < .75 ? 1 : -1 }));
  const petals = Array.from({ length: 28 }, () => ({ x: Math.random(), y: Math.random(), size: rand(4, 10), fall: rand(.025, .06), spin: rand(-1.6, 1.6), phase: rand(0, 7), push: 0, rose: Math.random() < .5 }));

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.6 : 2);
    W = stage.clientWidth; H = stage.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = true; onScroll();
  }
  function onScroll() {
    const box = film.getBoundingClientRect();
    progress = clamp(-box.top / Math.max(1, box.height - H));
    visible = box.bottom > 0;
    document.body.classList.toggle("film-active", box.bottom > innerHeight * .5);
    film.style.setProperty("--title", 1 - smooth(.04, .28, progress));
    film.style.setProperty("--welcome", smooth(.8, .92, progress));
    if (progress > .86 && !greeted) { greeted = true; dispatchEvent(new CustomEvent("hani:welcome")); }
    if (progress < .5) greeted = false;
    dirty = true;
  }

  // Camera: cover-fit the artwork, then push each depth layer a different amount.
  function view(depth) {
    const s = Math.max(W / IW, H / IH) * 1.04;
    const ox = W / 2 - (W > H ? IW / 2 : 728) * s;   // portrait screens centre on the gopuram
    const oy = (H - IH * s) * .6;
    const z = 1 + (reduced ? 0 : smooth(0, .9, progress) * .09 * depth);
    const px = ox + 728 * s, py = oy + 600 * s;
    const x = px + (ox - px) * z - pointer.nx * 14 * depth, y = py + (oy - py) * z - pointer.ny * 8 * depth;
    return { x, y, s: s * z, at: ([ix, iy]) => [x + ix * s * z, y + iy * s * z] };
  }
  const ready = i => i && i.complete && i.naturalWidth;
  function plate(img, v, ix = 0, w = IW) { if (ready(img)) ctx.drawImage(img, v.x + ix * v.s, v.y, w * v.s, IH * v.s); }

  function glow(x, y, r, color, alpha, mode = "screen") {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${color},${alpha})`); g.addColorStop(1, `rgba(${color},0)`);
    ctx.globalCompositeOperation = mode; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.globalCompositeOperation = "source-over";
  }
  function clouds(y, h, speed, alpha) {
    const img = layer.clouds; if (!ready(img)) return;
    const w = Math.max(W, 900) * 1.4, x = -((time * speed + progress * 90) % w);
    ctx.globalAlpha = alpha; ctx.drawImage(img, x, y, w, h); ctx.drawImage(img, x + w - 1, y, w, h); ctx.globalAlpha = 1;
  }
  function rays(x, y, strength) {
    ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.translate(x, y);
    const len = Math.max(W, H);
    for (let i = 0; i < 14; i++) {
      const angle = i * .449 + Math.sin(time * .11 + i) * .05 + time * .008, half = .025 + (i % 3) * .018;
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, len);
      g.addColorStop(0, `rgba(255,214,140,${.16 * strength})`); g.addColorStop(.75, "rgba(255,214,140,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.arc(0, 0, len, angle - half, angle + half); ctx.fill();
    }
    ctx.restore();
  }
  function bird(b) {
    const x = ((b.x + b.dir * time * .016 * b.depth) % 1.2 + 1.2) % 1.2 * W - W * .1;
    const y = b.y * H + Math.sin(time * .7 + b.phase) * 8;
    const span = 17 * b.depth * Math.max(.8, Math.min(1.4, W / 1000));
    const gliding = Math.sin(time * .9 + b.phase * 3) > .55;
    const beat = gliding ? .15 : Math.sin(time * b.rate + b.phase);
    ctx.save(); ctx.translate(x, y); ctx.scale(b.dir, 1); ctx.fillStyle = `rgba(52,36,30,${.35 + .5 * b.depth})`;
    ctx.beginPath(); ctx.ellipse(0, 0, span * .38, span * .09, -.06, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(span * .38, -span * .05, span * .08, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-span * .3, 0); ctx.lineTo(-span * .62, -span * .08); ctx.lineTo(-span * .58, span * .08); ctx.fill();
    for (const [lift, sweep] of [[1, 1], [.7, .6]]) {   // near wing, far wing
      const elbow = -beat * span * .42 * lift, tip = -beat * span * .95 * lift;
      ctx.beginPath(); ctx.moveTo(span * .16, 0);
      ctx.quadraticCurveTo(span * .08, elbow - span * .16, -span * .2 * sweep, elbow - span * .1);
      ctx.quadraticCurveTo(-span * .34 * sweep, tip, -span * .72 * sweep, tip + span * .06);
      ctx.quadraticCurveTo(-span * .3 * sweep, elbow + span * .14, -span * .14, span * .03);
      ctx.fill();
    }
    ctx.restore();
  }
  function flame([x, y], r, seed) {
    const f = .8 + Math.sin(time * 11 + seed) * .1 + Math.sin(time * 17.3 + seed * 2) * .1;
    glow(x, y, r * f, "255,166,60", .55 * f);
    glow(x, y - r * .08, r * .22 * f, "255,232,170", .7);
  }

  // Constant pace, then a gentle slow-down over the last steps.
  function pace(q) { const a = .65, total = a + (1 - a) / 2; return q < a ? q / total : (q - (q - a) ** 2 / (2 * (1 - a))) / total; }

  function figures() {
    const list = [];
    if (!people.groom || !people.bride) return list;
    const h = Math.min(H * .6, W * (W < H ? .52 : .68));   // small enough on phones to start well apart
    const floor = H - Math.max(H * .045, W < 700 ? 66 : 24);
    const d = pace(clamp(progress / .7)), turn = clamp((progress - .71) / .15);
    for (const [who, side] of [["groom", -1], ["bride", 1]]) {
      const p = people[who], walking = progress < .71;
      const set = walking ? p.walk : p.welcome;
      const from = W / 2 + side * (W / 2 - (W < H ? 4 : W * .09) - p.walk.aspect * h / p.walk.figure / 2);
      const near = W / 2 + side * h * .33, close = W / 2 + side * h * .19;   // strides need more room than standing
      const x = walking ? from + (near - from) * d : near + (close - near) * smooth(0, .6, turn);
      const n = set.images.length;
      const index = walking ? Math.floor(Math.abs(x - from) / (p.stride * h) * n) % n : Math.min(n - 1, Math.floor(turn * n));
      const dh = h / set.figure;
      list.push({ img: set.images[index], x, floor, h, w: dh * set.aspect, dh });
    }
    return list;
  }
  function drawFigure(f) {
    if (!ready(f.img)) return;
    ctx.save(); ctx.translate(f.x, f.floor); ctx.scale(1, .16); glow(0, 0, f.h * .3, "18,10,4", .7, "source-over"); ctx.restore();
    // faint reflection on the polished stone
    ctx.save(); ctx.translate(f.x, f.floor); ctx.scale(1, -.3); ctx.globalAlpha = .13; ctx.drawImage(f.img, -f.w / 2, -f.dh, f.w, f.dh); ctx.restore();
    ctx.drawImage(f.img, f.x - f.w / 2, f.floor - f.dh, f.w, f.dh);
  }

  const corners = {};   // portrait screens: only the garland corners, softly faded
  function corner(side) {
    const img = layer[`front-${side}`]; if (!ready(img)) return null;
    if (corners[side]) return corners[side];
    const c = document.createElement("canvas"); c.width = 300; c.height = 360;
    const g = c.getContext("2d");
    g.drawImage(img, side === "left" ? 0 : 420, 0, 300, 360, 0, 0, 300, 360);
    g.globalCompositeOperation = "destination-out";
    const fade = g.createLinearGradient(0, 220, 0, 360); fade.addColorStop(0, "rgba(0,0,0,0)"); fade.addColorStop(1, "#000");
    g.fillStyle = fade; g.fillRect(0, 220, 300, 140);
    const [a, b] = side === "left" ? [170, 300] : [130, 0];    // fade the inner edge too
    const inner = g.createLinearGradient(a, 0, b, 0); inner.addColorStop(0, "rgba(0,0,0,0)"); inner.addColorStop(1, "#000");
    g.fillStyle = inner; g.fillRect(Math.min(a, b), 0, Math.abs(b - a), 360);
    return (corners[side] = c);
  }

  function drawPetals(dt, heads) {
    const count = W < 700 ? 14 : petals.length;
    for (const p of petals.slice(0, count)) {
      p.y += p.fall * dt; if (p.y > 1.05) { p.y = -.05; p.x = Math.random(); }
      let x = p.x * W + Math.sin(time * .8 + p.phase) * 22 + p.push; const y = p.y * H;
      const dx = x - pointer.x, dist = Math.hypot(dx, y - pointer.y);
      if (dist < 90) p.push += (dx < 0 ? -1 : 1) * (90 - dist) * dt * 2.5;
      p.push *= .98;
      const nearFace = heads.some(([hx, hy, r]) => Math.hypot(x - hx, y - hy) < r);
      ctx.save(); ctx.translate(x, y); ctx.rotate(time * p.spin + p.phase); ctx.scale(1, .35 + .65 * Math.abs(Math.sin(time * p.spin * 1.3 + p.phase)));
      ctx.globalAlpha = nearFace ? 0 : .85;
      ctx.fillStyle = p.rose ? "#c96a72" : "#fbf3df";
      ctx.beginPath(); ctx.moveTo(-p.size, 0); ctx.quadraticCurveTo(0, -p.size * .85, p.size, 0); ctx.quadraticCurveTo(0, p.size * .6, -p.size, 0); ctx.fill();
      ctx.restore();
    }
  }

  function draw(dt) {
    const sunrise = smooth(0, .82, progress);
    const far = view(.25), mid = view(.6), near = view(.85);
    plate(layer.sky, far);
    clouds(H * .02, H * .3, 7, .55); clouds(H * .17, H * .2, 3.5, .4);
    const [sx, sy] = far.at([1010 - 105 * sunrise, 440 - 215 * sunrise]);
    glow(sx, sy, mid.s * 330, "255,190,100", .5 + .35 * sunrise);
    glow(sx, sy, mid.s * 48, "255,246,214", .95);
    rays(sx, sy, .25 + .75 * sunrise);
    birds.forEach(bird);
    plate(layer.temple, mid);
    clouds(mid.at([0, 470])[1], mid.s * 190, 5, .2 * (1 - .5 * sunrise));
    // cool dawn light that warms as the sun climbs
    ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = `rgba(78,84,138,${.5 * (1 - sunrise)})`; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
    glow(...mid.at([728, 420]), mid.s * 520, "255,178,92", .28 * sunrise, "soft-light");
    glow(...mid.at([728, 740]), mid.s * 300, "255,196,110", .4 * sunrise, "overlay");
    PATH_LAMPS.forEach((l, i) => flame(mid.at(l), mid.s * 34, i * 3));

    const couple = figures();
    if (couple.length && progress > .7) glow(W / 2, couple[0].floor - couple[0].h * .6, couple[0].h, "255,208,128", .38 * smooth(.72, .95, progress));
    couple.forEach(drawFigure);

    if (W / H > 1.15) {
      plate(layer["front-left"], near, 0, 720); plate(layer["front-right"], near, 720, 720);
      HANGING.forEach((l, i) => flame(near.at(l), near.s * 46, 20 + i * 5));
      PEDESTAL.forEach((l, i) => flame(near.at(l), near.s * 70, 40 + i * 5));
    } else {
      const w = W * .4, h = w * 1.2, shift = smooth(0, .9, progress) * w * .12;
      const left = corner("left"), right = corner("right");
      if (left) ctx.drawImage(left, -shift, -shift, w, h);
      if (right) ctx.drawImage(right, W - w + shift, -shift, w, h);
    }
    drawPetals(dt, couple.map(f => [f.x, f.floor - f.h * .9, f.h * .16]));
  }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (visible && !document.hidden && (running || dirty)) {
      if (running) time += dt;
      dirty = false;
      draw(running ? dt : 0);
    }
    requestAnimationFrame(frame);
  }

  function labelPause() {
    const d = pauseButton.dataset, label = pauseButton.querySelector("span");
    label.dataset.en = running ? "Pause scene" : "Play scene";
    label.dataset.ta = running ? "காட்சியை நிறுத்து" : "காட்சியை இயக்கு";
    label.textContent = document.documentElement.lang === "ta" ? label.dataset.ta : label.dataset.en;
    d.state = running ? "playing" : "paused";
  }
  if (reduced) pauseButton.hidden = true;
  pauseButton.addEventListener("click", () => { running = !running; labelPause(); });
  stage.addEventListener("pointermove", e => {
    const box = stage.getBoundingClientRect();
    pointer.x = e.clientX - box.left; pointer.y = e.clientY - box.top;
    if (e.pointerType === "mouse" && running) { pointer.nx = pointer.x / W - .5; pointer.ny = pointer.y / H - .5; }
  });
  stage.addEventListener("pointerleave", () => { pointer.x = pointer.y = -999; });
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", resize);
  resize();
  requestAnimationFrame(frame);
})();

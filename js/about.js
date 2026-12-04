/* =========================================================
   About page — hero, road timeline, photo strips, Instagram showcase
   Layout is built for everyone; motion only when allowed.
   ========================================================= */
(function () {
  "use strict";
  const Core = window.Core || {};
  const DATA = window.DESIGN_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const motion = !!Core.motion;
  const NS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  buildDeco();
  const road = buildRoad();
  const insta = buildInsta();
  initVideos();

  if (!motion) return;

  setTimeout(heroIntro, (Core.arrivalDelay || 0) * 1000);
  initHeroDepth();
  heroLook();
  road && animateRoad(road);
  animateRoadList();
  $$("[data-marquee]").forEach(initMarquee);
  insta && animateInsta(insta);
  initQuote();

  /* =======================================================
     HERO decorations (traced from the design)
     ======================================================= */
  function buildDeco() {
    const svg = $("[data-about-deco]");
    if (!svg || !DATA) return;
    const groups = {};
    DATA.aboutDeco.forEach((d) => {
      // skip the outlined word "About" under the navbar (top right, y < 160): it labelled
      // the old pill button, which the navbar no longer has
      if (d.g === "sparkle" && d.box[1] < 160 && d.box[0] > 900) return;
      // split each colour group by side so they can drift in from their own corner
      const side = d.box[0] < 720 ? "l" : "r";
      const key = d.g + "-" + side;
      if (!groups[key]) groups[key] = svg.appendChild(svgEl("g", { class: "deco deco--" + d.g, "data-side": side, "data-group": d.g }));
      groups[key].appendChild(svgEl("path", { d: d.d, fill: d.fill }));
    });
  }

  function heroIntro() {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo("[data-ab-photo]", { autoAlpha: 0, y: 70, scale: 0.94, filter: "blur(10px)" },
                                { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 1.3, ease: "expo.out", clearProps: "filter" }, 0.1)
      .fromTo(".deco--blob, .deco--blob-line", { autoAlpha: 0, x: (i, el) => el.dataset.side === "l" ? -120 : 120, y: (i, el) => el.dataset.side === "l" ? -80 : 80 },
                                               { autoAlpha: 1, x: 0, y: 0, duration: 1.6, ease: "expo.out", stagger: 0.08 }, 0)
      .fromTo(".deco--accent, .deco--sparkle", { autoAlpha: 0, scale: 0.3, transformOrigin: "50% 50%", rotate: -40 },
                                              { autoAlpha: 1, scale: 1, rotate: 0, duration: 1, ease: "back.out(2)", stagger: 0.1 }, 0.5)
      .fromTo(".deco--dot", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.05 }, 0.7)
      // orbit rings open up behind her, then her tools pop onto them
      .fromTo(".ab-hero__light, .ab-orbit", { autoAlpha: 0, scale: 0.8, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 1.2, ease: "expo.out", clearProps: "transform" }, 0.2)
      .fromTo(".page-about .nav", { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.8, clearProps: "transform" }, 0.6)
      .fromTo("[data-ab-eyebrow]", { autoAlpha: 0, letterSpacing: "0.3em" }, { autoAlpha: 1, letterSpacing: "0.04em", duration: 1 }, 0.8)
      .fromTo("[data-ab-title]", { autoAlpha: 1, yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: "expo.out" }, 0.9);

    // the handwritten note writes itself in
    const note = $("[data-ab-note]");
    if (note) {
      const chars = [];
      $$("span", note).forEach((line) => chars.push(...Core.splitChars(line)));
      tl.set(note, { autoAlpha: 1 }, 1.2)
        .fromTo(chars, { autoAlpha: 0, y: 6, rotate: -10 }, { autoAlpha: 1, y: 0, rotate: 0, duration: 0.25, stagger: 0.045, ease: "power2.out" }, 1.2);
    }

    // sparkles keep twinkling
    $$(".deco--sparkle path, .deco--accent path").forEach((p, i) => {
      gsap.to(p, { scale: 0.75, rotate: 18, transformOrigin: "50% 50%", duration: 1.6 + (i % 3) * 0.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2 + i * 0.3 });
    });
  }

  /* =======================================================
     HERO — "where she looks, her tools appear"
     She leans toward the left and her design tools glide in along the
     left orbit; she leans right and the front-end tools take the right
     orbit. Icons keep drifting slowly along their arc while visible.
     (A flat image can't move its eyes — the whole figure leans instead.)
     ======================================================= */
  function heroLook() {
    const stage = $("[data-ab-stage]");
    if (!stage) return;
    const figure = $("[data-ab-photo] img", stage);
    const R = 48, SPREAD = 25;                       // ring radius (% of stage), gap between icons (deg)
    const sides = [
      { items: $$('[data-orbit="design"] .ab-orbit__icon', stage), centre: 180, sign: 1, enter: 1, p: 0 },  // left arc
      { items: $$('[data-orbit="dev"] .ab-orbit__icon', stage),    centre: 0,   sign: -1, enter: -1, p: 0 }, // right arc
    ];
    const t0 = performance.now();
    const place = () => {
      const t = (performance.now() - t0) / 1000;
      const sway = Math.sin(t * 0.5) * 9;           // slow, continuous drift along the orbit
      sides.forEach((s) => {
        const n = s.items.length;
        s.items.forEach((el, i) => {
          const pi = gsap.utils.clamp(0, 1, s.p * 1.6 - i * 0.15);   // icons arrive one after another
          const a = (s.centre + s.sign * (i - (n - 1) / 2) * SPREAD + s.sign * sway + s.enter * (1 - pi) * 40) * Math.PI / 180;
          el.style.setProperty("--x", (50 + R * Math.cos(a)).toFixed(2) + "%");
          el.style.setProperty("--y", (50 + R * Math.sin(a)).toFixed(2) + "%");
          el.style.opacity = pi.toFixed(3);
          el.style.transform = "scale(" + (0.55 + 0.45 * pi).toFixed(3) + ")";
          el.style.visibility = pi > 0.01 ? "visible" : "hidden";
        });
      });
    };
    gsap.ticker.add(place);

    gsap.set(figure, { transformOrigin: "50% 100%" });
    const loop = gsap.timeline({ repeat: -1, delay: 1.8, defaults: { ease: "sine.inOut" } });
    loop
      // look left → design tools
      .to(figure, { rotation: -3, x: -6, duration: 1.2 }, 0)
      .to(sides[1], { p: 0, duration: 0.8, ease: "power2.in" }, 0)
      .to(sides[0], { p: 1, duration: 1.4, ease: "power2.out" }, 0.3)
      .to({}, { duration: 3 })
      // look right → front-end tools
      .to(figure, { rotation: 2.5, x: 6, duration: 1.2 })
      .to(sides[0], { p: 0, duration: 0.8, ease: "power2.in" }, "<")
      .to(sides[1], { p: 1, duration: 1.4, ease: "power2.out" }, "<0.3")
      .to({}, { duration: 3 });

    // only run while the hero is on screen
    ScrollTrigger.create({
      trigger: ".ab-hero", start: "top bottom", end: "bottom top",
      onToggle: (self) => { self.isActive ? loop.play() : loop.pause(); },
    });
  }

  function initHeroDepth() {
    // scroll: photo drifts slower than the page
    gsap.to("[data-ab-photo]", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".ab-hero", start: "top top", end: "bottom top", scrub: 0.6 } });
    if (!Core.finePointer) return;
    // pointer: decorations float at different depths
    const layers = [[".deco--blob, .deco--blob-line", 10], [".deco--accent", 22], [".deco--sparkle", 30], [".deco--dot", 16], ["[data-ab-note]", 14], [".ab-orbit__icons", 20], [".ab-orbit", 8]];
    const movers = layers.map(([sel, depth]) => ({ els: $$(sel), depth, x: [], y: [] }));
    movers.forEach((m) => m.els.forEach((el) => { m.x.push(gsap.quickTo(el, "x", { duration: 1, ease: "power3.out" })); m.y.push(gsap.quickTo(el, "y", { duration: 1, ease: "power3.out" })); }));
    $(".ab-hero").addEventListener("pointermove", (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      movers.forEach((m) => m.els.forEach((el, i) => { m.x[i](nx * m.depth); m.y[i](ny * m.depth); }));
    });
  }

  /* =======================================================
     ROAD — geometry
     ======================================================= */
  function buildRoad() {
    const stage = $("[data-road]");
    if (!stage || !DATA) return null;
    const R = DATA.road;
    $("[data-road-border]", stage).setAttribute("d", R.border);
    $("[data-road-body]", stage).setAttribute("d", R.road);
    $("[data-road-dashes]", stage).setAttribute("d", R.dashes);

    // smooth centre line through the lane-dash centres (Catmull-Rom → Bézier)
    const P = R.center;
    let d = `M${P[0][0]} ${P[0][1]}`;
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
    }
    const center = $("[data-road-center]", stage);
    center.setAttribute("d", d);
    const reveal = $("[data-road-reveal]", stage);
    reveal.setAttribute("d", d);
    const total = center.getTotalLength();

    // sample once so we can find where each milestone sits along the road
    const samples = [];
    for (let l = 0; l <= total; l += 3) { const p = center.getPointAtLength(l); samples.push([l, p.x, p.y]); }
    const lenAt = (x, y) => samples.reduce((best, s) => { const dd = (s[1] - x) ** 2 + (s[2] - y) ** 2; return dd < best[1] ? [s[0], dd] : best; }, [0, Infinity])[0];

    const layer = $("[data-road-layer]", stage);
    layer.setAttribute("aria-hidden", "true");
    const lines = $("[data-road-lines]", stage);
    const pt = (s) => s.split(",").map(Number);

    const milestones = $$("[data-road-list] li").map((li) => {
      const [bx, by] = pt(li.dataset.badge), [rx, ry] = pt(li.dataset.ring), [dx, dy] = pt(li.dataset.dot);
      const [tx, ty, align] = li.dataset.text.split(",");
      const pos = (el, x, y) => { el.style.left = `calc(${x} * var(--d))`; el.style.top = `calc(${y} * var(--d))`; return el; };

      const line = lines.appendChild(svgEl("line", { x1: dx, y1: dy, x2: bx, y2: by }));
      const dot = layer.appendChild(pos(Object.assign(document.createElement("span"), { className: "ms-dot" }), dx, dy));
      const ring = layer.appendChild(pos(Object.assign(document.createElement("span"), { className: "ms-ring" }), rx, ry));
      ring.innerHTML = `<img src="assets/about/milestones/${li.dataset.icon}.webp" width="98" height="98" alt="" loading="lazy">`;
      const badge = layer.appendChild(pos(Object.assign(document.createElement("span"), { className: "ms-badge", textContent: li.dataset.n }), bx, by));
      const text = layer.appendChild(document.createElement("div"));
      text.className = "ms-text ms-text--" + align;
      text.innerHTML = li.innerHTML;
      text.style.top = `calc(${ty} * var(--d))`;
      if (align === "r") text.style.right = `calc(${1440 - tx} * var(--d))`; else text.style.left = `calc(${tx} * var(--d))`;

      // small-screen list gets the icon too
      li.insertAdjacentHTML("afterbegin", `<img class="road__icon" src="assets/about/milestones/${li.dataset.icon}.webp" width="58" height="58" alt="" loading="lazy">`);
      // ys / ty: the milestone's vertical extent on the map (badge, icon circle, dot, text), for the camera
      return { line, dot, ring, badge, text, len: lenAt(dx, dy), ys: [by - 41, by + 41, ry - 51, ry + 51, dy], ty: +ty };
    });

    return { stage, center, reveal, total, milestones, marker: $("[data-road-marker]", stage) };
  }

  /* =======================================================
     ROAD — scroll drive: the road paints itself, the marker drives,
     each milestone opens as the marker reaches it
     ======================================================= */
  function animateRoad(R) {
    const { stage, center, reveal, total, milestones, marker } = R;
    reveal.style.strokeDasharray = total;
    reveal.style.strokeDashoffset = total;

    milestones.forEach((m) => {
      const len = m.line.getTotalLength();
      m.line.style.strokeDasharray = len; m.line.style.strokeDashoffset = len;
      gsap.set([m.ring, m.badge, m.dot], { scale: 0 });
      gsap.set(m.text, { autoAlpha: 0, y: 16 });
      m.tl = gsap.timeline({ paused: true })
        .to(m.dot, { scale: 1, duration: 0.35, ease: "back.out(3)" })
        .to(m.line, { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" }, 0.1)
        .to(m.ring, { scale: 1, duration: 0.6, ease: "back.out(2.2)" }, 0.3)
        .to(m.badge, { scale: 1, duration: 0.6, ease: "back.out(2.6)" }, 0.55)
        .to(m.text, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, 0.45);
      m.on = false;
    });

    // The map is taller than the screen and the road zig-zags between its top and bottom, so the roadmap is pinned
    // while the vehicle drives and a "camera" glides up and down with it. Each milestone opens only when the vehicle
    // reaches it (strictly 01 → 08), and the camera frames that milestone so it's on screen and readable.
    const view = document.createElement("div");
    view.className = "road__view";
    stage.parentNode.insertBefore(view, stage);
    view.appendChild(stage);

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const smooth = (u) => u * u * (3 - 2 * u);
    const NAV = 88;                       // the scrolled navbar (72px) plus a little air
    let k = 1, vh = 0, maxCam = 0, keys = [];
    const measure = () => {
      k = stage.clientWidth / 1440;
      vh = view.clientHeight;
      maxCam = Math.max(0, stage.offsetHeight - vh);
      // where the camera rests for each milestone: its whole block (badge, icon, dot, text) in view, pushed to the
      // edge away from where the road goes next (top-row points sit just under the navbar because the road then
      // heads down, bottom-row points sit at the bottom), so the story stays on screen as long as possible
      const blocks = milestones.map((m) => {
        const ys = [...m.ys, m.ty, m.ty + m.text.offsetHeight / k];
        return { top: Math.min(...ys) * k, bottom: Math.max(...ys) * k };
      });
      keys = milestones.map((m, i) => {
        const b = blocks[i], other = blocks[i + 1] || blocks[i - 1];
        const goesDown = (other.top + other.bottom) / 2 > (b.top + b.bottom) / 2;
        const cam = goesDown ? b.top - (NAV + 12) : b.bottom - (vh - 16);
        return { len: m.len, cam: clamp(cam, 0, maxCam) };
      });
    };
    // camera position for a point on the road: rests on the milestone just reached, then glides to the next one
    // (starting halfway there, so there's time to read it), always keeping the vehicle on screen
    const camAt = (len, vy) => {
      let cam;
      if (len <= keys[0].len) cam = keys[0].cam;
      else if (len >= keys[keys.length - 1].len) cam = keys[keys.length - 1].cam;
      else {
        const i = keys.findIndex((kf) => kf.len > len), a = keys[i - 1], b = keys[i];
        const u = clamp(((len - a.len) / (b.len - a.len) - 0.5) / 0.45, 0, 1);
        cam = a.cam + (b.cam - a.cam) * smooth(u);
      }
      cam = clamp(cam, vy - (vh - 34), vy - (NAV + 34));   // the vehicle (about 56px) stays fully on screen
      return clamp(cam, 0, maxCam);
    };

    // The vehicle never stops: it drives continuously, easing off a little as it passes each milestone
    // (like a car slowing past a viewpoint, so its story can be read) and picking up speed in between.
    // pace(len) = how much scrolling one bit of road takes; 1 is the cruising pace.
    // Where the road leaves a point's story on screen only briefly (right after 07 it drops straight down the
    // right edge), the vehicle eases off a little more there; it never stops.
    const EASE = 3, EASE_MAX = 5;
    milestones.forEach((m) => { m.ease = EASE; m.easeAt = m.len + total * 0.025; m.easeW = total * 0.04; });
    const pace = (l) => 1 + milestones.reduce((s, m) => s + m.ease * Math.exp(-(((l - m.easeAt) / m.easeW) ** 2)), 0);
    // table from road length to "trip" (accumulated pace), so a scroll position maps to a point on the road
    const N = 800, tripAt = [0];
    let trip = 0;
    const buildPace = () => {
      // how far the vehicle drives after each point while that point's text is still fully on screen
      const wins = milestones.map((m, i) => {
        const end = total, step = total / 400;
        let l = m.len;
        for (; l < end; l += step) {
          const p = center.getPointAtLength(l), top = m.ty * k - camAt(l, p.y * k);
          if (top < NAV - 16 || top + m.text.offsetHeight > vh - 8) break;
        }
        return Math.max(step, l - m.len);
      });
      const enough = total * 0.08;                          // a comfortable reading window, in road length
      milestones.forEach((m, i) => {
        m.ease = clamp(EASE * enough / wins[i], EASE, EASE_MAX);
        m.easeAt = m.len + wins[i] / 2;                       // slowest in the middle of its reading window
        m.easeW = Math.max(total * 0.03, wins[i] * 0.6);
      });
      for (let j = 1; j <= N; j++) tripAt[j] = tripAt[j - 1] + pace((j - 0.5) * total / N) * total / N;
      trip = tripAt[N];
    };
    const roadAt = (v) => {
      v = clamp(v, 0, trip);
      let lo = 0, hi = N;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (tripAt[mid] <= v) lo = mid; else hi = mid; }
      const f = (v - tripAt[lo]) / ((tripAt[hi] - tripAt[lo]) || 1);
      return (lo + f) * total / N;
    };

    const remeasure = () => { measure(); buildPace(); };
    const state = { p: 0 };                         // 0 → 1 over the whole drive
    const apply = () => {
      const len = roadAt(state.p * trip);
      reveal.style.strokeDashoffset = total - len;
      const p = center.getPointAtLength(clamp(len, 0, total));
      marker.style.transform = `translate(${p.x * k}px, ${p.y * k}px)`;
      marker.style.opacity = p.x < 10 || p.x > 1430 ? 0 : 1;
      if (keys.length) stage.style.transform = `translate3d(0, ${-camAt(len, p.y * k).toFixed(1)}px, 0)`;
      milestones.forEach((m) => {
        const hit = len >= m.len;
        if (hit === m.on) return;
        m.on = hit;
        if (hit) { m.dot.classList.remove("is-hit"); void m.dot.offsetWidth; m.dot.classList.add("is-hit"); }   // the dot pings
        hit ? m.tl.play() : m.tl.reverse();
      });
    };

    // desktop only (phones and tablets get the vertical list instead)
    gsap.matchMedia().add("(min-width: 1200px)", () => {
      remeasure();
      const drive = () => Math.round(stage.offsetHeight * 2);     // how much scrolling the whole drive takes
      ScrollTrigger.create({ trigger: view, start: "top top", end: () => "+=" + drive(), pin: true, invalidateOnRefresh: true, onRefresh: remeasure });
      // the road starts painting as the map comes up the screen, then keeps going while it's pinned
      gsap.to(state, {
        p: 1, ease: "none", onUpdate: apply,
        scrollTrigger: { trigger: view, start: "top 70%", end: () => "+=" + (drive() + innerHeight * 0.7), scrub: 0.8, invalidateOnRefresh: true },
      });
      apply();
      return () => { stage.style.transform = ""; };
    });
    addEventListener("resize", () => { remeasure(); apply(); });
  }

  function animateRoadList() {
    const list = $("[data-road-list]");
    if (!list || getComputedStyle($("[data-road]")).display !== "none") return;
    const bar = list.appendChild(Object.assign(document.createElement("span"), { className: "road__progress" }));
    bar.setAttribute("aria-hidden", "true");
    gsap.fromTo(bar, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: list, start: "top 70%", end: "bottom 70%", scrub: 0.5 } });
    $$("li", list).forEach((li) => {
      gsap.fromTo(li, { autoAlpha: 0, x: 30 }, { autoAlpha: 1, x: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: li, start: "top 85%", once: true } });
    });
  }

  /* =======================================================
     Photo strips — endless drift that speeds up with your scroll,
     drag to explore, images glide inside their frames
     ======================================================= */
  function initMarquee(strip) {
    const track = $("[data-marquee-track]", strip);
    const base = parseFloat(strip.dataset.speed) || 0.4;
    const originals = Array.from(track.children);
    let setW = track.scrollWidth;
    while (track.scrollWidth < setW + innerWidth * 1.2) {
      originals.forEach((n) => { const c = n.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c); });
    }
    const frames = $$(".frame", track);
    let x = base < 0 ? -setW : 0, vx = 0, hover = 0, dragging = false, startX = 0, startPos = 0, lastX = 0, active = false;

    ScrollTrigger.create({ trigger: strip, start: "top bottom", end: "bottom top", onToggle: (s) => (active = s.isActive) });
    addEventListener("resize", () => { setW = originals.reduce((w, n) => w + n.getBoundingClientRect().width, 0) + parseFloat(getComputedStyle(track).columnGap || 0) * originals.length; });

    if (Core.finePointer) {
      strip.addEventListener("pointerenter", () => (hover = 1));
      strip.addEventListener("pointerleave", () => (hover = 0));
    }
    strip.addEventListener("pointerdown", (e) => {
      dragging = true; startX = lastX = e.clientX; startPos = x; vx = 0;
      strip.classList.add("is-dragging"); strip.setPointerCapture(e.pointerId);
    });
    strip.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      x = startPos + (e.clientX - startX);
      vx = e.clientX - lastX; lastX = e.clientX;
    });
    const end = () => { dragging = false; strip.classList.remove("is-dragging"); };
    strip.addEventListener("pointerup", end);
    strip.addEventListener("pointercancel", end);

    let speedMul = 1;
    gsap.ticker.add((t, dt) => {
      if (!active) return;
      const f = dt / 16.67;
      const scrollBoost = Core.lenis ? Math.min(Math.abs(Core.lenis.velocity) * 0.06, 4) : 0;
      speedMul += ((hover ? 0.15 : 1 + scrollBoost) - speedMul) * 0.08 * f;
      if (!dragging) { x -= base * speedMul * f; x += vx; vx *= 0.92; }
      x = gsap.utils.wrap(-setW, 0, x);
      track.style.transform = `translate3d(${x}px,0,0)`;
      const mid = innerWidth / 2;
      for (const fr of frames) {
        const r = fr.getBoundingClientRect();
        if (r.right < -50 || r.left > innerWidth + 50) continue;
        fr.style.setProperty("--px", (((r.left + r.width / 2 - mid) / innerWidth) * -26).toFixed(1) + "px");
      }
    });

    // frames rise in once
    gsap.fromTo(strip, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: strip, start: "top 90%", once: true } });
  }

  // "Little Things": a frame with data-video plays its clip on hover / tap
  function initVideos() {
    $$("[data-video]").forEach((fr) => {
      const src = fr.dataset.video;
      if (!src) return;
      fr.dataset.cursor = "play";
      let v;
      const play = () => {
        if (!v) { v = Object.assign(document.createElement("video"), { src, muted: true, loop: true, playsInline: true, preload: "auto" }); fr.appendChild(v); }
        v.play().then(() => fr.classList.add("is-playing")).catch(() => {});
      };
      const stop = () => { if (v) { v.pause(); fr.classList.remove("is-playing"); } };
      fr.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && play());
      fr.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && stop());
      fr.addEventListener("click", () => (fr.classList.contains("is-playing") ? stop() : play()));
    });
  }

  /* =======================================================
     Instagram showcase — posts slide through the phone as you scroll
     ======================================================= */
  function buildInsta() {
    const box = $("[data-insta]");
    if (!box) return null;
    const track = $("[data-insta-track]", box), posts = $$(".post", track);
    const count = $("[data-insta-count]", box), tag = $("[data-insta-tag]", box);
    const pad = (n) => String(n).padStart(2, "0");
    posts.forEach((p) => { p.loading = "eager"; });   // off-screen slides would otherwise never load
    let i = 0, timer = null;
    // thumbnails + arrows under the phone, tap to enlarge; posts only change when the visitor chooses
    const V = buildInstaV2(box, posts);
    const go = (n) => {
      i = (n + posts.length) % posts.length;
      track.style.transform = `translateX(${-100 * i}%)`;
      count.textContent = `${pad(i + 1)} / ${pad(posts.length)}`;
      tag.textContent = posts[i].alt;
      if (V) V.update(i);
    };
    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => {};   // no auto-slide: posts change only when the visitor chooses
    if (V) V.bind(go, () => i);
    $("[data-insta-prev]", box).addEventListener("click", () => { stop(); go(i - 1); });
    $("[data-insta-next]", box).addEventListener("click", () => { stop(); go(i + 1); });
    let x0 = null;
    const screen = track.parentElement;
    screen.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
    screen.addEventListener("pointerup", (e) => {
      if (x0 === null) return; const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { stop(); go(i + (dx < 0 ? 1 : -1)); }
      else if (V && Math.abs(dx) < 8) V.enlarge();   // a tap opens the post large
    });
    box.addEventListener("mouseenter", stop);
    box.addEventListener("mouseleave", start);
    go(0);
    return { box, start, stop };
  }

  /* Instagram showcase controls: thumbnails and arrows under the phone, plus a large viewer */
  function buildInstaV2(box, posts) {
    box.classList.add("insta--v2");
    const phone = $(".insta__phone", box), nav = $(".insta__nav", box), screen = $(".insta__screen", box);
    const media = document.createElement("div");
    media.className = "insta__media";
    phone.before(media);
    media.appendChild(phone);
    // arrows sit right under the phone, with the counter and the post's name between them
    const count = $("[data-insta-count]", nav);
    const now = document.createElement("div");
    now.className = "insta__now";
    count.replaceWith(now);
    now.append(count);
    const cap = document.createElement("span");
    cap.className = "insta__caption";
    now.append(cap);
    media.appendChild(nav);
    const thumbs = document.createElement("div");
    thumbs.className = "insta__thumbs";
    thumbs.setAttribute("role", "group");
    thumbs.setAttribute("aria-label", "Choose a post");
    thumbs.innerHTML = posts.map((p, k) => `<button type="button" class="insta__thumb" aria-label="Show post ${k + 1}: ${p.alt}"><img src="${p.getAttribute("src")}" alt="" width="76" height="101" loading="lazy" /></button>`).join("");
    media.appendChild(thumbs);
    const hint = document.createElement("p");
    hint.className = "insta__hint";
    hint.textContent = Core.finePointer ? "Click the post to see it larger" : "Tap the post to see it larger";
    media.appendChild(hint);
    const tbtns = $$(".insta__thumb", thumbs);
    screen.setAttribute("role", "button");
    screen.setAttribute("tabindex", "0");
    screen.setAttribute("aria-label", "See this post larger");
    screen.dataset.cursor = "view";

    // the large viewer
    const lb = document.createElement("div");
    lb.className = "ilb";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Brand and social design posts");
    const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    lb.innerHTML = `<button class="ilb__close" type="button" aria-label="Close">${icon("M6 6l12 12M18 6 6 18")}</button>
      <button class="ilb__arrow ilb__arrow--prev" type="button" aria-label="Previous post">${icon("M18 12H6m5-5-5 5 5 5")}</button>
      <figure class="ilb__fig"><img class="ilb__img" alt="" /><figcaption class="ilb__cap"><span class="ilb__count"></span><span class="ilb__name"></span></figcaption></figure>
      <button class="ilb__arrow ilb__arrow--next" type="button" aria-label="Next post">${icon("M6 12h12m-5-5 5 5-5 5")}</button>`;
    document.body.appendChild(lb);
    const img = $(".ilb__img", lb), lbCount = $(".ilb__count", lb), lbName = $(".ilb__name", lb);
    const pad = (n) => String(n).padStart(2, "0");
    let go = null, cur = () => 0, last = null;
    const M = (window.Core && Core.modal) || { open() {}, closed() {} };
    const fill = (k) => { img.src = posts[k].getAttribute("src"); img.alt = posts[k].alt; lbCount.textContent = `${pad(k + 1)} / ${pad(posts.length)}`; lbName.textContent = posts[k].alt; };
    const isOpen = () => lb.classList.contains("is-open");
    const close = () => {
      if (!isOpen()) return;
      M.closed("insta-lb");
      lb.classList.remove("is-open");
      document.documentElement.classList.remove("ilb-lock");
      Core.lenis && Core.lenis.start();
      last && last.focus && last.focus();
    };
    const open = () => {
      last = document.activeElement;
      fill(cur());
      lb.classList.add("is-open");
      document.documentElement.classList.add("ilb-lock");
      Core.lenis && Core.lenis.stop();
      $(".ilb__close", lb).focus();
      M.open("insta-lb", close);
    };
    const step = (d) => { go(cur() + d); fill(cur()); };
    $(".ilb__close", lb).addEventListener("click", close);
    $(".ilb__arrow--prev", lb).addEventListener("click", () => step(-1));
    $(".ilb__arrow--next", lb).addEventListener("click", () => step(1));
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    // swipe inside the viewer
    let sx = null;
    lb.addEventListener("pointerdown", (e) => { sx = e.clientX; });
    lb.addEventListener("pointerup", (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); });
    document.addEventListener("keydown", (e) => {
      if (!isOpen()) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Tab") {
        const f = $$("button", lb);
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    screen.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });

    return {
      update(k) {
        cap.textContent = posts[k].alt;
        tbtns.forEach((b, n) => { b.classList.toggle("is-on", n === k); if (n === k) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
        const t = tbtns[k];
        if (t && thumbs.scrollWidth > thumbs.clientWidth) thumbs.scrollTo({ left: t.offsetLeft - thumbs.clientWidth / 2 + t.offsetWidth / 2, behavior: "smooth" });
      },
      bind(g, c) { go = g; cur = c; tbtns.forEach((b, n) => b.addEventListener("click", () => go(n))); },
      enlarge: open,
    };
  }

  function animateInsta(I) {
    gsap.fromTo(".insta__phone", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: I.box, start: "top 85%", once: true } });
    ScrollTrigger.create({ trigger: I.box, start: "top bottom", end: "bottom top", onToggle: (s) => (s.isActive ? I.start() : I.stop()) });
  }

  function initQuote() {
    const spark = $(".quote__spark");
    if (!spark) return;
    gsap.fromTo(spark, { autoAlpha: 0, scale: 0.2, rotate: -60 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1, ease: "back.out(2.5)", scrollTrigger: { trigger: ".quote", start: "top 85%", once: true } });
    gsap.to(spark, { rotate: 14, scale: 0.88, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1, transformOrigin: "50% 50%" });
  }
})();

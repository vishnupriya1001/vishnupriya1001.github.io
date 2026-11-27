/* Case study helpers — phase tabs (Period Wellness App). */
(function () {
  "use strict";
  const Core = window.Core || {};
  const motion = !!Core.motion;
  const finePointer = !!Core.finePointer;
  document.querySelectorAll("[data-phases]").forEach((box) => {
    const tabs = [...box.querySelectorAll("[data-phase-tab]")];
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        box.querySelector(`[data-phase-panel="${t.dataset.phaseTab}"]`).hidden = !on;
      });
      focus && tab.focus();
    };
    tabs.forEach((t, i) => {
      t.tabIndex = i === 0 ? 0 : -1;
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    // all phase screens load up front so switching is instant
    box.querySelectorAll("img[loading]").forEach((img) => (img.loading = "eager"));
  });

  /* before / after slider — the old screenshot sits on top, clipped from the right */
  document.querySelectorAll("[data-compare]").forEach((box) => {
    const old = box.querySelector("[data-compare-old]");
    const handle = box.querySelector("[data-compare-handle]");
    const range = box.querySelector("[data-compare-range]");
    const set = (v) => {
      v = Math.max(0, Math.min(100, v));
      old.style.clipPath = `inset(0 ${100 - v}% 0 0)`;
      handle.style.left = v + "%";
      range.value = v;
    };
    range.addEventListener("input", () => set(+range.value));
    set(50);
  });

  /* case study sign-off — the cursor buddy waves hello and a dotted
     prototype link points to the next story */
  document.querySelectorAll("[data-signoff]").forEach((box) => {
    const stage = box.querySelector("[data-so-stage]");
    const buddy = box.querySelector("[data-so-buddy]");
    const svgEl = buddy.querySelector(".cbuddy__svg");
    const pupils = buddy.querySelector("[data-so-pupils]");
    const next = box.querySelector("[data-so-next]");
    const tag = box.querySelector("[data-so-tag]");
    let done = false;

    // JS positions the buddy relative to the stage
    buddy.style.left = "0px"; buddy.style.top = "0px";
    const rel = (el) => { const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); return { l: r.left - s.left, t: r.top - s.top, r: r.right - s.left, b: r.bottom - s.top, h: r.height }; };
    const place = (p) => window.gsap ? gsap.set(buddy, { x: p.x, y: p.y }) : (buddy.style.transform = `translate(${p.x}px, ${p.y}px)`);

    // say hi: a double-click spin and a burst of tiny selection frames
    buddy.addEventListener("click", () => {
      buddy.classList.remove("is-pop"); void buddy.offsetWidth; buddy.classList.add("is-pop");
      if (motion) gsap.fromTo(svgEl, { rotate: 0 }, { rotate: 360, duration: .7, ease: "back.out(1.5)", transformOrigin: "40% 45%", overwrite: "auto" });
      clearTimeout(buddy._t); buddy._t = setTimeout(() => buddy.classList.remove("is-pop"), 900);
    });
    // the eyes follow the mouse
    if (finePointer) addEventListener("mousemove", (e) => {
      const r = buddy.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const dx = e.clientX - (r.left + r.width * .38), dy = e.clientY - (r.top + r.height * .42), d = Math.hypot(dx, dy) || 1;
      pupils.setAttribute("transform", `translate(${(dx / d * 1.6).toFixed(2)} ${(dy / d * 1.6).toFixed(2)})`);
    }, { passive: true });
    /* ---- the ending: the buddy waves from the top, and a dotted prototype
       link draws itself down to the next-story button ---- */
    {
      box.classList.add("signoff--v2");
      const wPath = box.querySelector("[data-so-wire-path]"), wMask = box.querySelector("[data-so-wire-mask]"), wHead = box.querySelector("[data-so-wire-head]");
      const eyebrow = box.querySelector(".signoff__eyebrow");
      const actions = box.querySelector(".signoff__actions");
      const top = () => ({ x: stage.clientWidth / 2 - buddy.offsetWidth * .42, y: 6 });
      const drawWire = () => {
        const p = top(), n = rel(next);
        const sx = p.x + buddy.offsetWidth * .5, sy = p.y + buddy.offsetHeight * 1.05;
        // phones: land on the button's left side so the arrow stays clear of the centred UP NEXT label
        const narrow = stage.clientWidth < 520;
        const ex = narrow ? n.l + 24 : n.l + (n.r - n.l) / 2, ey = n.t - 10;
        const swing = Math.min(170, stage.clientWidth * .3);   // sweep out to the left, around the UP NEXT label
        const d = `M${sx} ${sy} C ${sx - swing} ${sy + 4}, ${ex - swing * .55} ${ey - 46}, ${ex} ${ey}`;
        wPath.setAttribute("d", d); wMask.setAttribute("d", d);
        wHead.setAttribute("d", `M${ex - 7} ${ey - 9} L${ex} ${ey} L${ex + 8} ${ey - 8}`);
        return wMask.getTotalLength();
      };
      let drawn = !motion;   // with animations off the link is simply shown
      const layout = () => {
        place(top());
        const len = drawWire();
        // until the link has drawn itself, keep it hidden at its current length
        if (!drawn) gsap.set(wMask, { strokeDasharray: len, strokeDashoffset: len });
      };
      // the page keeps settling after load (fonts, images), so re-measure whenever the stage changes
      addEventListener("resize", layout);
      addEventListener("load", layout);
      if (document.fonts) document.fonts.ready.then(layout);
      if (window.ResizeObserver) new ResizeObserver(layout).observe(stage);
      requestAnimationFrame(() => {
        layout();
        if (!motion) return;
        gsap.set(buddy, { opacity: 0, scale: .3, transformOrigin: "40% 40%" });
        ScrollTrigger.create({
          trigger: box, start: "top 72%", once: true,
          onEnter: () => gsap.timeline({ onStart: layout })
            .to(buddy, { opacity: 1, scale: 1, duration: .7, ease: "back.out(2.2)" })
            .to(buddy, { rotate: -10, duration: .18, yoyo: true, repeat: 1, ease: "sine.inOut" })   // a little hello nod
            .to(tag, { scale: 1, duration: .45, ease: "back.out(2.4)" }, "-=.2")
            .to(eyebrow, { opacity: 1, y: 0, duration: .5, ease: "power3.out" }, "-=.1")
            .to(actions, { opacity: 1, y: 0, duration: .5, ease: "power3.out" }, "-=.35")
            .add(() => { layout(); drawn = true; })                                                // measure once the buttons have settled
            .to(wMask, { strokeDashoffset: 0, duration: 1, ease: "power2.inOut" })                   // the link draws itself
            .add(() => gsap.set(wMask, { strokeDasharray: "none" }))   // fully drawn: later resizes just redraw the shape
            .to(wHead, { opacity: .7, duration: .2 })
            .to(next, { scale: 1.06, duration: .16, yoyo: true, repeat: 1, ease: "power2.out" }, "-=.1")
            .add(() => { done = true; gsap.to(svgEl, { y: -5, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: -1 }); }),
        });
      });
    }
  });
})();

/* ---- chapter bar: where you are, jump to a chapter, reading progress ---- */
(function () {
  "use strict";
  const toc = document.querySelector(".cs-toc");
  const end = document.querySelector(".cs-end");
  const nav = document.querySelector("[data-nav]");
  if (!toc || !end) return;
  const chapters = [...toc.querySelectorAll("a[href^='#']")]
    .map((a) => ({ name: a.textContent.trim(), id: a.getAttribute("href"), el: document.querySelector(a.getAttribute("href")) }))
    .filter((c) => c.el);
  if (chapters.length < 2) return;

  const bar = document.createElement("nav");
  bar.className = "chbar";
  bar.setAttribute("aria-label", "Case study chapters");
  bar.innerHTML = `<div class="chbar__inner">
      <button class="chbar__toggle" type="button" aria-expanded="false"><span data-ch-name></span><small data-ch-count></small>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class="chbar__list">${chapters.map((c) => `<a class="chbar__link" href="${c.id}">${c.name}</a>`).join("")}</div>
    </div><span class="chbar__progress" aria-hidden="true"></span>`;
  document.body.appendChild(bar);
  const links = [...bar.querySelectorAll(".chbar__link")];
  const toggle = bar.querySelector(".chbar__toggle");
  const nameEl = bar.querySelector("[data-ch-name]"), countEl = bar.querySelector("[data-ch-count]");
  const setOpen = (on) => { bar.classList.toggle("is-open", on); toggle.setAttribute("aria-expanded", on ? "true" : "false"); };

  const offset = () => (nav ? nav.offsetHeight : 0) + bar.offsetHeight + 8;
  const go = (c) => {
    const lenis = window.Core && Core.lenis;
    if (lenis) lenis.scrollTo(c.el, { offset: -offset() + 8, duration: 1.2 });
    else scrollTo({ top: c.el.getBoundingClientRect().top + scrollY - offset() + 8, behavior: "smooth" });
  };
  links.forEach((a, i) => a.addEventListener("click", (e) => { e.preventDefault(); setOpen(false); go(chapters[i]); }));
  // the hero chapter links land below the bar too
  toc.querySelectorAll("a[href^='#']").forEach((a, i) => a.addEventListener("click", (e) => {
    if (!chapters[i]) return; e.preventDefault(); e.stopImmediatePropagation(); go(chapters[i]);
  }, true));
  toggle.addEventListener("click", () => setOpen(!bar.classList.contains("is-open")));
  document.addEventListener("click", (e) => { if (!bar.contains(e.target)) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && bar.classList.contains("is-open")) { setOpen(false); toggle.focus(); } });

  let ticking = false, current = -1;
  const update = () => {
    ticking = false;
    const navH = nav ? nav.offsetHeight : 0;
    bar.style.setProperty("--chbar-top", navH + "px");
    const startY = toc.getBoundingClientRect().bottom + scrollY;
    const endY = end.getBoundingClientRect().top + scrollY - innerHeight * .6;
    const y = scrollY + navH;
    const on = y > startY && y < endY + innerHeight * .6;
    bar.classList.toggle("is-on", on);
    if (!on) setOpen(false);
    bar.style.setProperty("--p", Math.max(0, Math.min(1, (scrollY - (startY - innerHeight * .5)) / (endY - startY + innerHeight * .5))).toFixed(4));
    const line = navH + bar.offsetHeight + innerHeight * .25;
    let idx = 0;
    chapters.forEach((c, i) => { if (c.el.getBoundingClientRect().top <= line) idx = i; });
    if (idx !== current) {
      current = idx;
      links.forEach((a, i) => { a.classList.toggle("is-active", i === idx); i === idx ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
      nameEl.textContent = chapters[idx].name;
      countEl.textContent = `${idx + 1} of ${chapters.length}`;
    }
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  update();
})();

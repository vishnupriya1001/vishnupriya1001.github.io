/* =========================================================
   Core — shared motion + interactions for every page
   ========================================================= */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const SITE = window.SITE || {};
  const reduceMotion = root.classList.contains("reduced-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const motion = !reduceMotion && typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  window.__motionStarted = true;
  if (!motion) root.classList.remove("js-motion", "is-arriving");

  const Core = (window.Core = { motion, reduceMotion, finePointer, $, $$, lenis: null, arrivalDelay: 0 });

  /* Full-screen popups (screen gallery, Let's talk) get their own history step,
     so the browser / phone Back button closes the popup instead of leaving the page. */
  const modalStack = [];
  let skipPop = 0;
  Core.modal = {
    // a popup opened: add a history step that Back can undo
    open(name, close) {
      modalStack.push({ name, close });
      history.pushState({ vpModal: modalStack.length }, "");
    },
    // a popup closed by its own button / Esc: remove its history step (and any nested one)
    closed(name) {
      const i = modalStack.findIndex((m) => m.name === name);
      if (i < 0) return;
      const n = modalStack.length - i;
      modalStack.length = i;
      skipPop++;
      history.go(-n);
    },
  };
  addEventListener("popstate", (e) => {
    if (skipPop) { skipPop--; return; }
    const depth = (e.state && e.state.vpModal) || 0;
    while (modalStack.length > depth) modalStack.pop().close();
  });

  // ---------- always on ----------
  applyConfig();
  initNav();
  initCopyEmail();
  $$("[data-drag-track]").forEach(initDragTrack);

  if (!motion) return;

  gsap.registerPlugin(ScrollTrigger);
  initLenis();
  initTransition();
  if (finePointer) { initCursor(); initMagnetic(); }

  // reveals run after fonts so line-splitting measures the real text
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    initReveals();
    initParallax();
    ScrollTrigger.refresh();
  });

  /* =======================================================
     Config → DOM
     ======================================================= */
  function applyConfig() {
    const social = SITE.social || {};
    $$("[data-social]").forEach((a) => {
      const url = social[a.dataset.social];
      if (url) a.href = url;
      else { a.removeAttribute("target"); a.addEventListener("click", (e) => e.preventDefault()); a.title = "Link coming soon"; }
    });
    if (SITE.email) $$("[data-copy]").forEach((b) => { b.dataset.copy = SITE.email; const l = $("[data-copy-label]", b); if (l) l.textContent = SITE.email; });
  }

  /* =======================================================
     Smooth scroll
     ======================================================= */
  function initLenis() {
    if (typeof window.Lenis === "undefined") return;
    const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    Core.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    // in-page anchors glide instead of jumping
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (id.length < 2) return;
        if (a.hasAttribute("data-talk") || a.hasAttribute("data-gallery-open")) return;   // these open popups instead
        const target = $(id);
        if (!target) return;
        e.preventDefault();
        // keep the target clear of the always-visible nav
        const navH = ($("[data-nav]") || {}).offsetHeight || 0;
        lenis.scrollTo(target, { offset: id === "#contact" ? -window.innerHeight * 0.35 : -Math.max(40, navH), duration: 1.4 });
      });
    });

    // arriving from another page with #work / #skills: land just below the nav
    if (location.hash.length > 1) {
      let target = null;
      try { target = $(location.hash); } catch (err) {}
      if (target) {
        const go = () => {
          const navH = ($("[data-nav]") || {}).offsetHeight || 0;
          lenis.scrollTo(target, { offset: -Math.max(40, navH), immediate: true, force: true });
          ScrollTrigger.refresh();
        };
        addEventListener("load", () => setTimeout(go, 60), { once: true });
      }
    }
  }

  /* =======================================================
     Nav — fixed at the top, always visible
     ======================================================= */
  function initNav() {
    const nav = $("[data-nav]");
    if (!nav) return;
    // The nav stays fixed at the top the whole time; scrolling only switches it
    // to its compact state (shorter bar, soft cream backdrop) after the first 40px.
    let ticking = false;
    const update = () => {
      nav.classList.toggle("is-scrolled", scrollY > 40);
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
    initNavLinks(nav);
  }

  /* Toolbar links: a selection frame follows the hovered link and rests on the
     section in view. On small screens the same list becomes a dropdown sheet. */
  function initNavLinks(nav) {
    const list = $("[data-nav-links]", nav);
    if (!list) return;
    const frame = $(".nav__frame", list);
    const links = $$("a", list).filter((a) => !a.classList.contains("nav__sheet-cta"));
    let active = null, hovered = null;
    // the link for the page you're on (aria-current="page") stays selected
    // (data-nav-current marks the section a page belongs to, e.g. Resume sits under About)
    const pageLink = links.find((a) => a.getAttribute("aria-current") === "page" || a.hasAttribute("data-nav-current")) || null;
    if (pageLink) pageLink.classList.add("is-active");

    const place = (a) => {
      if (!frame) return;
      if (!a) { frame.classList.remove("is-on"); return; }
      const wasOff = !frame.classList.contains("is-on");
      frame.classList.toggle("is-instant", wasOff);   // appear in place, then glide
      frame.style.setProperty("--fx", a.offsetLeft + "px");
      frame.style.setProperty("--fy", a.offsetTop + "px");
      frame.style.setProperty("--fw", a.offsetWidth + "px");
      frame.style.setProperty("--fh", a.offsetHeight + "px");
      frame.classList.add("is-on");
      if (wasOff) requestAnimationFrame(() => requestAnimationFrame(() => frame.classList.remove("is-instant")));
    };
    const refresh = () => place(hovered || active || pageLink);

    links.forEach((a) => {
      a.addEventListener("pointerenter", () => { hovered = a; refresh(); });
      a.addEventListener("focus", () => { hovered = a; refresh(); });
      a.addEventListener("blur", () => { hovered = null; refresh(); });
    });
    list.addEventListener("pointerleave", () => { hovered = null; refresh(); });

    // Scroll-spy for in-page links (#work, #skills)
    // in-page links track their own #section; links to other pages (About) can
    // name the section that represents them here with data-spy="#about"
    const targets = links
      .map((a) => {
        const sel = a.dataset.spy || (a.hash && a.pathname === location.pathname ? a.hash : null);
        return { a, el: sel ? document.querySelector(sel) : null };
      })
      .filter((t) => t.el && t.a !== pageLink);
    if (targets.length && "IntersectionObserver" in window) {
      const seen = new Map();
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => seen.set(e.target, e.isIntersecting));
        const hit = targets.find((t) => seen.get(t.el));
        const next = hit ? hit.a : null;
        if (next === active) return;
        if (active) { active.classList.remove("is-active"); active.removeAttribute("aria-current"); }
        active = next;
        if (active) { active.classList.add("is-active"); active.setAttribute("aria-current", "location"); }
        refresh();
      }, { rootMargin: "-45% 0px -45% 0px" });
      targets.forEach((t) => io.observe(t.el));
    }
    addEventListener("resize", refresh);
    if (document.fonts) document.fonts.ready.then(refresh);

    // Mobile menu
    const btn = $("[data-nav-menu]", nav);
    if (!btn) return;
    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.querySelector(".sr-only").textContent = open ? "Close menu" : "Menu";
    };
    btn.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    list.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    // outside the nav, or on its dimmed backdrop (the nav element itself)
    document.addEventListener("click", (e) => { if (!nav.contains(e.target) || e.target === nav) setOpen(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); btn.focus(); }
    });
    matchMedia("(min-width: 721px)").addEventListener("change", (m) => { if (m.matches) setOpen(false); });
  }

  /* =======================================================
     Page transition: her V-logo animation (the same one as the homepage opening).
     Leaving: the dotted canvas fades in and the logo draws itself (frame, orange corners,
     the V, her name), her cursor clicks it, then the next page loads.
     Arriving: the finished logo is already on screen and the canvas lifts away
     (on the homepage, home.js flies the frame into the hero, exactly like the opening).
     ======================================================= */
  function initTransition() {
    const intro = $("[data-intro]");
    if (!intro) return;
    const q = (s) => intro.querySelector(s);
    const P = Core.introParts = {
      intro, frame: q("[data-intro-frame]"), line: q("[data-intro-line]"), hs: $$("[data-intro-h]", intro),
      v: q("[data-intro-v]"), vPath: q("[data-intro-v] path"), cur: q("[data-intro-cursor]"), name: q("[data-intro-name]"), bg: q("[data-intro-bg]"),
    };
    const parts = () => [intro, P.frame, P.line, ...P.hs, P.v, P.vPath, P.cur, P.name, P.bg];

    // the drawing itself, added to a timeline from time `at` (f0 = the centred frame's box); ends with the click at at+1.6 s
    Core.introDraw = (tl, f0, at = 0) => {
      gsap.set(P.hs, { width: Math.round(f0.width * .13), height: Math.round(f0.width * .13) });   // fixed squares, so they don't stretch with the frame
      gsap.set(P.cur, { left: 0, top: 0, x: f0.right - 2 + 70, y: f0.bottom - 2 + 60 });
      return tl.to(P.line, { clipPath: "inset(0% 0% 0% 0%)", duration: .55, ease: "power2.inOut" }, at + .15)
        .to(P.hs, { scale: 1, duration: .32, stagger: .06, ease: "back.out(2.4)" }, at + .45)
        .to(P.vPath, { strokeDashoffset: 0, duration: .45, ease: "power2.inOut" }, at + .55)
        .to(P.name, { opacity: 1, y: -6, duration: .5 }, at + .8)
        .to(P.cur, { opacity: 1, x: f0.right - 2, y: f0.bottom - 2, duration: .55 }, at + .85)
        .to(P.cur, { scale: .82, duration: .09, yoyo: true, repeat: 1, ease: "power1.inOut", transformOrigin: "0 0" }, at + 1.42);
    };
    // back to the untouched, hidden logo
    // (inline styles and GSAP's cached transforms go completely: a left-over transform would double the CSS centring)
    Core.introReset = () => {
      gsap.killTweensOf(parts());
      parts().forEach((el) => { el.removeAttribute("style"); delete el._gsap; });
      root.classList.remove("intro-on");
    };

    // arriving on a page (not the homepage hero): the finished logo fades, then the canvas lifts off the page
    Core.introArrive = () => {
      const c = P.cur.getBoundingClientRect();
      // hold the finished logo in inline styles, so swapping the arriving class for "intro-on" changes nothing on screen
      gsap.set(P.line, { clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(P.hs, { scale: 1 });
      gsap.set(P.vPath, { strokeDashoffset: 0 });
      gsap.set(P.name, { opacity: 1, y: -6 });
      gsap.set(P.cur, { opacity: 1, left: 0, top: 0, x: c.left, y: c.top });
      root.classList.add("intro-on");
      root.classList.remove("is-arriving");
      gsap.timeline({ onComplete: Core.introReset })
        .to([P.v, P.name], { opacity: 0, duration: .2, ease: "power1.out" }, .05)
        .to(intro, { opacity: 0, duration: .45, ease: "power1.inOut" }, .2);
    };

    if (root.classList.contains("is-arriving")) {
      Core.arrivalDelay = 0.35;
      try { sessionStorage.removeItem("pt"); } catch (e) {}
      if (!root.classList.contains("has-intro")) Core.introArrive();   // the homepage hero does its own hand-off
    }

    let leaving = false;
    const leave = (href) => {
      if (leaving) return;
      leaving = true;
      try { sessionStorage.setItem("pt", "1"); } catch (err) {}
      Core.introReset();
      root.classList.add("intro-on");
      if (Core.lenis) Core.lenis.stop();
      const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: () => { location.href = href; } });
      tl.fromTo(P.bg, { opacity: 0 }, { opacity: 1, duration: .3, ease: "power1.out" }, 0);
      Core.introDraw(tl, P.frame.getBoundingClientRect(), .1);
      tl.to({}, { duration: .12 });   // a beat after the click, then the next page
      tl.timeScale(1.5);               // the same animation, a little quicker, so moving between pages stays snappy
    };
    $$("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || a.target === "_blank" || /^(mailto:|tel:|https?:)/.test(href)) return;
      if (a.hasAttribute("data-gallery-open")) return;   // opens the screen gallery instead of leaving the page
      if (!/\.html(#.*)?$/.test(href)) return;
      a.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        leave(href);
      });
    });
    // returning with the back button from bfcache: make sure the logo screen is gone
    addEventListener("pageshow", (e) => {
      if (!e.persisted) return;
      leaving = false;
      Core.introReset();
      root.classList.remove("is-arriving", "has-intro");
      if (Core.lenis) Core.lenis.start();
    });
  }

  /* =======================================================
     Custom cursor (desktop only)
     ======================================================= */
  function initCursor() {
    const el = $("[data-cursor-el]");
    if (!el) return;
    const label = $(".cursor__label", el);
    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
    const labels = { view: "View", case: "Read\ncase study",copy: "Copy", drag: "Drag", play: "Play" };
    addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); el.classList.add("is-on"); }, { passive: true });
    document.addEventListener("pointerleave", () => el.classList.remove("is-on"));
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor], a, button, [data-clickable] .avatar__frame");
      el.classList.remove("is-link", "is-label", "is-wide");
      if (!t) return;
      const kind = t.dataset ? t.dataset.cursor : null;
      if (kind && labels[kind]) { label.textContent = labels[kind]; el.classList.add("is-label"); el.classList.toggle("is-wide", labels[kind].length > 8); }
      else el.classList.add("is-link");
    });
  }

  /* =======================================================
     Magnetic buttons
     ======================================================= */
  function initMagnetic() {
    $$(".btn:not(.card__btn)").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + "px");
        b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", () => { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
  }

  /* =======================================================
     Drag-to-scroll tracks (mouse); touch uses native swipe
     ======================================================= */
  function initDragTrack(track) {
    let down = false, startX = 0, startLeft = 0, moved = false;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
    });
    addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add("is-dragging"); }
      if (moved) track.scrollLeft = startLeft - dx;
    });
    addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      if (moved) {
        // let the click that follows a drag die, then restore snapping
        const kill = (e) => { e.preventDefault(); e.stopPropagation(); };
        track.addEventListener("click", kill, { capture: true, once: true });
        setTimeout(() => track.removeEventListener("click", kill, { capture: true }), 50);
      }
      track.classList.remove("is-dragging");
    });
    // arrow keys when focused
    track.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const step = (track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width : 300) + 24;
      track.scrollBy({ left: e.key === "ArrowRight" ? step : -step, behavior: "smooth" });
    });
  }

  /* =======================================================
     Scroll reveals
     ======================================================= */
  function initReveals() {
    // section labels: tag pops, paper plane swoops in
    $$("[data-label]").forEach((lab) => {
      const tag = $(".label__text", lab), plane = $(".label__plane", lab);
      const fromLeft = plane && plane.classList.contains("label__plane--left");
      const tl = gsap.timeline({ paused: true });
      tl.set(lab, { visibility: "visible" })
        .fromTo(tag, { autoAlpha: 0, y: 24, rotate: fromLeft ? 3 : -3, scale: 0.9 }, { autoAlpha: 1, y: 0, rotate: 0, scale: 1, duration: 0.8, ease: "back.out(1.8)" });
      if (plane) {
        tl.fromTo(plane,
          { autoAlpha: 0, x: fromLeft ? 60 : -60, y: 40, rotate: fromLeft ? 30 : -30 },
          { autoAlpha: 1, x: 0, y: 0, rotate: 0, duration: 1, ease: "power3.out" }, 0.15);
        // keep it gently gliding
        tl.to(plane, { y: -5, rotate: fromLeft ? -4 : 4, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1 }, ">");
      }
      ScrollTrigger.create({ trigger: lab, start: "top 88%", once: true, onEnter: () => tl.play() });
    });

    // generic fade-up
    ScrollTrigger.batch("[data-reveal]", {
      start: "top 90%", once: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.1 }),
    });

    // paragraphs that rise line by line
    $$("[data-reveal-lines]").forEach((p) => {
      const original = p.innerHTML;
      const lines = splitLines(p);
      gsap.set(lines, { yPercent: 110 });
      ScrollTrigger.create({
        trigger: p, start: "top 86%", once: true,
        onEnter: () => gsap.to(lines, {
          yPercent: 0, duration: 0.9, ease: "power3.out", stagger: 0.08,
          onComplete: () => { p.innerHTML = original; }, // restore so it reflows on resize
        }),
      });
    });

    // circular photo reveal
    $$("[data-photo]").forEach((ph) => {
      gsap.set(ph, { visibility: "visible", clipPath: "circle(0% at 50% 50%)" });
      ScrollTrigger.create({
        trigger: ph, start: "top 86%", once: true,
        onEnter: () => {
          gsap.to(ph, { clipPath: "circle(50% at 50% 50%)", duration: 1.1, ease: "expo.out", clearProps: "clipPath" });
          gsap.fromTo($("img", ph), { scale: 1.3 }, { scale: 1, duration: 1.4, ease: "expo.out", clearProps: "transform" });
        },
      });
    });

    // doodles wipe in like they're being drawn
    $$("[data-wipe]").forEach((el) => {
      gsap.set(el, { visibility: "visible", clipPath: "inset(0 100% 0 0)" });
      ScrollTrigger.create({
        trigger: el, start: "top 88%", once: true,
        onEnter: () => gsap.to(el, { clipPath: "inset(0 0% 0 0)", duration: 1.4, ease: "power2.inOut" }),
      });
    });
  }

  /* =======================================================
     Parallax for decorations outside the hero
     ======================================================= */
  function initParallax() {
    $$("[data-parallax]").forEach((el) => {
      if (el.closest(".hero")) return; // the hero has its own
      const amt = parseFloat(el.dataset.parallax) || 0.1;
      gsap.fromTo(el, { y: () => innerHeight * amt }, {
        y: () => -innerHeight * amt, ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6, invalidateOnRefresh: true },
      });
    });
  }

  /* =======================================================
     Copy email
     ======================================================= */
  function initCopyEmail() {
    $$("[data-copy]").forEach((b) => {
      const label = $("[data-copy-label]", b);
      let t;
      b.addEventListener("click", async () => {
        const email = b.dataset.copy;
        // phones and tablets have no hover cursor saying "Copy", so a tap opens the email app instead
        if (!finePointer) { location.href = "mailto:" + email; return; }
        try {
          await navigator.clipboard.writeText(email);
          label.textContent = "Copied ✓";
          b.classList.add("is-copied");
          clearTimeout(t);
          t = setTimeout(() => { label.textContent = email; b.classList.remove("is-copied"); }, 1600);
        } catch (e) {
          location.href = "mailto:" + email;
        }
      });
    });
  }

  /* =======================================================
     Helpers (shared with page scripts)
     ======================================================= */
  function splitChars(el) {
    if (el.dataset.splitDone) return $$(".char", el);
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.textContent = "";
    for (const ch of text) {
      const s = document.createElement("span");
      s.className = "char"; s.setAttribute("aria-hidden", "true");
      s.textContent = ch === " " ? " " : ch;
      el.appendChild(s);
    }
    el.dataset.splitDone = "1";
    return $$(".char", el);
  }

  // wraps each visual line of a paragraph in .line > span (keeps <strong> etc.)
  function splitLines(p) {
    const words = [];
    const walk = (node, wrap) => {
      node.childNodes.forEach((n) => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach((w) => { if (w) words.push({ text: w, wrap }); });
        } else if (n.nodeType === 1) walk(n, n.tagName.toLowerCase());
      });
    };
    walk(p, null);
    // remember whether each word is followed by a space so "Vishnupriya," stays glued
    const toks = [];
    words.forEach((w) => { if (/^\s+$/.test(w.text)) { if (toks.length) toks[toks.length - 1].sp = true; } else toks.push({ ...w, sp: false }); });
    p.innerHTML = toks.map((w) => `<span class="w">${w.wrap ? `<${w.wrap}>${w.text}</${w.wrap}>` : w.text}</span>${w.sp ? " " : ""}`).join("");
    const lines = [];
    let top = null, cur = null;
    $$(".w", p).forEach((w, i) => {
      if (w.offsetTop !== top) { top = w.offsetTop; cur = []; lines.push(cur); }
      cur.push(w.outerHTML + (toks[i].sp ? " " : ""));
    });
    p.innerHTML = lines.map((l) => `<span class="line"><span>${l.join("").trim()}</span></span>`).join("");
    return $$(".line > span", p);
  }

  function drawPath(path, tl, at, dur) {
    if (!path) return;
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len, visibility: "visible" });
    tl.to(path, { strokeDashoffset: 0, duration: dur, ease: "power2.inOut" }, at);
  }

  Object.assign(Core, { splitChars, splitLines, drawPath });
})();

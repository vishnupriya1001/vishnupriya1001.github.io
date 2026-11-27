/* =========================================================
   Homepage — hero greeting, case-study cards, skills
   ========================================================= */
(function () {
  "use strict";
  // HERO: the headline rises in, her frame is drawn and her cursor glides in to select it
  initHeroB();
  function initHeroB() {
    const hero = document.querySelector("[data-heroB]");
    if (!hero) return;
    const still = document.documentElement.classList.contains("reduced-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { hero.classList.add("is-in"); return; }
    const delay = ((window.Core && window.Core.arrivalDelay) || 0) * 1000;
    if (!initIntro(hero)) setTimeout(() => hero.classList.add("is-in"), delay + 200);
    // a soft glow follows the mouse; the floating details shift a little, at different depths
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const chips = [...hero.querySelectorAll("[data-depth]")];
    let raf = 0;
    hero.addEventListener("pointermove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = hero.getBoundingClientRect();
        hero.style.setProperty("--sx", (e.clientX - r.left).toFixed(0) + "px");
        hero.style.setProperty("--sy", (e.clientY - r.top).toFixed(0) + "px");
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        chips.forEach((c) => { const d = +c.dataset.depth; c.style.setProperty("--px", (x * d).toFixed(1) + "px"); c.style.setProperty("--py", (y * d).toFixed(1) + "px"); });
      });
    }, { passive: true });
  }
  // OPENING (once per visit; ?intro replays it): her logo draws itself, her cursor clicks it, then the logo's frame
  // flies into place around "UI/UX Designer." while the page fades in. ~2.2 s; a click, tap, key or scroll speeds it up.
  function initIntro(hero) {
    const root = document.documentElement, intro = document.querySelector("[data-intro]");
    if (!intro || !root.classList.contains("has-intro") || !window.gsap) { root.classList.remove("has-intro"); return false; }
    if (scrollY > 40) { root.classList.remove("has-intro"); return false; }    // reloaded further down the page: skip it
    const q = (s) => intro.querySelector(s);
    const frame = q("[data-intro-frame]"), line = q("[data-intro-line]"), hs = [...intro.querySelectorAll("[data-intro-h]")];
    const vPath = q("[data-intro-v] path"), cur = q("[data-intro-cursor]"), name = q("[data-intro-name]"), bg = q("[data-intro-bg]");
    const lenis = window.Core && window.Core.lenis;
    if (lenis) lenis.stop();

    // where the hero's frame and cursor will be once the hero has arrived (measured with its animations switched off)
    hero.classList.add("is-measure", "is-in");
    const tf = hero.querySelector(".heroB__frame").getBoundingClientRect();
    const tc = hero.querySelector(".heroB__cursor svg").getBoundingClientRect();
    const handle = hero.querySelector(".heroB__frame i").getBoundingClientRect().width;
    hero.classList.remove("is-in");
    void hero.offsetWidth;
    hero.classList.remove("is-measure");

    // the logo, centred
    const f0 = frame.getBoundingClientRect();
    gsap.set(frame, { left: f0.left, top: f0.top, width: f0.width, height: f0.height, translate: "0 0" });
    gsap.set(hs, { width: Math.round(f0.width * .13), height: Math.round(f0.width * .13) });   // fixed squares, so they don't stretch with the frame
    const cw = cur.getBoundingClientRect().width || 22;
    gsap.set(cur, { x: f0.right - 2 + 70, y: f0.bottom - 2 + 60 });

    const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: done });
    tl.to(line, { clipPath: "inset(0% 0% 0% 0%)", duration: .55, ease: "power2.inOut" }, .15)
      .to(hs, { scale: 1, duration: .32, stagger: .06, ease: "back.out(2.4)" }, .45)
      .to(vPath, { strokeDashoffset: 0, duration: .45, ease: "power2.inOut" }, .55)
      .to(name, { opacity: 1, y: -6, duration: .5 }, .8)
      .to(cur, { opacity: 1, x: f0.right - 2, y: f0.bottom - 2, duration: .55 }, .85)
      .to(cur, { scale: .82, duration: .09, yoyo: true, repeat: 1, ease: "power1.inOut", transformOrigin: "0 0" }, 1.42)
      .add("fly", 1.62)
      .to([vPath.parentNode, name], { opacity: 0, duration: .2, ease: "power1.out" }, "fly-=.2")
      .call(() => hero.classList.add("is-in"), null, "fly")
      .to(frame, { left: tf.left, top: tf.top, width: tf.width, height: tf.height, duration: .85, ease: "expo.inOut" }, "fly")
      .to(line, { borderColor: "#ff5a1f", borderWidth: 1.5, duration: .6, ease: "power2.inOut" }, "fly+=.15")
      .to(hs, { width: handle, height: handle, backgroundColor: "#ffffff", borderWidth: 2, duration: .7, ease: "power2.inOut" }, "fly")
      .to(cur, { x: tc.left, y: tc.top, width: tc.width, duration: .85, ease: "expo.inOut" }, "fly")
      .to(bg, { opacity: 0, duration: .55, ease: "power1.inOut" }, "fly+=.3");

    // impatient? a click, tap, key or scroll skips the logo drawing and lands the hero right away
    const hurry = (e) => {
      if (e && e.cancelable && e.type !== "keydown") e.preventDefault();
      if (tl.time() < 1.6) tl.seek(1.6);   // just before "fly", so the hand-off still runs
      tl.timeScale(4);
    };
    intro.addEventListener("pointerdown", hurry);
    addEventListener("keydown", hurry);
    addEventListener("wheel", hurry, { passive: false });
    addEventListener("touchmove", hurry, { passive: false });

    function done() {
      removeEventListener("keydown", hurry); removeEventListener("wheel", hurry); removeEventListener("touchmove", hurry);
      hero.classList.add("is-handoff");          // the hero's own frame and cursor appear exactly where the flying ones landed
      root.classList.remove("has-intro");
      requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.remove("is-handoff")));
      intro.remove();
      if (lenis) lenis.start();
    }
    return true;
  }

  const Core = window.Core;
  if (!Core || !Core.motion) return;         // reduced motion / no GSAP: static page
  const { $, $$, finePointer, splitChars, drawPath } = Core;

  // the navbar fades in as the page arrives (it starts hidden while animations are on)
  gsap.fromTo(".nav", { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.6, delay: Core.arrivalDelay, clearProps: "transform" });
  initEyebrows();
  initAboutStatement();
  initSkills();


  /* =======================================================
     Section headings (numbered eyebrows): the number fades in,
     the rule draws out, then the title slides in after it
     ======================================================= */
  function initEyebrows() {
    $$("[data-eyebrow]").forEach((eb) => {
      const num = $(".eyebrow__num", eb), rule = $(".eyebrow__rule", eb), text = $(".eyebrow__text", eb);
      gsap.set(eb, { visibility: "visible" });
      gsap.set([num, text], { autoAlpha: 0 });
      gsap.set(rule, { scaleX: 0 });
      ScrollTrigger.create({
        trigger: eb, start: "top 88%", once: true,
        onEnter: () => gsap.timeline({ defaults: { ease: "power3.out" } })
          .to(num, { autoAlpha: 1, duration: 0.4 }, 0)
          .to(rule, { scaleX: 1, duration: 0.6, ease: "power2.inOut" }, 0.1)
          .fromTo(text, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.6 }, 0.45),
      });
    });
  }

  /* =======================================================
     About: the word "simple," gets selected like a layer in Figma —
     frame, handles, then her cursor glides in and keeps drifting gently.
     ======================================================= */
  function initAboutStatement() {
    const sel = $("[data-ab-sel]");
    if (!sel) return;
    const cursor = $(".about-me__cursor", sel);
    sel.classList.add("is-armed");
    ScrollTrigger.create({
      trigger: sel, start: "top 78%", once: true,
      onEnter: () => {
        setTimeout(() => sel.classList.add("is-on"), 450);   // after the statement has faded up
        gsap.to(cursor, { x: 4, y: -3, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.2 });
      },
    });
  }

  /* =======================================================
     Skills: the cards rise in turn, then their tiles / chips pop in
     ======================================================= */
  function initSkills() {
    $$("[data-skills-card]").forEach((card, i) => {
      const items = $$(".skills-tile, .skills-chip", card);
      gsap.set(card, { autoAlpha: 0, y: 40 });
      gsap.set(items, { autoAlpha: 0, y: 16 });
      ScrollTrigger.create({
        trigger: card, start: "top 88%", once: true,
        onEnter: () => gsap.timeline({ delay: (i % 2) * 0.12 })
          .to(card, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out" })
          .to(items, { autoAlpha: 1, y: 0, duration: 0.5, ease: "back.out(2)", stagger: 0.05, clearProps: "transform" }, 0.25),
      });
    });
  }
})();

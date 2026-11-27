/* =========================================================
   Screen galleries — every app screen from a project, in iPhone
   frames, grouped by the journey. Opens over the page from any
   [data-gallery-open="<project>"] link; Esc, arrows and swipe work.
   Screens taller than the phone scroll inside it (flag: tall).
   ========================================================= */
(function () {
  "use strict";
  const PROJECTS = {
    laundry: {
      name: "Laundry Service App", base: "assets/laundry/screens/", ver: 2, page: "laundry.html",
      groups: [["onboard", "Onboarding"], ["discover", "Discover"], ["book", "Book & pay"], ["track", "Track"], ["settings", "Settings"]],
      // [file, title, group, what the screen shows, tall?]
      screens: [
        ["welcome", "Welcome", "onboard", "The brand intro, with Get Started and Explore."],
        ["login", "Login", "onboard", "Sign in with email and password, or a social account."],
        ["signup", "Sign up", "onboard", "Create an account with an email and password."],
        ["profile", "Create profile", "onboard", "Name, contact details, address and preferred service."],
        ["dashboard", "Home", "discover", "Service categories and laundries near the user, in one view."],
        ["steps", "How it works", "discover", "The service explained in five steps, from placing an order to feedback."],
        ["category", "Laundry near by", "discover", "Nearby laundries for the chosen service, with ratings and opening hours."],
        ["provider", "Provider details", "discover", "Hours, phone, directions and the services this laundry offers."],
        ["process", "Choose items", "book", "Pick clothes and quantities; each item shows its price and the basket total updates."],
        ["cart", "Cart", "book", "Items grouped by laundry, with the bill summary before checkout."],
        ["address", "Delivery address", "book", "Choose a saved address or add a new one. Step 1 of 4."],
        ["schedule", "Pickup & delivery slot", "book", "Pick a pickup slot and a delivery slot on the calendar. Step 2 of 4."],
        ["payment", "Payment method", "book", "Google Pay, PhonePe, cards or cash on delivery. Step 3 of 4."],
        ["summary", "Order summary", "book", "Items, address, price details and payment method in one review. Step 4 of 4."],
        ["payment-2", "Summary & pay", "book", "The same review with the estimated delivery date and Pay Now."],
        ["confirmed", "Order confirmed", "book", "A thank-you, the order totals, and options to rate the app or leave feedback."],
        ["order-details", "Order details", "track", "A five-step tracker shows where the order is, from Ordered to Delivery."],
        ["settings", "Settings", "settings", "Profile, premium upgrade, language, feedback, order history and FAQs."],
        ["languages", "Languages", "settings", "Choose the app language."],
        ["feedback", "Feedback", "settings", "Send feedback to the team."],
      ],
    },
    period: {
      name: "Period Wellness App", base: "assets/period/screens/", ver: 1, page: "period.html",
      groups: [["start", "Getting started"], ["cycle", "Cycle"], ["phases", "Four phases"], ["mind", "Mind care"], ["body", "Body care"], ["you", "Community & you"]],
      screens: [
        ["login", "Welcome back", "start", "Log in with email, a social account, or skip for now."],
        ["signup", "Let’s get started", "start", "Create an account with name, email and password."],
        ["last-period", "Last period date", "start", "Step 1 of 3: “When did your last period start?”, with an “I’m not sure” option."],
        ["home", "Home", "cycle", "A mood check-in, then Period Essentials, Mind & Body Care and Body & Wellness."],
        ["cycle-home", "Cycle overview", "cycle", "Days until the fertile window, cycle day, phase colours and everyday tips.", true],
        ["calendar", "Cycle calendar", "cycle", "Two months of the cycle, with each phase shown in its own colour.", true],
        ["cycle-insight", "Cycle insight", "cycle", "Food, phase overview and cycle predictions in four cards."],
        ["menstrual", "Menstrual phase", "phases", "“Time to Rest”: what happens in this phase, with foods and gentle exercises."],
        ["follicular", "Follicular phase", "phases", "“Time to Grow”: rising energy, with foods and exercises for this phase."],
        ["ovulation", "Ovulation phase", "phases", "“Time to Shine”: the most fertile phase, with foods and stronger workouts."],
        ["luteal", "Luteal phase", "phases", "“Time to Reflect”: slowing down, with foods and calming exercises."],
        ["mood", "Mood tracker", "mind", "Log today’s mood and see your mood history on a calendar."],
        ["journal", "Daily journal", "mind", "Write freely, tick today’s symptoms and add photos or a voice note."],
        ["music-1", "Music lounge", "mind", "Pick a mood, browse charts like Period Cramp Soothers and Sleep Sounds."],
        ["music-2", "Calm & relaxed playlist", "mind", "A playlist screen with play, add and download controls."],
        ["reading", "Reading corner", "mind", "Books filtered by feeling, categories and a quote of the day."],
        ["meditation-1", "Meditation", "mind", "A phase-aware session for today, plus Mood & Stress, Sleep, Energy and Cramp Relief."],
        ["meditation-2", "Cramp relief meditation", "mind", "The guided script before starting the session."],
        ["meditation-3", "Meditation player", "mind", "A simple five-minute player."],
        ["yoga-1", "Yoga for your cycle", "body", "Poses picked for today, filtered by duration."],
        ["yoga-2", "Yoga · Ovulation", "body", "The same list filtered to the ovulation phase."],
        ["yoga-3", "Yoga · Luteal", "body", "Filtered to the luteal phase."],
        ["yoga-4", "Yoga · Follicular", "body", "Filtered to the follicular phase."],
        ["yoga-5", "Yoga · All phases", "body", "Every pose, with level, rating and a five-minute start."],
        ["guide-physical", "Wellness guide · Physical", "body", "Gentle tips for cramps, movement and hydration."],
        ["guide-emotional", "Wellness guide · Emotional", "body", "Mood check-ins, unplugging and journaling tips."],
        ["guide-food", "Wellness guide · Food & drink", "body", "Iron-rich snacks, hydration and warm drinks."],
        ["basket", "Period care basket", "body", "Products grouped as Menstrual Care, Comfort & Relief and Intimate Hygiene."],
        ["community", "Community", "you", "Support groups such as Mindful Periods and PCOS Warriors."],
        ["notifications", "Notifications", "you", "Badges, water reminders, period reminders and community replies."],
        ["profile", "Profile", "you", "Cycle day, cycle length, days to period and wellness badges."],
      ],
    },
    ecommerce: {
      name: "weaveskart.com redesign", base: "assets/ecommerce/", ver: 3, page: "ecommerce.html", device: "laptop",
      groups: [["shop", "Shopping"], ["checkout", "Cart & checkout"], ["account", "Account"], ["brand", "Brand & business"], ["policy", "Policies"], ["old", "Old website"]],
      // [file, title, group, what the page shows, -, kind]  kind "old" = screenshot of the previous site
      screens: [
        ["home", "Home", "shop", "Hero, why choose us, best sellers, gift banners, exclusive offers, free shipping, reviews and the full footer."],
        ["listing", "Category listing", "shop", "Filters for availability, price and category beside a clean product grid."],
        ["menu-new", "Category menu · hover", "shop", "Hovering a category opens grouped sub-categories under clear headings; the active category gets a white pill.", 0, "old"],
        ["product", "Product page", "shop", "Gallery, size, quantity, Add to cart and Buy it now."],
        ["product-wishlist", "Product · saved to wishlist", "shop", "The same page after tapping the heart."],
        ["wishlist", "Wishlist", "shop", "Saved products, ready to move to the cart."],
        ["product-sidecart", "Side cart", "checkout", "Add to cart opens a side cart, so shoppers can keep browsing."],
        ["listing-sidecart", "Side cart over the listing", "checkout", "The side cart works from the category page too."],
        ["cart", "Shopping cart", "checkout", "Product, price, quantity and total in one clear table."],
        ["address", "Address & offers", "checkout", "A Cart → Address → Payment tracker, coupon cards and the order summary."],
        ["login", "Login", "account", "Login form beside a panel of brand benefits, with Google and Facebook sign-in."],
        ["signup", "Sign up", "account", "Account creation with the same two-panel layout."],
        ["about", "About us", "brand", "The brand story: a woman-led ethical marketplace since 2010."],
        ["bulk", "Bulk & corporate orders", "brand", "Discounts, minimum order value and how bulk orders work."],
        ["custom", "Customised orders", "brand", "Sourcing products that aren’t listed on the site."],
        ["partner", "Partner with us", "brand", "Why and how to partner or franchise with Looms & Weaves."],
        ["careers", "Careers", "brand", "Why work with Looms & Weaves, and open roles."],
        ["internship", "Internship", "brand", "The internship programme and what interns do."],
        ["volunteers", "Volunteers", "brand", "Volunteering with artisans and craft communities."],
        ["contact", "Contact us", "brand", "Location, phone and email beside a contact form."],
        ["shipping", "Shipping & delivery", "policy", "Order processing, logistics partners and tracking."],
        ["international", "International shipping", "policy", "Charges, delivery times and customs for overseas orders."],
        ["refund", "Refund policy", "policy", "Order processing and refund timelines."],
        ["returns", "Return & exchange", "policy", "When returns are accepted and how to request one."],
        ["privacy", "Privacy policy", "policy", "How customer information is collected and protected."],
        ["old-2", "Old · header & mega menu", "old", "The previous header, with a three-level mega menu open.", 0, "old"],
        ["old-3", "Old · category page", "old", "The previous category page with a hamburger menu and banner.", 0, "old"],
        ["old-4", "Old · category sidebar", "old", "The previous category sidebar, nested several levels deep.", 0, "old"],
        ["old-1", "Old · shipping banner", "old", "The previous free-shipping banner and marketplace logos.", 0, "old"],
        ["old-5", "Old · sign in", "old", "The previous sign-in panel.", 0, "old"],
      ],
    },
  };

  const opens = document.querySelectorAll("[data-gallery-open]");
  if (!opens.length) return;

  const pad = (n) => String(n).padStart(2, "0");
  const lenis = () => window.Core && window.Core.lenis;
  const M = (window.Core && window.Core.modal) || { open() {}, closed() {} };
  const built = {};
  let G = null, lastFocus = null;     // the open gallery
  const ICON = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const src = (P, s) => `${P.base}${s[0]}.webp?v=${P.ver}`;
  // laptop projects: the grid shows the top of each page, the viewer scrolls the full page
  const lapSrc = (P, s, full) => `${P.base}${s[5] === "old" ? "old" : full ? "pages" : "thumbs"}/${s[0]}.webp?v=${P.ver}`;
  const laptop = (inner, scroll) => `<span class="laptop"><span class="laptop__inner"><span class="laptop__lid"><i class="laptop__cam" aria-hidden="true"></i><span class="laptop__screen${scroll ? " laptop__screen--scroll" : ""}"${scroll ? ' data-lenis-prevent tabindex="0"' : ""}>${inner}</span></span><span class="laptop__base" aria-hidden="true"></span></span></span>`;
  const shot = (inner) => `<span class="oldshot">${inner}</span>`;
  function thumb(P, s) {
    if (P.device !== "laptop") return phone(`<img src="${src(P, s)}" width="440" height="956" alt="" loading="lazy" />`, false);
    if (s[5] === "old") return shot(`<img src="${lapSrc(P, s)}" alt="" loading="lazy" />`);
    return laptop(`<img src="${lapSrc(P, s)}" width="960" height="600" alt="" loading="lazy" />`, false);
  }
  function big(P, s) {
    const alt = `${s[1]} ${s[5] === "old" ? "screenshot" : "page"}`;
    if (P.device !== "laptop") return phone(`<img src="${src(P, s)}" width="440" height="956" alt="${alt}" />`, s[4]);
    if (s[5] === "old") return shot(`<img src="${lapSrc(P, s)}" alt="${alt}" />`);
    return laptop(`<img src="${lapSrc(P, s, true)}" width="1440" alt="${alt}" />`, true);
  }
  const phone = (inner, tall) => `<span class="iphone${tall ? " iphone--tall" : ""}"><span class="iphone__body">${tall ? `<span class="iphone__screen" data-lenis-prevent>${inner}</span>` : inner}<i class="iphone__island" aria-hidden="true"></i></span></span>`;

  function build(key) {
    const P = PROJECTS[key], S = P.screens;
    const root = document.createElement("div");
    root.className = "gal" + (P.device === "laptop" ? " gal--laptop" : "");
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", `${P.name} — all app screens`);
    const onPage = location.pathname.endsWith(P.page);
    root.innerHTML = `
      <div class="gal__bar">
        <div class="gal__heading">
          <p class="gal__eyebrow">${P.name} · ${P.device === "laptop" ? "Desktop pages" : "Figma screens"}</p>
          <h2 class="gal__title">${P.device === "laptop" ? `All ${S.filter((s) => s[5] !== "old").length} redesigned pages, the new menu and the old site` : `All ${S.length} screens, in flow order`}</h2>
        </div>
        ${onPage ? "" : `<a class="gal__story" href="${P.page}">Read the case study <span aria-hidden="true">→</span></a>`}
        <button class="gal__close" type="button" data-gal-close aria-label="Close gallery">${ICON("M6 6l12 12M18 6 6 18")}</button>
      </div>
      <nav class="gal__chips" aria-label="Jump to a stage">
        ${P.groups.map(([id, name]) => `<button type="button" data-gal-jump="${id}">${name}<span>${S.filter((s) => s[2] === id).length}</span></button>`).join("")}
      </nav>
      <div class="gal__scroll" data-gal-scroll data-lenis-prevent>
        ${P.groups.map(([id, name], gi) => `
          <section class="gal__group" data-gal-group="${id}">
            <h3 class="gal__stage"><span>${pad(gi + 1)}</span>${name}</h3>
            <ul class="gal__grid">
              ${S.map((s, i) => s[2] !== id ? "" : `
                <li><button class="gal__item" type="button" data-gal-i="${i}" aria-label="Open ${s[1]}">
                  ${thumb(P, s)}
                  <span class="gal__name"><b>${pad(i + 1)}</b>${s[1]}</span>
                </button></li>`).join("")}
            </ul>
          </section>`).join("")}
      </div>
      <div class="gal__viewer" data-gal-viewer hidden>
        <button class="gal__arrow gal__arrow--prev" type="button" data-gal-prev aria-label="Previous screen">${ICON("M18 12H6m5-5-5 5 5 5")}</button>
        <figure class="gal__stage-shot">
          <span data-gal-phone></span>
          <figcaption><span data-gal-count></span><strong data-gal-name></strong><em data-gal-desc></em><small class="gal__scrollhint" data-gal-hint hidden>Scroll inside the phone to see the whole screen</small><button class="gal__next" type="button" data-gal-next>Next: <b data-gal-nextname></b> <span aria-hidden="true">→</span></button></figcaption>
        </figure>
        <button class="gal__arrow gal__arrow--next" type="button" data-gal-next aria-label="Next screen">${ICON("M6 12h12m-5-5 5 5-5 5")}</button>
        <button class="gal__back" type="button" data-gal-back>All screens</button>
      </div>`;
    document.body.appendChild(root);
    const g = { key, P, root, viewer: root.querySelector("[data-gal-viewer]"), cur: 0 };

    root.addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t) { if (e.target === g.viewer) closeViewer(); return; }
      if (t.hasAttribute("data-gal-close")) close();
      else if (t.hasAttribute("data-gal-i")) show(+t.dataset.galI);
      else if (t.hasAttribute("data-gal-prev")) show(g.cur - 1);
      else if (t.hasAttribute("data-gal-next")) show(g.cur + 1);
      else if (t.hasAttribute("data-gal-back")) closeViewer();
      else if (t.hasAttribute("data-gal-jump")) {
        const sec = root.querySelector(`[data-gal-group="${t.dataset.galJump}"]`), sc = root.querySelector("[data-gal-scroll]");
        sc.scrollTo({ top: sec.offsetTop - 8, behavior: "smooth" });
      }
    });
    let x0 = null;
    g.viewer.addEventListener("pointerdown", (e) => { x0 = e.target.closest(".iphone__screen, .laptop__screen--scroll") ? null : e.clientX; });
    g.viewer.addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) show(g.cur + (dx < 0 ? 1 : -1));
    });
    return g;
  }

  function show(i) {
    const { P, root, viewer } = G, S = P.screens;
    G.cur = (i + S.length) % S.length;
    const s = S[G.cur];
    root.querySelector("[data-gal-phone]").innerHTML = big(P, s);
    root.querySelector("[data-gal-name]").textContent = s[1];
    root.querySelector("[data-gal-count]").textContent = `${pad(G.cur + 1)} / ${pad(S.length)} · ${P.groups.find((x) => x[0] === s[2])[1]}`;
    root.querySelector("[data-gal-desc]").textContent = s[3];
    const hint = root.querySelector("[data-gal-hint]");
    hint.textContent = P.device === "laptop" ? "Scroll inside the screen to see the whole page" : "Scroll inside the phone to see the whole screen";
    hint.hidden = P.device === "laptop" ? s[5] === "old" : !s[4];
    root.querySelector("[data-gal-nextname]").textContent = S[(G.cur + 1) % S.length][1];
    if (viewer.hidden) { viewer.hidden = false; root.querySelector(".gal__arrow--next").focus(); M.open("gal-viewer", closeViewer); }
  }
  function closeViewer() {
    if (!G) return;
    M.closed("gal-viewer");
    G.viewer.hidden = true;
    const btn = G.root.querySelector(`[data-gal-i="${G.cur}"]`);
    btn && btn.focus();
  }
  function open(e) {
    e.preventDefault();
    const key = e.currentTarget.getAttribute("data-gallery-open") || "laundry";
    if (!PROJECTS[key]) return;
    G = built[key] || (built[key] = build(key));
    lastFocus = document.activeElement;
    G.root.classList.add("is-open");
    document.documentElement.classList.add("gal-lock");
    lenis() && lenis().stop();
    G.root.querySelector("[data-gal-close]").focus();
    M.open("gallery", close);
  }
  function close() {
    if (!G) return;
    M.closed("gallery");   // also drops the viewer's step if it was open
    G.viewer.hidden = true;
    G.root.classList.remove("is-open");
    document.documentElement.classList.remove("gal-lock");
    lenis() && lenis().start();
    lastFocus && lastFocus.focus && lastFocus.focus();
    G = null;
  }
  document.addEventListener("keydown", (e) => {
    if (!G) return;
    if (e.key === "Escape") { G.viewer.hidden ? close() : closeViewer(); }
    else if (!G.viewer.hidden && e.key === "ArrowRight") show(G.cur + 1);
    else if (!G.viewer.hidden && e.key === "ArrowLeft") show(G.cur - 1);
    else if (e.key === "Tab") {           // keep focus inside the dialog
      const f = [...G.root.querySelectorAll("button, a")].filter((b) => b.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  opens.forEach((a) => a.addEventListener("click", open));
})();

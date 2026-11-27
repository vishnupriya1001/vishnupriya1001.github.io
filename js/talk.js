/* =========================================================
   "Let's talk" popup — contact options + a short message form.
   Opens from any [data-talk] link. The form opens the visitor's
   email app with everything filled in (the site is static).
   ========================================================= */
(function () {
  "use strict";
  const SITE = window.SITE || {};
  const EMAIL = SITE.email || "";
  const FORM_KEY = SITE.formKey || "";
  const triggers = document.querySelectorAll("[data-talk]");
  if (!triggers.length || !EMAIL) return;

  const lenis = () => window.Core && window.Core.lenis;
  const M = (window.Core && window.Core.modal) || { open() {}, closed() {} };
  const I = {
    mail: '<path d="M3.5 6.5h17v11h-17z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    in: '<rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 10.5V16M8 7.8v.01M11.5 16v-3.2a2 2 0 0 1 4 0V16M11.5 10.5V16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    cv: '<path d="M7 3.5h7l4 4v13H7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    x: '<path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    arrow: '<path d="M6 12h12m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  // "mail buddy": an original little envelope character with a paper plane looping around it
  const BUDDY = `
    <svg class="buddy" viewBox="0 0 180 130" aria-hidden="true">
      <path class="buddy__trail" d="M18 54 C 40 10, 140 6, 162 48" fill="none" stroke="#e2672b" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round" opacity=".35"/>
      <ellipse class="buddy__shadow" cx="90" cy="121" rx="38" ry="5" fill="#000" opacity=".1"/>
      <g class="buddy__body">
        <g class="buddy__arm buddy__arm--l"><path d="M44 84 q-14 4 -18 -10" fill="none" stroke="#f0921a" stroke-width="7" stroke-linecap="round"/><circle cx="26" cy="73" r="5.5" fill="#f9a31c"/></g>
        <g class="buddy__arm buddy__arm--r"><path d="M136 82 q16 -2 20 -18" fill="none" stroke="#f0921a" stroke-width="7" stroke-linecap="round"/><circle cx="156" cy="62" r="5.5" fill="#f9a31c"/></g>
        <rect x="40" y="48" width="100" height="66" rx="12" fill="#f9a31c"/>
        <path d="M43 54 L90 86 L137 54" fill="none" stroke="#e2672b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M44 110 L76 84 M136 110 L104 84" fill="none" stroke="#e2672b" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>
        <path class="buddy__heart" d="M90 46 c-4 -7 -14 -5 -13 3 c1 6 13 12 13 12 s12 -6 13 -12 c1 -8 -9 -10 -13 -3z" fill="#ff5a1f"/>
        <g class="buddy__face">
          <g class="buddy__eyes"><ellipse cx="74" cy="92" rx="4.6" ry="5.6" fill="#231a14"/><ellipse cx="106" cy="92" rx="4.6" ry="5.6" fill="#231a14"/><circle cx="75.6" cy="90" r="1.5" fill="#fff"/><circle cx="107.6" cy="90" r="1.5" fill="#fff"/></g>
          <ellipse cx="64" cy="101" rx="5.5" ry="3.2" fill="#ff7a59" opacity=".55"/><ellipse cx="116" cy="101" rx="5.5" ry="3.2" fill="#ff7a59" opacity=".55"/>
          <path d="M84 101 q6 6 12 0" fill="none" stroke="#231a14" stroke-width="2.6" stroke-linecap="round"/>
        </g>
      </g>
      <g class="buddy__plane"><path d="M0 0 L22 8 L0 16 L5 8 Z" fill="#fff" stroke="#231a14" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 8 L22 8" stroke="#231a14" stroke-width="1.2"/></g>
    </svg>`;
  const linkedin = SITE.social && SITE.social.linkedin;

  let root, lastFocus;
  function build() {
    root = document.createElement("div");
    root.className = "talk";
    root.innerHTML = `
      <div class="talk__backdrop" data-talk-close></div>
      <div class="talk__panel" role="dialog" aria-modal="true" aria-labelledby="talk-title">
        <button class="talk__close" type="button" data-talk-close aria-label="Close">${svg("x")}</button>
        <div class="talk__intro">
          ${BUDDY}
          <p class="talk__eyebrow">Let’s talk</p>
          <h2 class="talk__title" id="talk-title">Have a project or a role in mind?</h2>
          <p class="talk__lead">I’d love to hear about it. Send a message, or reach me directly.</p>
          <ul class="talk__ways">
            <li>
              <a class="talk__way" href="mailto:${EMAIL}"><span class="talk__icon">${svg("mail")}</span><span class="talk__text"><b>Email</b><span>${EMAIL}</span></span></a>
              <button class="talk__copy" type="button" data-talk-copy aria-label="Copy email address"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" fill="none" stroke="currentColor" stroke-width="1.7"/></svg><span data-copy-label>Copy</span></button>
            </li>
            ${linkedin ? `<li>
              <a class="talk__way" href="${linkedin}" target="_blank" rel="noopener"><span class="talk__icon">${svg("in")}</span><span class="talk__text"><b>LinkedIn</b><span>${linkedin.replace(/^https?:\/\/(www\.)?/, "")}</span></span></a>
            </li>` : ""}
            <li>
              <a class="talk__way" href="resume.html"><span class="talk__icon">${svg("cv")}</span><span class="talk__text"><b>Resume</b><span>View my resume</span></span></a>
            </li>
          </ul>
        </div>
        <form class="talk__form" novalidate data-talk-form>
          <label class="talk__field"><span>Your name</span><input name="name" type="text" autocomplete="name" placeholder="Priya Menon" required /></label>
          <label class="talk__field"><span>Your email</span><input name="email" type="email" autocomplete="email" placeholder="you@company.com" required /></label>
          <label class="talk__field"><span>Message</span><textarea name="message" rows="4" placeholder="Tell me a little about the project or role" required></textarea></label>
          <p class="talk__error" data-talk-error role="alert" hidden></p>
          <button class="btn btn--amber talk__send" type="submit">Send message ${svg("arrow").replace("<svg", '<svg class="btn__icon"')}</button>
          <p class="talk__note">${FORM_KEY ? "Your message goes straight to my inbox." : "Opens your email app with your message ready to send."}</p>
        </form>
        <p class="talk__done" data-talk-done hidden>Your email app should open now. If it didn’t, write to <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
      </div>`;
    document.body.appendChild(root);

    root.addEventListener("click", (e) => { if (e.target.closest("[data-talk-close]")) close(); });
    root.querySelector("[data-talk-copy]").addEventListener("click", async (e) => {
      const b = e.currentTarget;
      const label = b.querySelector("[data-copy-label]");
      try { await navigator.clipboard.writeText(EMAIL); label.textContent = "Copied"; b.classList.add("is-copied"); }
      catch (err) { label.textContent = "Select & copy"; }
      setTimeout(() => { label.textContent = "Copy"; b.classList.remove("is-copied"); }, 1800);
    });
    const form = root.querySelector("[data-talk-form]"), err = root.querySelector("[data-talk-error]");
    form.addEventListener("input", (e) => { e.target.removeAttribute("aria-invalid"); err.hidden = true; });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = form.elements, bad = [];
      if (!f.name.value.trim()) bad.push(f.name);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) bad.push(f.email);
      if (!f.message.value.trim()) bad.push(f.message);
      root.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
      if (bad.length) {
        bad.forEach((el) => el.setAttribute("aria-invalid", "true"));
        err.textContent = bad[0] === f.email && f.email.value.trim() ? "Please enter a valid email address." : "Please fill in your name, email and message.";
        err.hidden = false; bad[0].focus();
        return;
      }
      const subject = `Portfolio enquiry from ${f.name.value.trim()}`;
      const body = `${f.message.value.trim()}\n\n— ${f.name.value.trim()}\n${f.email.value.trim()}`;
      const done = root.querySelector("[data-talk-done]"), send = form.querySelector(".talk__send");
      const celebrate = () => {   // the paper plane flies off with the message, the buddy jumps for joy
        root.classList.remove("is-sent"); void root.offsetWidth; root.classList.add("is-sent");
        setTimeout(() => root.classList.remove("is-sent"), 1800);
      };
      const viaMailApp = () => {
        celebrate();
        setTimeout(() => {
          window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
          done.innerHTML = `Your email app should open now. If it didn’t, write to <a href="mailto:${EMAIL}">${EMAIL}</a>.`;
          done.hidden = false;
        }, 700);
      };
      if (!FORM_KEY) { viaMailApp(); return; }
      // send straight from the site (Web3Forms), so it works for people without an email app
      send.disabled = true; send.setAttribute("aria-busy", "true");
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: FORM_KEY, subject, from_name: "Portfolio contact form", name: f.name.value.trim(), email: f.email.value.trim(), message: f.message.value.trim(), botcheck: "" }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (!data.success) throw new Error(data.message || "failed");
          celebrate();
          form.reset();
          done.textContent = "Thanks! Your message is on its way — I’ll get back to you soon.";
          done.hidden = false;
        })
        .catch(() => {
          err.innerHTML = `Couldn’t send just now. Please email me at <a href="mailto:${EMAIL}">${EMAIL}</a>.`;
          err.hidden = false;
        })
        .finally(() => { send.disabled = false; send.removeAttribute("aria-busy"); });
    });
  }

  function open(e) {
    e.preventDefault();
    if (!root) build();
    // close the mobile menu sheet if it is open
    const menu = document.querySelector("[data-nav-menu][aria-expanded='true']");
    menu && menu.click();
    lastFocus = document.activeElement;
    root.classList.add("is-open");
    document.documentElement.classList.add("talk-lock");
    lenis() && lenis().stop();
    setTimeout(() => root.querySelector("input[name=name]").focus(), 60);
    M.open("talk", close);
  }
  function close() {
    if (!root.classList.contains("is-open")) return;
    M.closed("talk");
    root.classList.remove("is-open");
    document.documentElement.classList.remove("talk-lock");
    lenis() && lenis().start();
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  document.addEventListener("keydown", (e) => {
    if (!root || !root.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "Tab") {
      const f = [...root.querySelectorAll("button, a, input, textarea")].filter((el) => el.offsetParent !== null);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  triggers.forEach((t) => t.addEventListener("click", open));
})();

/* Beyin Software — interactions. Vanilla JS, no deps. */
(() => {
  "use strict";

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const header = $(".site-header");
  if (header) {
    const onScroll = () => { header.dataset.scrolled = window.scrollY > 8 ? "true" : "false"; };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  $$("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });

  const navToggle = $(".nav-toggle");
  const navMobile = $("#nav-mobile");
  const desktopMedia = window.matchMedia("(min-width: 900px)");

  const setMobileNav = (open) => {
    if (!navToggle || !navMobile) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navMobile.dataset.open = String(open);
    document.body.style.overflow = open ? "hidden" : "";
    if (open) navToggle.focus();
  };

  if (navToggle && navMobile) {
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") === "true";
      setMobileNav(!open);
    });
    desktopMedia.addEventListener("change", e => { if (e.matches) setMobileNav(false); });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && navMobile.dataset.open === "true") { setMobileNav(false); navToggle.focus(); }
    });
  }

  const menuParent = $(".nav-item--has-menu");
  if (menuParent) {
    const trigger = $(".nav-link--dropdown", menuParent);
    const menu = $(".nav-menu", menuParent);
    let closeTimer = null;
    const open  = () => { clearTimeout(closeTimer); menuParent.dataset.open = "true"; trigger.setAttribute("aria-expanded", "true"); };
    const close = () => { menuParent.dataset.open = "false"; trigger.setAttribute("aria-expanded", "false"); };
    trigger.addEventListener("click", e => { e.preventDefault(); menuParent.dataset.open === "true" ? close() : open(); });
    menuParent.addEventListener("mouseenter", () => { if (desktopMedia.matches) open(); });
    menuParent.addEventListener("mouseleave", () => { if (desktopMedia.matches) closeTimer = setTimeout(close, 120); });
    menuParent.addEventListener("focusout", e => { if (!menuParent.contains(e.relatedTarget)) closeTimer = setTimeout(close, 120); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && menuParent.dataset.open === "true") { close(); trigger.focus(); } });
    menu.addEventListener("keydown", e => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const items = $$("a", menu);
      const idx = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); items[(idx + 1) % items.length]?.focus(); }
      if (e.key === "ArrowUp")   { e.preventDefault(); items[(idx - 1 + items.length) % items.length]?.focus(); }
    });
  }

  $$("[data-accordion]").forEach(group => {
    const items = $$("[data-accordion-item]", group);
    items.forEach(item => {
      const btn = $("[data-accordion-trigger]", item);
      const panel = $("[data-accordion-panel]", item);
      if (!btn || !panel) return;
      panel.hidden = panel.hidden ?? true;
      btn.setAttribute("aria-expanded", String(!panel.hidden));
      btn.addEventListener("click", () => {
        const expanded = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!expanded));
        panel.hidden = expanded;
      });
    });
  });

  $$("[data-submenu-toggle]").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.getAttribute("aria-controls"));
      if (!target) return;
      const open = target.dataset.open === "true";
      target.dataset.open = String(!open);
      btn.setAttribute("aria-expanded", String(!open));
    });
  });

  const form = $("#contact-form");
  if (form) {
    const status = $("#contact-form-status");
    const fields = {
      name: $("#cf-name"), email: $("#cf-email"), type: $("#cf-type"),
      budget: $("#cf-budget"), details: $("#cf-details"),
    };
    const setError = (field, message) => {
      if (!field) return;
      field.setAttribute("aria-invalid", "true");
      const errId = field.getAttribute("aria-describedby");
      const errEl = errId ? document.getElementById(errId) : null;
      if (errEl) errEl.textContent = message;
    };
    const clearError = (field) => {
      if (!field) return;
      field.removeAttribute("aria-invalid");
      const errId = field.getAttribute("aria-describedby");
      const errEl = errId ? document.getElementById(errId) : null;
      if (errEl) errEl.textContent = "";
    };
    const validate = () => {
      let ok = true;
      Object.values(fields).forEach(clearError);
      if (!fields.name.value.trim()) { setError(fields.name, "Please enter your name."); ok = false; }
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(fields.email.value.trim())) { setError(fields.email, "Please enter a valid email address."); ok = false; }
      if (!fields.type.value) { setError(fields.type, "Please choose a project type."); ok = false; }
      if (fields.details.value.trim().length < 20) { setError(fields.details, "Please share at least a couple of sentences about the project."); ok = false; }
      return ok;
    };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validate()) {
        status.hidden = false;
        status.dataset.state = "error";
        status.textContent = "Please fix the highlighted fields and try again.";
        form.querySelector("[aria-invalid='true']")?.focus();
        return;
      }
      const endpoint = window.BEYIN_FORM_ENDPOINT;
      if (!endpoint) {
        status.hidden = false;
        status.dataset.state = "info";
        status.textContent = "This form is not yet connected to a backend. Please email beyinsoftware@gmail.com or message on WhatsApp at +8801725703033.";
        return;
      }
      status.hidden = false;
      status.dataset.state = "info";
      status.textContent = "Sending your message…";
      try {
        const data = Object.fromEntries(new FormData(form).entries());
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Request failed: " + res.status);
        form.reset();
        status.dataset.state = "success";
        status.textContent = "Thank you — your message has been received. We'll get back to you within one business day.";
      } catch (err) {
        status.dataset.state = "error";
        status.textContent = "Sorry, sending failed. Please email beyinsoftware@gmail.com directly.";
        console.error(err);
      }
    });
  }

  if (!prefersReduced && "IntersectionObserver" in window) {
    const targets = $$("[data-reveal]");
    if (targets.length) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.dataset.reveal = "in";
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
      targets.forEach(t => {
        t.style.opacity = "0";
        t.style.transform = "translateY(10px)";
        t.style.transition = "opacity 500ms var(--ease), transform 500ms var(--ease)";
        io.observe(t);
      });
      document.addEventListener("transitionend", (e) => {
        if (e.target.dataset?.reveal === "in") {
          e.target.style.removeProperty("opacity");
          e.target.style.removeProperty("transform");
          e.target.style.removeProperty("transition");
        }
      });
    }
  }
})();

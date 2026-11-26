/* Corp Assets: site interactions (no dependencies) */
(() => {
  'use strict';

  /**
   * Contact form endpoint.
   * Set this to a form-handling endpoint that accepts JSON POSTs
   * (e.g. a Formspree / Basin / Getform URL, or your own API).
   * It can also be set per-form via the form's data-endpoint attribute.
   */
  const FORM_ENDPOINT = '';
  const PHONE_DISPLAY = '+91-8860258676';
  const PHONE_HREF = 'tel:+918860258676';
  const EMAIL = 'puneet@corpassets.in';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- Page load state (drives hero entrance) ---------- */
  const markLoaded = () => root.classList.add('is-loaded');
  const heroImg = $('.hero-media img');
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  const imgReady = heroImg && !heroImg.complete
    ? new Promise((res) => { heroImg.addEventListener('load', res, { once: true }); heroImg.addEventListener('error', res, { once: true }); })
    : Promise.resolve();
  Promise.race([Promise.all([fontsReady, imgReady]), new Promise((r) => setTimeout(r, 1200))]).then(() => requestAnimationFrame(markLoaded));

  /* ---------- Year ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Header: scrolled + hide on scroll down ---------- */
  const header = $('[data-header]');
  let lastY = window.scrollY;
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    const goingDown = y > lastY;
    const navOpen = root.classList.contains('nav-open');
    header.classList.toggle('is-hidden', goingDown && y > 480 && !navOpen && !header.contains(document.activeElement));
    lastY = y;
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  const toggle = $('[data-nav-toggle]');
  const mobileNav = $('[data-mobile-nav]');
  const setNav = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr-only').textContent = open ? 'Close menu' : 'Open menu';
    root.classList.toggle('nav-open', open);
    if (open) {
      mobileNav.hidden = false;
      requestAnimationFrame(() => mobileNav.classList.add('is-open'));
      const first = mobileNav.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    } else {
      mobileNav.classList.remove('is-open');
      setTimeout(() => { if (!root.classList.contains('nav-open')) mobileNav.hidden = true; }, 350);
    }
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  mobileNav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('nav-open')) { setNav(false); toggle.focus(); }
  });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches) setNav(false); });

  /* ---------- Active nav link ---------- */
  const navLinks = $$('[data-nav]');
  const sectionIds = ['top', 'about', 'solutions', 'why-us', 'approach', 'growth', 'contact'];
  const navMap = { approach: 'why-us', growth: 'why-us' };
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = navMap[entry.target.id] || entry.target.id;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$('[data-reveal]');
  // Stagger siblings that reveal together
  revealEls.forEach((el) => {
    const parent = el.parentElement;
    const siblings = Array.from(parent.children).filter((c) => c.hasAttribute('data-reveal'));
    const i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty('--reveal-delay', `${Math.min(i, 5) * 0.08}s`);
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Growth chart draw ---------- */
  const growth = $('[data-growth]');
  if (growth) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      new IntersectionObserver((entries, obs) => {
        if (entries[0].isIntersecting) { growth.classList.add('is-visible'); obs.disconnect(); }
      }, { threshold: 0.3 }).observe(growth);
    } else growth.classList.add('is-visible');
  }

  /* ---------- Solutions tabs (WAI-ARIA tabs pattern) ---------- */
  const tabsRoot = $('[data-tabs]');
  let selectTab = () => {};
  if (tabsRoot) {
    const tabs = $$('[role="tab"]', tabsRoot);
    selectTab = (name, { focus = false } = {}) => {
      tabs.forEach((tab) => {
        const on = tab.dataset.tab === name;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        if (on) {
          if (panel.hidden) {
            panel.hidden = false;
            panel.classList.remove('is-entering');
            void panel.offsetWidth;
            if (!reduceMotion) panel.classList.add('is-entering');
          }
          if (focus) tab.focus();
          // keep the active tab visible in the horizontal (mobile) strip
          const strip = tab.parentElement;
          if (strip.scrollWidth > strip.clientWidth) {
            strip.scrollTo({ left: tab.offsetLeft - 20, behavior: reduceMotion ? 'auto' : 'smooth' });
          }
        } else {
          panel.hidden = true;
        }
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => selectTab(tab.dataset.tab));
      tab.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') next = tabs[0];
        if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTab(next.dataset.tab, { focus: true }); }
      });
    });
  }
  $$('[data-goto-tab]').forEach((a) => a.addEventListener('click', () => selectTab(a.dataset.gotoTab)));

  /* ---------- Partner marquee (duplicate for seamless loop) ---------- */
  const track = $('[data-marquee-track]');
  if (track) {
    Array.from(track.children).forEach((li) => {
      const clone = li.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      const img = clone.querySelector('img');
      if (img) img.alt = '';
      track.appendChild(clone);
    });
  }

  /* ---------- Map: load when near viewport ---------- */
  const map = $('[data-map]');
  if (map) {
    const load = () => { if (!map.src) map.src = map.dataset.src; };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries, obs) => {
        if (entries[0].isIntersecting) { load(); obs.disconnect(); }
      }, { rootMargin: '400px 0px' }).observe(map);
    } else load();
  }

  /* ---------- Contact form ---------- */
  const form = $('[data-contact-form]');
  if (form) {
    const status = $('[data-form-status]', form);
    const submit = $('[data-submit]', form);
    const label = $('.btn-label', submit);
    const rules = {
      name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name.'),
      email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
      phone: (v) => (v.replace(/[^\d]/g, '').length >= 8 ? '' : 'Please enter a valid phone number.'),
      message: (v) => (v.trim().length >= 10 ? '' : 'Please tell us a little more (at least 10 characters).'),
    };
    const validateField = (name) => {
      const input = form.elements[name];
      const msg = rules[name](input.value);
      const field = input.closest('.field');
      const err = document.getElementById(`${input.id}-err`);
      field.classList.toggle('has-error', Boolean(msg));
      input.setAttribute('aria-invalid', String(Boolean(msg)));
      if (err) { err.textContent = msg; input.setAttribute('aria-describedby', err.id); }
      return !msg;
    };
    Object.keys(rules).forEach((name) => {
      const input = form.elements[name];
      input.addEventListener('blur', () => { if (input.value) validateField(name); });
      input.addEventListener('input', () => { if (input.closest('.field').classList.contains('has-error')) validateField(name); });
    });

    const setStatus = (html, type) => {
      status.className = `form-status${type ? ` is-${type}` : ''}`;
      status.innerHTML = html;
    };
    const fallback = `Please email us at <a href="mailto:${EMAIL}">${EMAIL}</a> or call <a href="${PHONE_HREF}">${PHONE_DISPLAY}</a>.`;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      setStatus('', '');
      const results = Object.keys(rules).map(validateField);
      if (results.includes(false)) {
        const firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }
      if (form.elements.website.value) return; // honeypot: silently drop bots

      const endpoint = form.dataset.endpoint || FORM_ENDPOINT;
      if (!endpoint) {
        // No form service configured: hand the enquiry to the visitor's email app, pre-filled.
        const f = form.elements;
        const subject = `Website enquiry${f.interest.value ? ` – ${f.interest.value}` : ''} – ${f.name.value.trim()}`;
        const body = [
          `Name: ${f.name.value.trim()}`,
          f.company.value.trim() ? `Company: ${f.company.value.trim()}` : null,
          `Email: ${f.email.value.trim()}`,
          `Phone: ${f.phone.value.trim()}`,
          f.interest.value ? `Area of interest: ${f.interest.value}` : null,
          '',
          f.message.value.trim(),
        ].filter((line) => line !== null).join('\n');
        window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        setStatus(`Your email app should now open with your enquiry ready to send. If it doesn’t, email us at <a href="mailto:${EMAIL}">${EMAIL}</a> or call <a href="${PHONE_HREF}">${PHONE_DISPLAY}</a>.`, 'success');
        return;
      }

      const data = Object.fromEntries(new FormData(form).entries());
      delete data.website;
      submit.disabled = true;
      submit.classList.add('is-loading');
      label.textContent = 'Sending…';
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        form.reset();
        setStatus('Thank you. Your enquiry has been sent and our team will be in touch shortly.', 'success');
      } catch (err) {
        setStatus(`Sorry, we couldn’t send your enquiry just now. ${fallback}`, 'error');
      } finally {
        submit.disabled = false;
        submit.classList.remove('is-loading');
        label.textContent = 'Send enquiry';
      }
    });
  }
})();

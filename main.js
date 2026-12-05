(() => {
  // Mobile menu toggle
  const toggle = document.querySelector('[data-nav-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Product catalogue filter
  const filterButtons = document.querySelectorAll('[data-filter]');
  const cards = document.querySelectorAll('[data-category]');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-filter');
      filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      cards.forEach((card) => {
        const cats = (card.getAttribute('data-category') || '').split(' ');
        card.hidden = target !== 'all' && !cats.includes(target);
      });
    });
  });

  // Pre-fill RFQ select when clicking "Request specs" on a product card
  const panelSelect = document.getElementById('rfq-panel');
  document.querySelectorAll('[data-inquire]').forEach((link) => {
    link.addEventListener('click', () => {
      const val = link.getAttribute('data-inquire');
      if (panelSelect && val) {
        panelSelect.value = val;
      }
    });
  });

  // Mobile Services vs Company Profile tab switcher
  const serviceTabs = document.querySelectorAll('[data-service-tab]');
  const servicePanels = document.querySelectorAll('[data-service-panel]');
  serviceTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-service-tab');
      serviceTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      servicePanels.forEach((p) => {
        p.classList.toggle('is-active', p.getAttribute('data-service-panel') === target);
      });
    });
  });

  // Footer accordions: collapsed on mobile (<768px) to save space, always open on desktop
  const footerAccs = document.querySelectorAll('[data-footer-acc]');
  if (footerAccs.length) {
    const mqDesktop = window.matchMedia('(min-width: 768px)');
    const syncFooterAcc = () => {
      footerAccs.forEach((el) => {
        el.open = mqDesktop.matches;
      });
    };
    syncFooterAcc();
    if (mqDesktop.addEventListener) mqDesktop.addEventListener('change', syncFooterAcc);
  }

  // Owner photo graceful loader: keep <img> hidden until assets/client/owner-prabhakar-mahajan.jpg exists and loads
  const ownerImg = document.querySelector('[data-owner-photo]');
  if (ownerImg) {
    const showPhoto = () => { ownerImg.hidden = false; ownerImg.classList.add('is-loaded'); };
    const hidePhoto = () => { ownerImg.hidden = true; ownerImg.classList.remove('is-loaded'); };
    ownerImg.addEventListener('load', showPhoto);
    ownerImg.addEventListener('error', hidePhoto);
    if (ownerImg.complete) {
      if (ownerImg.naturalWidth > 0) showPhoto();
      else hidePhoto();
    }
  }

  // Enterprise RFQ form validation and clear feedback
  const form = document.querySelector('[data-rfq-form]');
  const statusEl = document.querySelector('[data-rfq-status]');
  if (form && statusEl) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;

      const checks = [
        { id: 'rfq-name', test: (v) => v.trim().length >= 2 },
        { id: 'rfq-phone', test: (v) => v.replace(/\D/g, '').length >= 7 },
        { id: 'rfq-email', test: (v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
        { id: 'rfq-panel', test: (v) => v.trim().length > 0 }
      ];

      checks.forEach(({ id, test }) => {
        const input = document.getElementById(id);
        const err = document.getElementById(`${id}-err`);
        if (!input) return;
        const ok = test(input.value);
        input.setAttribute('aria-invalid', String(!ok));
        if (err) err.hidden = ok;
        if (!ok && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        statusEl.hidden = true;
        firstInvalid.focus();
        return;
      }

      const name = document.getElementById('rfq-name').value.trim();
      const company = (document.getElementById('rfq-company')?.value || '').trim();
      const phone = document.getElementById('rfq-phone').value.trim();
      const email = (document.getElementById('rfq-email')?.value || '').trim();
      const panel = document.getElementById('rfq-panel').value;
      const specs = (document.getElementById('rfq-specs')?.value || '').trim();

      const subject = encodeURIComponent(`RFQ: ${panel} — ${company || name}`);
      const body = encodeURIComponent(
        `Name: ${name}\n` +
        (company ? `Company / Plant: ${company}\n` : '') +
        `Phone: ${phone}\n` +
        (email ? `Email: ${email}\n` : '') +
        `Panel / Service: ${panel}\n` +
        (specs ? `Load & Specifications:\n${specs}\n` : '')
      );

      statusEl.hidden = false;
      statusEl.innerHTML =
        `<strong>Enquiry ready for ${panel}.</strong> ` +
        `Opening email to maha.control@gmail.com, or call/WhatsApp <a href="tel:+919422283734">94222 83734</a> directly.`;

      const recipient = form.getAttribute('data-recipient') || 'maha.control@gmail.com';
      window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
    });
  }
})();

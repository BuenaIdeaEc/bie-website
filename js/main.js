const DEFAULT_LANGUAGE = 'es';
let currentLanguage = localStorage.getItem('bie-language') || DEFAULT_LANGUAGE;

function updatePageContent() {
  document.querySelectorAll('[data-es][data-en]').forEach(el => {
    const text = currentLanguage === 'es' ? el.getAttribute('data-es') : el.getAttribute('data-en');
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      el.placeholder = text;
    } else {
      el.innerHTML = text;
    }
  });
  document.documentElement.setAttribute('lang', currentLanguage);
  const indicator = document.getElementById('lang-indicator');
  if (indicator) indicator.textContent = currentLanguage.toUpperCase();
}

function toggleLanguage() {
  currentLanguage = currentLanguage === 'es' ? 'en' : 'es';
  localStorage.setItem('bie-language', currentLanguage);
  updatePageContent();
}

function initNavScroll() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;
  const handler = () => nav.classList.toggle('scrolled', window.scrollY > 50);
  window.addEventListener('scroll', handler, { passive: true });
  handler();
}

function initNavToggle() {
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('main-nav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('nav-mobile-open', !expanded);
  });
  document.addEventListener('click', e => {
    if (!nav.contains(e.target)) {
      toggle.setAttribute('aria-expanded', 'false');
      nav.classList.remove('nav-mobile-open');
    }
  });
}

function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if (!counters.length) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-target'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const duration = 1500;
      const step = target / (duration / 16);
      let current = 0;
      const tick = () => {
        current = Math.min(current + step, target);
        el.textContent = Math.floor(current) + suffix;
        if (current < target) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(el => observer.observe(el));
}

function initCarousel() {
  const track = document.getElementById('testimonials-track');
  if (!track) return;
  const cards = Array.from(track.querySelectorAll('.testimonial-card'));
  const dots = Array.from(document.querySelectorAll('.carousel-dots .dot'));
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  if (!cards.length) return;
  let current = 0;
  let autoInterval;

  const show = idx => {
    cards.forEach((c, i) => { c.hidden = i !== idx; });
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === idx);
      d.setAttribute('aria-selected', String(i === idx));
    });
    current = idx;
  };

  const next = () => show((current + 1) % cards.length);
  const prev = () => show((current - 1 + cards.length) % cards.length);

  cards.forEach((c, i) => { if (i !== 0) c.hidden = true; });
  if (nextBtn) nextBtn.addEventListener('click', () => { clearInterval(autoInterval); next(); autoInterval = setInterval(next, 5000); });
  if (prevBtn) prevBtn.addEventListener('click', () => { clearInterval(autoInterval); prev(); autoInterval = setInterval(next, 5000); });
  dots.forEach((d, i) => d.addEventListener('click', () => { clearInterval(autoInterval); show(i); autoInterval = setInterval(next, 5000); }));
  autoInterval = setInterval(next, 5000);
}

function initAccordions() {
  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.closest('.accordion-item');
      const wasActive = item.classList.contains('active');
      item.closest('.accordion').querySelectorAll('.accordion-item').forEach(i => i.classList.remove('active'));
      if (!wasActive) item.classList.add('active');
    });
  });
}

function setActiveNavLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  updatePageContent();
  const langBtn = document.getElementById('lang-btn');
  if (langBtn) langBtn.addEventListener('click', toggleLanguage);
  initNavScroll();
  initNavToggle();
  initCounters();
  initCarousel();
  initAccordions();
  setActiveNavLink();
});

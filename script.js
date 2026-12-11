/* ============================================================
   MOMENTUM BARBERSHOP & SPA — Application Logic
   ============================================================ */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Set dynamic year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Loader ---------- */
  const hideLoader = () => document.body.classList.add('is-loaded');
  window.addEventListener('load', () => setTimeout(hideLoader, 300));
  setTimeout(hideLoader, 3200); // safety fallback

  /* ---------- Toast ---------- */
  const toast = document.getElementById('toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3400);
  }

  /* ---------- Placeholder links (reviews / socials) ---------- */
  document.querySelectorAll('[data-placeholder]').forEach((el) => {
    el.addEventListener('click', (event) => {
      event.preventDefault();
      showToast(el.dataset.placeholder || 'This link will be added once verified.');
    });
  });

  /* ---------- Mobile navigation ---------- */
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];

  function setMenu(open) {
    if (!navToggle || !mobileMenu) return;
    navToggle.classList.toggle('is-open', open);
    mobileMenu.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    if (open) {
      const first = mobileMenu.querySelector('.mobile-menu-nav a');
      if (first) setTimeout(() => first.focus(), 350);
    } else {
      navToggle.focus();
    }
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
    menuLinks.forEach((link) => link.addEventListener('click', () => setMenu(false)));
  }

  /* ---------- Scroll handling (header, parallax, back-to-top) ---------- */
  const header = document.getElementById('siteHeader');
  const backTop = document.getElementById('backTop');
  const heroBg = document.querySelector('.hero-bg');
  const heroSection = document.querySelector('.hero');
  const heroInner = document.querySelector('.hero-inner');
  const scrollIndicator = document.querySelector('.scroll-indicator');

  let ticking = false;
  function handleScroll() {
    const y = window.scrollY || window.pageYOffset;

    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (backTop) backTop.classList.toggle('is-visible', y > 600);

    if (!prefersReducedMotion && heroSection) {
      const heroHeight = heroSection.offsetHeight;
      if (y < heroHeight + 200 && heroBg) {
        heroBg.style.transform = `scale(1.06) translateY(${y * 0.22}px)`;
        heroBg.style.opacity = String(1 - Math.min(y / (heroHeight * 0.9), 0.55));
      }
      if (heroInner && heroHeight) {
        const p = Math.min(y / (heroHeight * 0.75), 0.92);
        heroInner.style.opacity = String(1 - p);
        heroInner.style.transform = `translateY(${y * 0.16}px)`;
      }
      if (scrollIndicator) scrollIndicator.style.opacity = String(1 - Math.min(y / 140, 1));
    }
    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(handleScroll);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  handleScroll();

  /* ---------- Back to top ---------- */
  if (backTop) {
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- Scrollspy ---------- */
  const navAnchors = Array.from(document.querySelectorAll('.nav-desktop a[href^="#"], .mobile-menu-nav a[href^="#"]'));
  const sections = navAnchors
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter((s, i, arr) => s && arr.indexOf(s) === i);

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navAnchors.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
          }
        });
      },
      { rootMargin: '-38% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Gallery lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxFigure = document.getElementById('lightboxFigure');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const galleryLinks = Array.from(document.querySelectorAll('.gallery-link'));
  let currentIndex = 0;
  let lastFocused = null;

  function show(index) {
    currentIndex = (index + galleryLinks.length) % galleryLinks.length;
    const link = galleryLinks[currentIndex];
    const figure = link.closest('figure');
    const img = link.querySelector('img');
    const caption = figure ? (figure.querySelector('.gallery-caption') || {}).textContent || '' : '';

    lightboxImg.src = link.href;
    lightboxImg.alt = img ? img.alt : '';
    if (lightboxCaption) lightboxCaption.textContent = caption.trim();

    // Preload neighbouring images for smooth transitions
    const next = galleryLinks[(currentIndex + 1) % galleryLinks.length];
    const prev = galleryLinks[(currentIndex - 1 + galleryLinks.length) % galleryLinks.length];
    [next, prev].forEach((l) => {
      const p = new Image();
      p.src = l.href;
    });
  }

  function openLightbox(index) {
    if (!lightbox || !galleryLinks.length) return;
    lastFocused = document.activeElement;
    show(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    lightboxImg.src = '';
    if (lastFocused) lastFocused.focus();
  }

  galleryLinks.forEach((link, i) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      openLightbox(i);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => show(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => show(currentIndex + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox || event.target === lightboxFigure) closeLightbox();
    });
  }

  /* ---------- Global keyboard handling ---------- */
  document.addEventListener('keydown', (event) => {
    const lightboxOpen = lightbox && lightbox.classList.contains('is-open');
    const menuOpen = mobileMenu && mobileMenu.classList.contains('open');

    if (event.key === 'Escape') {
      if (lightboxOpen) {
        closeLightbox();
        return;
      }
      if (menuOpen) {
        setMenu(false);
        return;
      }
    }

    if (lightboxOpen) {
      if (event.key === 'ArrowLeft') { event.preventDefault(); show(currentIndex - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); show(currentIndex + 1); }
    }
  });
})();

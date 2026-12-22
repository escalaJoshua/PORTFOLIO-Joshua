(function () {
  'use strict';

  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const themeToggle = document.getElementById('theme-toggle');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const toastEl = document.getElementById('toast');
  const printBtn = document.getElementById('print-resume-btn');
  const yearEl = document.getElementById('current-year');

  // Keep footer year accurate without dipping below 2026
  if (yearEl) {
    const year = Math.max(2026, new Date().getFullYear());
    yearEl.textContent = String(year);
  }

  // Toast helper
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  // Theme switcher with persistence
  function getCurrentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('je-portfolio-theme', theme);
    } catch (e) {
      // Ignore storage errors in private browsing contexts
    }
    if (themeToggle) {
      const nextLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      themeToggle.setAttribute('aria-label', nextLabel);
    }
  }

  if (themeToggle) {
    setTheme(getCurrentTheme());
    themeToggle.addEventListener('click', function () {
      const next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
      setTheme(next);
    });
  }

  // Sticky header border on scroll
  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  // Mobile navigation drawer
  function closeMobileMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.hidden = true;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileMenu.hidden = isOpen;
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeMobileMenu();
      }
    });

    document.addEventListener('click', function (event) {
      if (
        !mobileMenu.hidden &&
        header &&
        !header.contains(event.target)
      ) {
        closeMobileMenu();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 760 && !mobileMenu.hidden) {
        closeMobileMenu();
      }
    });
  }

  // One-click email copy
  document.querySelectorAll('[data-copy-email]').forEach(function (button) {
    button.addEventListener('click', function () {
      const email = button.getAttribute('data-copy-email');
      if (!email) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          function () {
            showToast('Email copied: ' + email);
          },
          function () {
            fallbackCopy(email);
          }
        );
      } else {
        fallbackCopy(email);
      }
    });
  });

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      showToast('Email copied: ' + text);
    } catch (e) {
      showToast('Email: ' + text);
    }
    document.body.removeChild(textarea);
  }

  // Print / Save PDF view
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  // Reusable media lightbox modal (profile photo & certificate previews)
  const photoTrigger = document.getElementById('profile-photo-trigger');
  const photoLightbox = document.getElementById('photo-lightbox');
  const lightboxCloseBtn = document.getElementById('lightbox-close');
  const lightboxImg = photoLightbox ? photoLightbox.querySelector('.lightbox-img') : null;
  const lightboxCaption = document.getElementById('lightbox-caption');
  let activeLightboxTrigger = null;

  function openLightbox(options) {
    if (!photoLightbox || !lightboxImg) return;
    const opts = options || {};
    lightboxImg.src = opts.src || 'assets/profile.jpg';
    lightboxImg.alt = opts.alt || 'Full portrait of Joshua Escala';
    if (lightboxCaption) {
      lightboxCaption.textContent = opts.caption || 'Joshua Escala · Software QA Analyst & Developer';
    }
    photoLightbox.classList.toggle('is-wide', Boolean(opts.wide));
    activeLightboxTrigger = opts.trigger || null;
    photoLightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxCloseBtn) {
      lightboxCloseBtn.focus();
    }
  }

  function closeLightbox() {
    if (!photoLightbox || photoLightbox.hidden) return;
    photoLightbox.hidden = true;
    photoLightbox.classList.remove('is-wide');
    document.body.style.overflow = '';
    if (activeLightboxTrigger) {
      activeLightboxTrigger.focus();
      activeLightboxTrigger = null;
    }
  }

  if (photoLightbox) {
    if (photoTrigger) {
      photoTrigger.addEventListener('click', function () {
        openLightbox({
          src: 'assets/profile.jpg',
          alt: 'Full portrait of Joshua Escala',
          caption: 'Joshua Escala · Software QA Analyst & Developer',
          wide: false,
          trigger: photoTrigger
        });
      });
    }

    document.querySelectorAll('[data-cert-image]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const src = btn.getAttribute('data-cert-image');
        const title = btn.getAttribute('data-cert-title') || 'Certificate';
        const issuer = btn.getAttribute('data-cert-issuer') || '';
        if (!src) return;
        openLightbox({
          src: src,
          alt: title + (issuer ? ' — ' + issuer : ''),
          caption: title + (issuer ? ' · ' + issuer : ''),
          wide: true,
          trigger: btn
        });
      });
    });

    if (lightboxCloseBtn) {
      lightboxCloseBtn.addEventListener('click', closeLightbox);
    }

    photoLightbox.querySelectorAll('[data-close-lightbox]').forEach(function (el) {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !photoLightbox.hidden) {
        closeLightbox();
      }
    });
  }

  // Certification category filters
  const certFilterBtns = Array.from(document.querySelectorAll('[data-cert-filter]'));
  const certItems = Array.from(document.querySelectorAll('#cert-list .cert-item'));

  function applyCertFilter(category) {
    let lastVisible = null;
    certItems.forEach(function (item) {
      const match = category === 'all' || item.getAttribute('data-cert-category') === category;
      item.hidden = !match;
      item.classList.remove('is-last-visible');
      if (match) {
        lastVisible = item;
      }
    });
    if (lastVisible) {
      lastVisible.classList.add('is-last-visible');
    }
  }

  if (certFilterBtns.length > 0 && certItems.length > 0) {
    certFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const category = btn.getAttribute('data-cert-filter') || 'all';
        certFilterBtns.forEach(function (other) {
          const isActive = other === btn;
          other.classList.toggle('is-active', isActive);
          other.setAttribute('aria-pressed', String(isActive));
        });
        applyCertFilter(category);
      });
    });
  }

  // Active nav link indicator via IntersectionObserver
  const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link, .mobile-nav-link'));
  const desktopNavLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link'));
  const sections = desktopNavLinks
    .map(function (link) {
      const href = link.getAttribute('href');
      return href && href.startsWith('#') ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(function (link) {
              link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
            });
          }
        });
      },
      {
        rootMargin: '-25% 0px -60% 0px',
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  // Subtle progressive reveal on scroll
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    root.classList.add('js-reveal');
    const revealEls = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -40px 0px',
        threshold: 0.08
      }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }
})();

/* ─────────────────────────────────────────────────────────────────
   TINTIN.CX — Interactions
   ───────────────────────────────────────────────────────────────── */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /* ── Custom cursor ──────────────────────────────────────────────── */
  const isTouch = window.matchMedia('(pointer: coarse)').matches;

  if (!isTouch) {
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');
    let followerX = 0, followerY = 0;
    let cursorX = 0, cursorY = 0;
    let rafId;

    document.addEventListener('mousemove', (e) => {
      cursorX = e.clientX;
      cursorY = e.clientY;
      cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;
    });

    // Follower lags behind with lerp
    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function animateFollower() {
      followerX = lerp(followerX, cursorX, 0.12);
      followerY = lerp(followerY, cursorY, 0.12);
      follower.style.transform = `translate(${followerX}px, ${followerY}px) translate(-50%, -50%)`;
      rafId = requestAnimationFrame(animateFollower);
    }

    animateFollower();

    // Hover state on interactive elements
    const interactiveSelector = 'a, button, [role="button"], .work-card-header';

    document.body.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelector)) {
        document.body.classList.add('cursor-hover');
      }
    });

    document.body.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelector)) {
        document.body.classList.remove('cursor-hover');
      }
    });

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => {
      cursor.style.opacity = '0';
      follower.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
      cursor.style.opacity = '1';
      follower.style.opacity = '';
    });
  }

  /* ── Scroll reveal (IntersectionObserver) ───────────────────────── */
  function initReveal() {
    if (prefersReducedMotion) {
      // Make everything visible immediately
      document.querySelectorAll('.reveal').forEach((el) => {
        el.classList.add('is-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  }

  /* ── Hero entrance (fires once on load) ─────────────────────────── */
  function initHeroEntrance() {
    if (prefersReducedMotion) return;

    // Hero elements are .reveal — trigger them after a brief delay
    // so the page paint is complete before animation starts
    const heroReveals = document.querySelectorAll('.hero .reveal');
    let delay = 200;

    heroReveals.forEach((el) => {
      setTimeout(() => {
        el.classList.add('is-visible');
      }, delay);
      delay += 130;
    });
  }

  /* ── Sticky nav background ───────────────────────────────────────── */
  function initNav() {
    const nav = document.querySelector('.nav');
    if (!nav) return;

    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 60);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run once on load
  }

  /* ── Smooth internal link scroll with offset ─────────────────────── */
  function initSmoothScroll() {
    const NAV_HEIGHT = 80;

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;

        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  /* ── Work accordion ─────────────────────────────────────────────── */
  function initWorkCards() {
    const cards = document.querySelectorAll('.work-card');

    cards.forEach((card) => {
      const header = card.querySelector('.work-card-header');

      header.addEventListener('click', () => {
        const isOpen = card.classList.contains('is-open');

        // Close all other cards
        cards.forEach((c) => {
          if (c !== card) {
            c.classList.remove('is-open');
            c.querySelector('.work-card-header').setAttribute('aria-expanded', 'false');
          }
        });

        // Toggle this one
        card.classList.toggle('is-open', !isOpen);
        header.setAttribute('aria-expanded', String(!isOpen));

        // Update cursor if mouse is already inside this card
        document.body.classList.toggle('cursor-on-dark', !isOpen);
      });

      // Whole-card area cursor tracking — mouseenter/leave don't fire on child crossings
      card.addEventListener('mouseenter', () => {
        if (card.classList.contains('is-open')) {
          document.body.classList.add('cursor-on-dark');
        }
      });

      card.addEventListener('mouseleave', () => {
        document.body.classList.remove('cursor-on-dark');
      });
    });
  }

  /* ── Hero photo entrance + parallax ─────────────────────────────── */
  function initHeroParallax() {
    const wrap = document.querySelector('.hero-photo-wrap');
    if (!wrap) return;

    const hero = document.querySelector('.hero');

    if (!prefersReducedMotion) {
      // Entrance: delayed after hero text reveals
      const ENTRANCE_DELAY    = 350;
      const ENTRANCE_DURATION = 700;

      setTimeout(() => {
        wrap.classList.add('photo-entered');

        // After entrance completes, hand transform over to scroll JS
        setTimeout(() => {
          // Remove transform from transition so scroll can drive it directly
          wrap.style.transition = 'none';

          window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            if (scrollY > hero.offsetHeight * 1.1) return;
            // Negative Y = image rises slower than page → parallax depth
            wrap.style.transform = `translateY(${-scrollY * 0.5}px)`;
          }, { passive: true });
        }, ENTRANCE_DURATION + 50);
      }, ENTRANCE_DELAY);
    } else {
      wrap.classList.add('photo-entered');
    }
  }

  /* ── Init ───────────────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    initReveal();
    initHeroEntrance();
    initNav();
    initSmoothScroll();
    initWorkCards();
    initHeroParallax();
  });
})();

/**
 * Maham — Personal Portfolio Interactive Script
 * Pure vanilla JavaScript, zero external dependencies.
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------
   * Elements
   * ------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');

  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');
  const navOverlay = document.getElementById('nav-overlay');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  const parallaxCard = document.getElementById('hero-parallax-card');
  const revealItems = Array.from(document.querySelectorAll('.reveal'));

  const skillCards = Array.from(document.querySelectorAll('.skill-card'));
  const skillFocusLabel = document.getElementById('skill-focus-label');
  const skillFocusText = document.getElementById('skill-focus-text');

  const contactForm = document.getElementById('contact-form');
  const nameInput = document.getElementById('sender-name');
  const emailInput = document.getElementById('sender-email');
  const subjectInput = document.getElementById('message-subject');
  const messageInput = document.getElementById('message-body');
  const charCounter = document.getElementById('char-counter');
  const formFeedback = document.getElementById('form-feedback');
  const draftPreview = document.getElementById('draft-preview');
  const copyDraftBtn = document.getElementById('copy-draft-btn');
  const dismissFeedbackBtn = document.getElementById('dismiss-feedback-btn');

  const currentYearEl = document.getElementById('current-year');

  /* ------------------------------------------------------------
   * 1. Current Year in Footer
   * ------------------------------------------------------------ */
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------
   * 2. Scroll Effects (Header, Progress Bar, Back to Top)
   * ------------------------------------------------------------ */
  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${progress.toFixed(2)}%`;
    }

    if (header) {
      header.classList.toggle('scrolled', scrollTop > 24);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', scrollTop > 420);
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  /* ------------------------------------------------------------
   * 3. Mobile Navigation Drawer
   * ------------------------------------------------------------ */
  function setMenuOpen(isOpen) {
    if (!navToggle || !siteNav || !navOverlay) return;

    siteNav.classList.toggle('is-open', isOpen);
    navToggle.classList.toggle('is-open', isOpen);
    navOverlay.classList.toggle('is-visible', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      const currentlyOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });
  }

  if (navOverlay) {
    navOverlay.addEventListener('click', function () {
      setMenuOpen(false);
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      setMenuOpen(false);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && siteNav && siteNav.classList.contains('is-open')) {
      setMenuOpen(false);
      if (navToggle) navToggle.focus();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 768 && siteNav && siteNav.classList.contains('is-open')) {
      setMenuOpen(false);
    }
  });

  /* ------------------------------------------------------------
   * 4. Active Navigation Link Highlighting
   * ------------------------------------------------------------ */
  function setActiveNavLink(sectionId) {
    navLinks.forEach(function (link) {
      const target = link.getAttribute('href');
      const isActive = target === `#${sectionId}`;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        const visible = entries
          .filter(function (entry) {
            return entry.isIntersecting;
          })
          .sort(function (a, b) {
            return b.intersectionRatio - a.intersectionRatio;
          });

        if (visible.length > 0) {
          const id = visible[0].target.id;
          if (id === 'home') {
            navLinks.forEach(function (link) {
              link.classList.remove('active');
              link.removeAttribute('aria-current');
            });
          } else {
            setActiveNavLink(id);
          }
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sections.forEach(function (sec) {
      sectionObserver.observe(sec);
    });
  }

  /* ------------------------------------------------------------
   * 5. Subtle Reveal-on-Scroll Animations
   * ------------------------------------------------------------ */
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.getAttribute('data-delay') || 0);
          window.setTimeout(function () {
            el.classList.add('is-visible');
          }, delay);
          observer.unobserve(el);
        });
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.12,
      }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  /* ------------------------------------------------------------
   * 6. Subtle Pointer Tilt on Hero Card (Desktop Fine Pointer)
   * ------------------------------------------------------------ */
  if (parallaxCard && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    parallaxCard.addEventListener('pointermove', function (event) {
      const rect = parallaxCard.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      const rotateY = x * 7;
      const rotateX = -y * 7;
      parallaxCard.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });

    parallaxCard.addEventListener('pointerleave', function () {
      parallaxCard.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    });
  }

  /* ------------------------------------------------------------
   * 7. Interactive Skills Focus Panel
   * ------------------------------------------------------------ */
  const skillDetails = {
    html: {
      label: 'HTML — Practice Focus',
      text: 'I practice organizing documents with meaningful tags like header, main, section, article, and footer so pages stay readable, accessible, and easy to maintain.',
    },
    css: {
      label: 'CSS — Practice Focus',
      text: 'I focus on responsive layouts using Flexbox and Grid, harmonious spacing and typography, and clean visual polish that adapts smoothly from mobile to desktop.',
    },
    programming: {
      label: 'Basic Programming — Practice Focus',
      text: 'I build confidence in core concepts—variables, conditions, loops, and functions—aiming for simple, readable logic before optimizing or adding complexity.',
    },
    'problem-solving': {
      label: 'Problem Solving — Practice Focus',
      text: 'I approach unfamiliar problems step by step: clarifying what is asked, breaking tasks into smaller pieces, testing assumptions, and refining the solution.',
    },
  };

  function selectSkillCard(card) {
    const key = card.getAttribute('data-skill');
    const detail = skillDetails[key];
    if (!detail) return;

    skillCards.forEach(function (other) {
      other.classList.remove('is-selected');
      other.setAttribute('aria-pressed', 'false');
    });
    card.classList.add('is-selected');
    card.setAttribute('aria-pressed', 'true');

    if (skillFocusLabel) skillFocusLabel.textContent = detail.label;
    if (skillFocusText) skillFocusText.textContent = detail.text;
  }

  skillCards.forEach(function (card) {
    card.addEventListener('click', function () {
      selectSkillCard(card);
    });

    card.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectSkillCard(card);
      }
    });
  });

  /* ------------------------------------------------------------
   * 8. Contact Form Validation & Honest Local Draft Preview
   * ------------------------------------------------------------ */
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  let latestDraftText = '';

  function setFieldError(input, errorId, message) {
    const group = input.closest('.form-group');
    const errorEl = document.getElementById(errorId);
    const hasError = Boolean(message);

    if (group) group.classList.toggle('has-error', hasError);
    if (errorEl) errorEl.textContent = message;
    input.setAttribute('aria-invalid', String(hasError));
    return !hasError;
  }

  function validateName() {
    const value = nameInput.value.trim();
    if (!value) return setFieldError(nameInput, 'name-error', 'Please enter your name.');
    if (value.length < 2) {
      return setFieldError(nameInput, 'name-error', 'Name should be at least 2 characters.');
    }
    return setFieldError(nameInput, 'name-error', '');
  }

  function validateEmail() {
    const value = emailInput.value.trim();
    if (!value) return setFieldError(emailInput, 'email-error', 'Please enter your email address.');
    if (!emailPattern.test(value)) {
      return setFieldError(emailInput, 'email-error', 'Please enter a valid email address.');
    }
    return setFieldError(emailInput, 'email-error', '');
  }

  function validateSubject() {
    const value = subjectInput.value.trim();
    if (!value) return setFieldError(subjectInput, 'subject-error', 'Please enter a subject.');
    if (value.length < 3) {
      return setFieldError(subjectInput, 'subject-error', 'Subject should be at least 3 characters.');
    }
    return setFieldError(subjectInput, 'subject-error', '');
  }

  function validateMessage() {
    const value = messageInput.value.trim();
    if (!value) return setFieldError(messageInput, 'message-error', 'Please write a short message.');
    if (value.length < 10) {
      return setFieldError(messageInput, 'message-error', 'Message should be at least 10 characters.');
    }
    return setFieldError(messageInput, 'message-error', '');
  }

  function updateCharCounter() {
    if (!charCounter || !messageInput) return;
    const len = messageInput.value.length;
    const max = messageInput.getAttribute('maxlength') || '1000';
    charCounter.textContent = `${len} / ${max}`;
  }

  if (contactForm && nameInput && emailInput && subjectInput && messageInput) {
    messageInput.addEventListener('input', function () {
      updateCharCounter();
      if (messageInput.getAttribute('aria-invalid') === 'true') validateMessage();
    });

    nameInput.addEventListener('blur', validateName);
    emailInput.addEventListener('blur', validateEmail);
    subjectInput.addEventListener('blur', validateSubject);
    messageInput.addEventListener('blur', validateMessage);

    nameInput.addEventListener('input', function () {
      if (nameInput.getAttribute('aria-invalid') === 'true') validateName();
    });
    emailInput.addEventListener('input', function () {
      if (emailInput.getAttribute('aria-invalid') === 'true') validateEmail();
    });
    subjectInput.addEventListener('input', function () {
      if (subjectInput.getAttribute('aria-invalid') === 'true') validateSubject();
    });

    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();

      const okName = validateName();
      const okEmail = validateEmail();
      const okSubject = validateSubject();
      const okMessage = validateMessage();

      if (!okName || !okEmail || !okSubject || !okMessage) {
        const firstInvalid = contactForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const subject = subjectInput.value.trim();
      const message = messageInput.value.trim();

      latestDraftText = [
        `From: ${name} <${email}>`,
        `Subject: ${subject}`,
        '',
        message,
      ].join('\n');

      if (draftPreview) draftPreview.textContent = latestDraftText;
      if (formFeedback) {
        formFeedback.hidden = false;
        formFeedback.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'nearest',
        });
      }

      if (copyDraftBtn) copyDraftBtn.textContent = 'Copy Draft';
    });

    contactForm.addEventListener('reset', function () {
      window.setTimeout(function () {
        setFieldError(nameInput, 'name-error', '');
        setFieldError(emailInput, 'email-error', '');
        setFieldError(subjectInput, 'subject-error', '');
        setFieldError(messageInput, 'message-error', '');
        updateCharCounter();
        latestDraftText = '';
        if (formFeedback) formFeedback.hidden = true;
      }, 0);
    });

    if (copyDraftBtn) {
      copyDraftBtn.addEventListener('click', function () {
        if (!latestDraftText) return;

        const markCopied = function () {
          copyDraftBtn.textContent = 'Copied!';
          window.setTimeout(function () {
            copyDraftBtn.textContent = 'Copy Draft';
          }, 2200);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(latestDraftText)
            .then(markCopied)
            .catch(function () {
              fallbackCopy(latestDraftText, markCopied);
            });
        } else {
          fallbackCopy(latestDraftText, markCopied);
        }
      });
    }

    if (dismissFeedbackBtn && formFeedback) {
      dismissFeedbackBtn.addEventListener('click', function () {
        formFeedback.hidden = true;
        messageInput.focus();
      });
    }

    updateCharCounter();
  }

  function fallbackCopy(text, onSuccess) {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
      onSuccess();
    } catch (_err) {
      if (copyDraftBtn) copyDraftBtn.textContent = 'Select & Copy Manually';
    } finally {
      document.body.removeChild(temp);
    }
  }
})();

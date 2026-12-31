/**
 * Portfolio Main Orchestrator
 * ---------------------------------------------------------------------------
 * Handles theme & sunglasses portrait switching, hero neural canvas,
 * live Quezon City time, typing role effect, spotlight hover tracking,
 * custom desktop cursor, skills rendering & filtering, projects spotlight,
 * adaptive UI preview mockups, upgraded 3D carousel, modals (Project,
 * Interactive Resume, Ctrl+K Command Palette), validated Contact Form,
 * optional GitHub Activity loader, toasts, and Easter eggs.
 */
(function () {
  'use strict';

  var data = window.PORTFOLIO_DATA;
  if (!data) return;

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ========================================================================
     1. TOAST NOTIFICATIONS & CLIPBOARD UTILITY
     ======================================================================== */
  var toastContainer = document.getElementById('toastContainer');

  function showToast(message, type) {
    if (!toastContainer) return;
    var variant = type || 'info';
    var iconMap = {
      success: 'ti-circle-check',
      info: 'ti-sparkles',
      warn: 'ti-alert-triangle'
    };
    var toast = document.createElement('div');
    toast.className = 'toast toast--' + variant;
    toast.innerHTML =
      '<i class="ti ' + (iconMap[variant] || 'ti-info-circle') + '" aria-hidden="true"></i>' +
      '<span>' + escapeHtml(message) + '</span>';
    toastContainer.appendChild(toast);

    setTimeout(function () {
      toast.classList.add('is-leaving');
      setTimeout(function () {
        toast.remove();
      }, 240);
    }, 3100);
  }

  function copyText(text, label) {
    var name = label || 'Text';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast(name + ' copied to clipboard', 'success');
        },
        function () {
          fallbackCopy(text, name);
        }
      );
    } else {
      fallbackCopy(text, name);
    }
  }

  function fallbackCopy(text, name) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(name + ' copied to clipboard', 'success');
    } catch (err) {
      showToast('Could not copy automatically — please copy manually', 'warn');
    }
    ta.remove();
  }

  /* ========================================================================
     2. LOADING SCREEN
     ======================================================================== */
  function initLoader() {
    var loader = document.getElementById('pageLoader');
    if (!loader) return;
    var seen = false;
    try {
      seen = sessionStorage.getItem('lazo-loaded') === '1';
      sessionStorage.setItem('lazo-loaded', '1');
    } catch (e) {}

    if (prefersReducedMotion || seen) {
      loader.classList.add('is-done');
      return;
    }

    setTimeout(function () {
      loader.classList.add('is-done');
    }, 620);
  }

  /* ========================================================================
     3. THEME MANAGER & PORTRAIT SUNGLASSES SWAP
     ======================================================================== */
  var currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  var themeBtn = document.getElementById('themeBtn');
  var themeIcon = document.getElementById('themeIcon');
  var themeText = document.getElementById('themeText');
  var profilePics = document.getElementById('profilePics');
  var picDefault = document.getElementById('picDefault');
  var picHover = document.getElementById('picHover');
  var portraitModeLabel = document.getElementById('portraitModeLabel');

  // Preload all 4 portraits so swaps never flicker
  ['profile.png', 'profile_hover.png', 'dark-profile.png', 'dark-profile_hover.png'].forEach(function (src) {
    var img = new Image();
    img.src = src;
  });

  function applyTheme(theme, animateSwap) {
    currentTheme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    try {
      localStorage.setItem('lazo-theme', currentTheme);
    } catch (e) {}

    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', currentTheme === 'dark' ? '#060911' : '#f6f8fc');
    }

    if (themeIcon) {
      themeIcon.className = currentTheme === 'dark' ? 'ti ti-sun' : 'ti ti-moon';
    }
    if (themeText) {
      themeText.textContent = currentTheme === 'dark' ? 'Light' : 'Dark';
    }

    var pSet = data.person.portraits[currentTheme];
    if (portraitModeLabel) {
      portraitModeLabel.textContent = pSet.label;
    }

    if (picDefault && picHover) {
      if (animateSwap && profilePics) {
        profilePics.style.opacity = '0';
        setTimeout(function () {
          picDefault.src = pSet.default;
          picHover.src = pSet.hover;
          profilePics.style.opacity = '1';
        }, 170);
      } else {
        picDefault.src = pSet.default;
        picHover.src = pSet.hover;
      }
    }
  }

  function toggleTheme(silent) {
    var next = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
    if (!silent) {
      showToast(
        next === 'light' ? 'Light mode enabled — shades on!' : 'Dark mode enabled — night vision on',
        'info'
      );
    }
    return next;
  }

  /* ========================================================================
     4. LIVE QUEZON CITY LOCAL TIME (Asia/Manila)
     ======================================================================== */
  function getManilaTimeString(shortOnly) {
    try {
      var opts = shortOnly
        ? { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', hour12: true }
        : { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
      return new Intl.DateTimeFormat('en-US', opts).format(new Date()) + ' PHT';
    } catch (e) {
      return new Date().toLocaleTimeString() + ' PHT';
    }
  }

  function initLiveClocks() {
    var heroClock = document.getElementById('heroLocalTime');
    var contactClock = document.getElementById('contactLocalTime');
    var footerClock = document.getElementById('footerLocalTime');

    function tick() {
      var full = getManilaTimeString(false);
      var compact = getManilaTimeString(true);
      if (heroClock) heroClock.textContent = full;
      if (contactClock) contactClock.textContent = full;
      if (footerClock) footerClock.textContent = 'Quezon City · ' + compact;
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ========================================================================
     5. ANIMATED TEXT TYPING EFFECT
     ======================================================================== */
  function initTypingEffect() {
    var target = document.getElementById('typedRole');
    var roles = data.person.typingRoles;
    if (!target || !roles || !roles.length) return;
    if (prefersReducedMotion) {
      target.textContent = roles[0];
      return;
    }

    var roleIndex = 0;
    var charIndex = roles[0].length;
    var deleting = false;

    function step() {
      var phrase = roles[roleIndex];
      if (!deleting) {
        if (charIndex < phrase.length) {
          charIndex++;
          target.textContent = phrase.slice(0, charIndex);
          setTimeout(step, 54);
        } else {
          deleting = true;
          setTimeout(step, 2100);
        }
      } else {
        if (charIndex > 0) {
          charIndex--;
          target.textContent = phrase.slice(0, charIndex);
          setTimeout(step, 30);
        } else {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(step, 340);
        }
      }
    }

    setTimeout(function () {
      deleting = true;
      step();
    }, 2400);
  }

  /* ========================================================================
     6. INTERACTIVE HERO NEURAL CONSTELLATION CANVAS
     ======================================================================== */
  var burstParticles = [];

  function triggerParticleBurst() {
    var canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    var cx = canvas.width / 2;
    var cy = canvas.height / 2;
    for (var i = 0; i < 42; i++) {
      var angle = (Math.PI * 2 * i) / 42 + Math.random() * 0.2;
      var speed = 2.2 + Math.random() * 4.2;
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1
      });
    }
  }

  function initHeroCanvas() {
    var canvas = document.getElementById('heroCanvas');
    var section = document.getElementById('profile');
    if (!canvas || !section || prefersReducedMotion) return;

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var nodes = [];
    var pointer = { x: -9999, y: -9999 };
    var visible = true;
    var rafId = null;

    function resize() {
      var rect = section.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width));
      canvas.height = Math.max(1, Math.floor(rect.height));
      var count = Math.min(48, Math.max(20, Math.floor(canvas.width / 32)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.36,
          vy: (Math.random() - 0.5) * 0.36,
          r: 1.4 + Math.random() * 1.4
        });
      }
    }

    function draw() {
      if (!visible) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      var isLight = currentTheme === 'light';
      var dotColor = isLight ? '37, 99, 235' : '96, 165, 250';
      var linkColor = isLight ? '37, 99, 235' : '99, 102, 241';

      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;

        var dxp = pointer.x - n.x;
        var dyp = pointer.y - n.y;
        var distP = Math.sqrt(dxp * dxp + dyp * dyp);
        if (distP < 160 && distP > 1) {
          n.x -= (dxp / distP) * 0.35;
          n.y -= (dyp / distP) * 0.35;
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + dotColor + ', 0.45)';
        ctx.fill();

        for (var j = i + 1; j < nodes.length; j++) {
          var m = nodes[j];
          var dx = n.x - m.x;
          var dy = n.y - m.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 135) {
            var alpha = (1 - dist / 135) * (isLight ? 0.14 : 0.22);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = 'rgba(' + linkColor + ', ' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      // Easter egg burst particles
      for (var k = burstParticles.length - 1; k >= 0; k--) {
        var bp = burstParticles[k];
        bp.x += bp.vx;
        bp.y += bp.vy;
        bp.life -= 0.018;
        if (bp.life <= 0) {
          burstParticles.splice(k, 1);
        } else {
          ctx.beginPath();
          ctx.arc(bp.x, bp.y, 2.6, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(6, 182, 212, ' + bp.life.toFixed(2) + ')';
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(draw);
    }

    section.addEventListener('mousemove', function (e) {
      var rect = section.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });

    section.addEventListener('mouseleave', function () {
      pointer.x = -9999;
      pointer.y = -9999;
    });

    if ('IntersectionObserver' in window) {
      var visObs = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !rafId) {
          rafId = requestAnimationFrame(draw);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      });
      visObs.observe(section);
    }

    window.addEventListener('resize', resize);
    resize();
    rafId = requestAnimationFrame(draw);
  }

  /* ========================================================================
     7. CUSTOM DESKTOP CURSOR, SPOTLIGHT TRACKING & PORTRAIT TILT
     ======================================================================== */
  function initPointerEffects() {
    if (prefersReducedMotion) return;
    var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    // Spotlight tracking on cards via delegation
    document.addEventListener('mousemove', function (e) {
      var card = e.target.closest('.spotlight-card');
      if (card) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      }
    });

    // Subtle 3D tilt on Hero portrait card
    var portraitCard = document.getElementById('portraitCard');
    if (portraitCard) {
      portraitCard.addEventListener('mousemove', function (e) {
        var r = portraitCard.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        portraitCard.style.transform = 'rotateY(' + (x * 9).toFixed(2) + 'deg) rotateX(' + (-y * 9).toFixed(2) + 'deg)';
      });
      portraitCard.addEventListener('mouseleave', function () {
        portraitCard.style.transform = 'rotateY(0deg) rotateX(0deg)';
      });
    }

    // Custom desktop cursor dot + trailing ring
    var dot = document.getElementById('cursorDot');
    var ring = document.getElementById('cursorRing');
    if (!dot || !ring) return;

    var mx = -100, my = -100, rx = -100, ry = -100;
    var active = false;

    document.addEventListener('mousemove', function (e) {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      if (!active) {
        active = true;
        dot.classList.add('is-active');
        ring.classList.add('is-active');
      }
      var interactive = e.target.closest('a, button, input, textarea, .skill-card, .project-card, .portrait-card, .c-card');
      ring.classList.toggle('is-hovering', Boolean(interactive));
    });

    document.addEventListener('mouseleave', function () {
      active = false;
      dot.classList.remove('is-active');
      ring.classList.remove('is-active');
    });

    (function loopCursor() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      requestAnimationFrame(loopCursor);
    })();
  }

  /* ========================================================================
     8. SCROLL PROGRESS, BACK-TO-TOP, ACTIVE NAV SPY & REVEAL OBSERVER
     ======================================================================== */
  function scrollToSection(id) {
    var target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  }

  function initScrollChoreography() {
    var header = document.getElementById('siteHeader');
    var progressBar = document.getElementById('scrollProgress');
    var backToTop = document.getElementById('backToTop');
    var ringFill = document.getElementById('bttRingFill');
    var circumference = 2 * Math.PI * 19; // ~119.38
    var navLinks = document.querySelectorAll('.nav-link[data-section], .mobile-nav-link[data-section]');
    var sections = Array.prototype.slice.call(document.querySelectorAll('main > section[id]'));

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var scrollY = window.scrollY || window.pageYOffset;
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

        if (progressBar) progressBar.style.width = (pct * 100).toFixed(2) + '%';
        if (header) header.classList.toggle('scrolled', scrollY > 18);

        if (backToTop) {
          backToTop.classList.toggle('is-visible', scrollY > 420);
        }
        if (ringFill) {
          ringFill.style.strokeDashoffset = (circumference * (1 - pct)).toFixed(2);
        }

        // Active section spy
        var currentId = sections.length ? sections[0].id : 'profile';
        var triggerY = scrollY + 180;
        for (var i = 0; i < sections.length; i++) {
          if (sections[i].offsetTop <= triggerY) {
            currentId = sections[i].id;
          }
        }
        navLinks.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('data-section') === currentId);
        });

        ticking = false;
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }

    // Single clean IntersectionObserver for .reveal elements
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      var revObs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
      );
      document.querySelectorAll('.reveal').forEach(function (el) {
        revObs.observe(el);
      });
    } else {
      document.querySelectorAll('.reveal').forEach(function (el) {
        el.classList.add('is-visible');
      });
    }
  }

  /* ========================================================================
     9. CLEAN VECTOR SKILL ICONS & INTERACTIVE SKILLS SECTION
     ======================================================================== */
  var SKILL_ICONS = {
    html: '<svg viewBox="0 0 32 32" fill="none"><path d="M6 28L4 3H28L26 28L16 31L6 28Z" fill="#E44D26"/><path d="M26 5H16V29.5L24 27L26 5Z" fill="#F16529"/><path d="M9.5 17.5L8.5 8H24L23.5 11H11.5L12 14.5H23L22 24L16 26L10 24L9.5 19H12.5L13 21.5L16 22.5L19 21.5L19.5 17.5H9.5Z" fill="#fff"/></svg>',
    css: '<svg viewBox="0 0 32 32" fill="none"><path d="M6 28L4 3H28L26 28L16 31L6 28Z" fill="#1172B8"/><path d="M26 5H16V29.5L24 27L26 5Z" fill="#33AADD"/><path d="M19.5 17.5H9.5L9 14L17 11.5H9L8.5 8.5H24L23.5 12L17 14.5H23L22 24L16 26L10 24L9.5 19H12.5L13 21.5L16 22.5L19 21.5L19.5 17.5Z" fill="#fff"/></svg>',
    javascript: '<svg viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="6" fill="#F7DF1E"/><path d="M20.4 23.2c.6 1 1.4 1.8 2.9 1.8 1.2 0 2-.6 2-1.5 0-1-.8-1.4-2.2-2l-.7-.3c-2.2-.9-3.6-2-3.6-4.5 0-2.2 1.7-4 4.3-4 1.9 0 3.3.7 4.2 2.4l-2.3 1.5c-.5-.9-1-1.3-1.9-1.3-.9 0-1.4.6-1.4 1.3 0 .9.5 1.3 1.8 1.8l.8.3c2.5 1.1 4 2.2 4 4.7 0 2.7-2.1 4.2-5 4.2-2.8 0-4.6-1.3-5.5-3.1l2.6-1.3zm-10.5.3c.5.9.9 1.6 1.9 1.6 1 0 1.6-.4 1.6-1.9V12.8h3v10.3c0 3.1-1.8 4.5-4.5 4.5-2.4 0-3.8-1.3-4.5-2.8l2.5-1.3z" fill="#0B1324"/></svg>',
    php: '<svg viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="6" fill="#777BB3"/><text x="16" y="20" text-anchor="middle" fill="#fff" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="11">PHP</text></svg>',
    java: '<svg viewBox="0 0 32 32" fill="none"><path d="M16.1 8.4C22.6 3.3 19.3 0 19.3 0c.5 5.3-5.5 6.5-7.1 10.2-1.1 2.5.7 4.6 3.8 7.4-1.7-2.7-4.1-5.6.1-9.2z" fill="#E76F00"/><path d="M17.1 18.7s2-1.6.4-3.4c-5.3-6 5.8-8.8 5.8-8.8-6.8 3.3-5.8 5.2-4.1 7.6 1.9 2.5-2.1 4.6-2.1 4.6z" fill="#E76F00"/><path d="M22.9 23.4c6.1-3.1 3.3-6.1 1.3-5.7-.5.1-.7.2-.7.2s.2-.3.5-.4c3.9-1.3 6.9 4-1.2 6.1 0 0 .1-.1.1-.2zM10.2 19.5c-3.8-.5 2.1-1.9 2.1-1.9s-2.3-.1-5.1 1.2c-3.3 1.6 8.3 2.3 14.3.8l1.5-.8s-9.3 1.1-12.8.7zM12.6 25.7c-2.1-.2-.9-1-.9-1-5 1.4 3 4.2 9.4 1.5-1-.4-1.8-.9-1.8-.9-2.8.5-4.1.6-6.7.4zM28 29c-.2 2.7-9.2 3.3-15.1 2.9-3.8-.2-4.6-.8-4.6-.9 3.7.6 9.8.7 14.8-.2 4.5-.8 4.9-1.8 4.9-1.8z" fill="#5382A1"/></svg>',
    csharp: '<svg viewBox="0 0 32 32" fill="none"><path d="M16 2.5L28 9.4v13.2L16 29.5 4 22.6V9.4L16 2.5z" fill="#9B4F96"/><path d="M16 2.5L28 9.4v13.2L16 29.5V2.5z" fill="#68217A" fill-opacity="0.55"/><text x="16" y="20.2" text-anchor="middle" fill="#fff" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="11.5">C#</text></svg>',
    'ui-design': '<svg viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>',
    editing: '<svg viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88"/><path d="M14.47 14.48 20 20"/><path d="M8.12 8.12 12 12"/></svg>',
    'cyber-security': '<svg viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>'
  };

  function initSkillsSection() {
    var grid = document.getElementById('skillsGrid');
    var filterBar = document.getElementById('skillFilterBar');
    var foundationsEl = document.getElementById('academicFoundationsList');
    var roadmapEl = document.getElementById('learningRoadmapList');
    if (!grid) return;

    var activeCategory = 'all';

    function renderSkills(filterCat) {
      activeCategory = filterCat;
      var items = data.skills.filter(function (s) {
        return filterCat === 'all' || s.category === filterCat;
      });

      grid.innerHTML = items.map(function (s) {
        return (
          '<article class="skill-card spotlight-card" data-skill-id="' + escapeHtml(s.id) + '">' +
            '<div class="skill-card-head">' +
              '<div class="skill-icon-box">' + (SKILL_ICONS[s.id] || '') + '</div>' +
              '<div class="skill-title-group">' +
                '<h3 class="skill-name">' + escapeHtml(s.name) + '</h3>' +
                '<span class="skill-category-tag">' + escapeHtml(s.categoryLabel) + '</span>' +
              '</div>' +
            '</div>' +
            '<p class="skill-usage-note">' + escapeHtml(s.usage) + '</p>' +
          '</article>'
        );
      }).join('');
    }

    if (filterBar) {
      filterBar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-skill-filter]');
        if (!btn) return;
        var cat = btn.getAttribute('data-skill-filter');
        if (cat === activeCategory) return;
        filterBar.querySelectorAll('.filter-pill').forEach(function (pill) {
          var isSelected = pill === btn;
          pill.classList.toggle('active', isSelected);
          pill.setAttribute('aria-selected', String(isSelected));
        });
        renderSkills(cat);
      });
    }

    if (foundationsEl) {
      foundationsEl.innerHTML = data.academicFoundations.map(function (f) {
        return '<span class="tag-chip">' + escapeHtml(f) + '</span>';
      }).join('');
    }

    if (roadmapEl) {
      roadmapEl.innerHTML = data.learningRoadmap.map(function (r) {
        return '<span class="roadmap-chip"><strong>' + escapeHtml(r.name) + '</strong><small>' + escapeHtml(r.area) + '</small></span>';
      }).join('');
    }

    renderSkills('all');
  }

  /* ========================================================================
     10. ADAPTIVE PROJECT UI MOCKUPS, SHOWCASE, 3D CAROUSEL & MODAL
     ======================================================================== */
  function renderProjectMockup(type) {
    if (type === 'satti') {
      return (
        '<div class="ui-mockup" aria-hidden="true">' +
          '<div class="mockup-bar"><div class="mockup-dots"><span></span><span></span><span></span></div><span>masters-satti.php · Live Inventory</span></div>' +
          '<div class="mockup-body">' +
            '<div class="mockup-kpi-row">' +
              '<div class="mockup-kpi"><span>Mode</span><strong>Real-Time</strong></div>' +
              '<div class="mockup-kpi"><span>Stock Sync</span><strong>Auto</strong></div>' +
              '<div class="mockup-kpi"><span>Stack</span><strong>PHP / JS</strong></div>' +
            '</div>' +
            '<div class="mockup-list">' +
              '<div class="mockup-row"><span class="mockup-row-title">Satti Skewers Set</span><div class="mockup-bar-mini"><i style="width:82%"></i></div><span class="mockup-pill">In Stock</span></div>' +
              '<div class="mockup-row"><span class="mockup-row-title">House Spicy Sauce</span><div class="mockup-bar-mini"><i style="width:45%"></i></div><span class="mockup-pill mockup-pill--warn">Restock Soon</span></div>' +
              '<div class="mockup-row"><span class="mockup-row-title">Online Order #104</span><span class="mockup-pill mockup-pill--blue">Stock Deducted</span></div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    if (type === 'sarjen') {
      return (
        '<div class="ui-mockup" aria-hidden="true">' +
          '<div class="mockup-bar"><div class="mockup-dots"><span></span><span></span><span></span></div><span>sarjen-ops.php · Order Tracker</span></div>' +
          '<div class="mockup-body">' +
            '<div class="mockup-kpi-row">' +
              '<div class="mockup-kpi"><span>Orders</span><strong>Online</strong></div>' +
              '<div class="mockup-kpi"><span>Inventory</span><strong>Monitored</strong></div>' +
              '<div class="mockup-kpi"><span>Engine</span><strong>PHP Web</strong></div>' +
            '</div>' +
            '<div class="mockup-list">' +
              '<div class="mockup-row"><span class="mockup-row-title">Customer Order Queue</span><span class="mockup-pill">Synced</span></div>' +
              '<div class="mockup-row"><span class="mockup-row-title">Catalog Stock Level</span><div class="mockup-bar-mini"><i style="width:76%"></i></div><span class="mockup-pill mockup-pill--blue">Live</span></div>' +
              '<div class="mockup-row"><span class="mockup-row-title">Dispatch Ready Log</span><span class="mockup-pill">Tracked</span></div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    if (type === 'martease') {
      return (
        '<div class="ui-mockup" aria-hidden="true">' +
          '<div class="mockup-bar"><div class="mockup-dots"><span></span><span></span><span></span></div><span>MartEase.java · Storefront &amp; Cart</span></div>' +
          '<div class="mockup-body">' +
            '<div class="mockup-kpi-row">' +
              '<div class="mockup-kpi"><span>Catalog</span><strong>Listings</strong></div>' +
              '<div class="mockup-kpi"><span>Cart</span><strong>Active</strong></div>' +
              '<div class="mockup-kpi"><span>Checkout</span><strong>End-to-End</strong></div>' +
            '</div>' +
            '<div class="mockup-list">' +
              '<div class="mockup-row"><span class="mockup-row-title">Product Listing Module</span><span class="mockup-pill mockup-pill--blue">Java OOP</span></div>' +
              '<div class="mockup-row"><span class="mockup-row-title">Shopping Cart State</span><span class="mockup-pill">Qty &amp; Totals</span></div>' +
              '<div class="mockup-row"><span class="mockup-row-title">Checkout Pipeline</span><span class="mockup-pill">Validated</span></div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="ui-mockup" aria-hidden="true">' +
        '<div class="mockup-bar"><div class="mockup-dots"><span></span><span></span><span></span></div><span>RestaurantOrdering.java · POS UI</span></div>' +
        '<div class="mockup-body">' +
          '<div class="mockup-kpi-row">' +
            '<div class="mockup-kpi"><span>Menu UI</span><strong>Java</strong></div>' +
            '<div class="mockup-kpi"><span>History</span><strong>Saved</strong></div>' +
            '<div class="mockup-kpi"><span>Flow</span><strong>Structured</strong></div>' +
          '</div>' +
          '<div class="mockup-list">' +
            '<div class="mockup-row"><span class="mockup-row-title">Customer Order Entry</span><span class="mockup-pill">Active UI</span></div>' +
            '<div class="mockup-row"><span class="mockup-row-title">Past Order History</span><span class="mockup-pill mockup-pill--blue">Viewable</span></div>' +
            '<div class="mockup-row"><span class="mockup-row-title">Data Flow Controller</span><span class="mockup-pill">Verified</span></div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderProjectButtons(proj, compact) {
    var cls = compact ? ' btn-sm' : '';
    var html =
      '<button type="button" class="btn-primary' + cls + '" data-inspect-project="' + escapeHtml(proj.id) + '">' +
        '<i class="ti ti-eye" aria-hidden="true"></i><span>Inspect Details</span>' +
      '</button>';

    if (proj.liveUrl) {
      html +=
        '<a href="' + escapeHtml(proj.liveUrl) + '" target="_blank" rel="noopener noreferrer" class="btn-glass' + cls + '">' +
          '<i class="ti ti-external-link" aria-hidden="true"></i><span>Live Demo</span>' +
        '</a>';
    }

    if (proj.repoUrl) {
      html +=
        '<a href="' + escapeHtml(proj.repoUrl) + '" target="_blank" rel="noopener noreferrer" class="btn-secondary' + cls + '">' +
          '<i class="ti ti-brand-github" aria-hidden="true"></i><span>GitHub Repo</span>' +
        '</a>';
    } else {
      html +=
        '<button type="button" class="btn-secondary' + cls + '" data-inquire-project="' + escapeHtml(proj.title) + '">' +
          '<i class="ti ti-message-code" aria-hidden="true"></i><span>Request Walkthrough</span>' +
        '</button>';
    }

    return html;
  }

  function initProjectsSection(app) {
    var featuredEl = document.getElementById('featuredProjectCard');
    var gridEl = document.getElementById('projectsGrid');
    var filterBar = document.getElementById('projectFilterBar');
    var viewGridBtn = document.getElementById('viewGridBtn');
    var viewCarouselBtn = document.getElementById('viewCarouselBtn');
    var carouselWrap = document.getElementById('projectsCarouselWrap');
    if (!gridEl) return;

    // 1. Featured Spotlight
    var featured = data.projects.find(function (p) { return p.featured; }) || data.projects[0];
    if (featuredEl && featured) {
      featuredEl.innerHTML =
        '<div class="featured-project-visual">' +
          renderProjectMockup(featured.previewType) +
        '</div>' +
        '<div class="featured-project-body">' +
          '<span class="featured-badge"><i class="ti ti-star-filled" aria-hidden="true"></i> Featured Build · #' + escapeHtml(featured.number) + '</span>' +
          '<h3>' + escapeHtml(featured.title) + '</h3>' +
          '<p>' + escapeHtml(featured.details) + '</p>' +
          '<ul class="featured-highlights">' +
            featured.highlights.slice(0, 3).map(function (h) {
              return '<li><i class="ti ti-check" aria-hidden="true"></i><span>' + escapeHtml(h) + '</span></li>';
            }).join('') +
          '</ul>' +
          '<div class="stack-badges">' +
            featured.stack.map(function (t) { return '<span class="stack-badge">' + escapeHtml(t) + '</span>'; }).join('') +
          '</div>' +
          '<div class="project-actions">' + renderProjectButtons(featured, false) + '</div>' +
        '</div>';
    }

    // 2. Filterable Bento Grid
    function renderGrid(cat) {
      var list = data.projects.filter(function (p) {
        return cat === 'all' || p.category === cat;
      });
      gridEl.innerHTML = list.map(function (proj) {
        return (
          '<article class="project-card spotlight-card">' +
            '<div class="project-card-media">' +
              renderProjectMockup(proj.previewType) +
            '</div>' +
            '<div class="project-card-body">' +
              '<div class="project-card-top">' +
                '<span class="project-num">PROJECT ' + escapeHtml(proj.number) + '</span>' +
                '<span class="project-cat-pill">' + escapeHtml(proj.categoryLabel) + '</span>' +
              '</div>' +
              '<h3>' + escapeHtml(proj.title) + '</h3>' +
              '<p>' + escapeHtml(proj.summary) + '</p>' +
              '<div class="stack-badges">' +
                proj.stack.map(function (t) { return '<span class="stack-badge">' + escapeHtml(t) + '</span>'; }).join('') +
              '</div>' +
              '<div class="project-actions">' + renderProjectButtons(proj, true) + '</div>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    if (filterBar) {
      filterBar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-project-filter]');
        if (!btn) return;
        var cat = btn.getAttribute('data-project-filter');
        filterBar.querySelectorAll('.filter-pill').forEach(function (pill) {
          var active = pill === btn;
          pill.classList.toggle('active', active);
          pill.setAttribute('aria-selected', String(active));
        });
        renderGrid(cat);
      });
    }

    renderGrid('all');

    // 3. Upgraded 3D Interactive Carousel
    var carouselInitialized = false;
    var carouselApi = null;

    function setupCarousel() {
      if (carouselInitialized) return;
      carouselInitialized = true;

      var stage = document.getElementById('stage');
      var scene = document.getElementById('scene');
      var dotsEl = document.getElementById('carousel-dots');
      var prevBtn = document.getElementById('carousel-prev');
      var nextBtn = document.getElementById('carousel-next');
      var pauseBtn = document.getElementById('carousel-pause');
      var pauseIcon = document.getElementById('pause-icon');
      if (!stage || !scene || !dotsEl) return;

      var iconById = {
        'masters-satti': 'ti-flame',
        sarjen: 'ti-package',
        martease: 'ti-shopping-cart',
        'restaurant-ordering': 'ti-tools-kitchen-2'
      };

      stage.innerHTML = data.projects.map(function (proj, i) {
        return (
          '<div class="c-card" data-idx="' + i + '" data-project-id="' + escapeHtml(proj.id) + '">' +
            '<div class="c-card-visual">' +
              '<div class="c-card-icon"><i class="ti ' + (iconById[proj.id] || 'ti-code') + '" aria-hidden="true"></i></div>' +
              '<span class="c-card-num">#' + escapeHtml(proj.number) + '</span>' +
            '</div>' +
            '<div class="c-card-body">' +
              '<span class="project-cat-pill" style="align-self:flex-start">' + escapeHtml(proj.stack.join(' · ')) + '</span>' +
              '<h3>' + escapeHtml(proj.title) + '</h3>' +
              '<p>' + escapeHtml(proj.summary) + '</p>' +
              '<span style="font-size:0.78rem;font-weight:600;color:var(--accent);display:inline-flex;align-items:center;gap:5px;">Inspect Details <i class="ti ti-arrow-right"></i></span>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      var cards = stage.querySelectorAll('.c-card');
      var N = cards.length;
      var angleStep = 360 / N;
      var currentAngle = 0;
      var targetAngle = 0;
      var autoId = null;
      var paused = false;
      var isDragging = false;
      var moved = false;
      var dragStartX = 0;
      var dragStartAngle = 0;
      var running = false;

      dotsEl.innerHTML = '';
      var dots = [];
      for (var i = 0; i < N; i++) {
        (function (idx) {
          var d = document.createElement('button');
          d.type = 'button';
          d.className = 'carousel-dot';
          d.setAttribute('aria-label', 'Project ' + (idx + 1));
          d.addEventListener('click', function () {
            goTo(idx);
            resetAuto();
          });
          dotsEl.appendChild(d);
          dots.push(d);
        })(i);
      }

      function getActiveIndex() {
        var norm = (((-targetAngle) % 360) + 360) % 360;
        return Math.round(norm / angleStep) % N;
      }

      function updateDots() {
        var active = getActiveIndex();
        dots.forEach(function (d, idx) {
          d.classList.toggle('active', idx === active);
        });
      }

      function applyTransforms() {
        var radius = window.innerWidth < 720 ? 270 : 480;
        cards.forEach(function (card, idx) {
          var cardAngle = idx * angleStep + currentAngle;
          var rad = (cardAngle * Math.PI) / 180;
          var x = Math.sin(rad) * radius;
          var z = Math.cos(rad) * radius - radius;
          var rotY = -cardAngle;
          var cosA = Math.cos(rad);
          var scale = 0.68 + 0.32 * ((cosA + 1) / 2);
          var opacity = 0.28 + 0.72 * ((cosA + 1) / 2);
          card.style.transform =
            'translateX(' + x.toFixed(1) + 'px) translateZ(' + z.toFixed(1) + 'px) rotateY(' + rotY.toFixed(1) + 'deg) scale(' + scale.toFixed(3) + ')';
          card.style.opacity = opacity.toFixed(3);
          card.style.zIndex = Math.round(cosA * 100 + 100);
          card.style.pointerEvents = cosA > 0.8 ? 'auto' : 'none';
        });
      }

      function animate() {
        if (!running) return;
        currentAngle = currentAngle + (targetAngle - currentAngle) * 0.09;
        if (Math.abs(currentAngle - targetAngle) < 0.02) currentAngle = targetAngle;
        applyTransforms();
        updateDots();
        requestAnimationFrame(animate);
      }

      function goTo(idx) {
        var cur = getActiveIndex();
        var diff = idx - cur;
        if (diff > N / 2) diff -= N;
        if (diff < -N / 2) diff += N;
        targetAngle -= diff * angleStep;
      }

      function next() { targetAngle -= angleStep; }
      function prev() { targetAngle += angleStep; }

      function startAuto() {
        clearInterval(autoId);
        if (prefersReducedMotion || paused) return;
        autoId = setInterval(function () {
          if (!isDragging && running) next();
        }, 3600);
      }

      function resetAuto() {
        if (!paused) startAuto();
      }

      if (nextBtn) nextBtn.addEventListener('click', function () { next(); resetAuto(); });
      if (prevBtn) prevBtn.addEventListener('click', function () { prev(); resetAuto(); });
      if (pauseBtn) {
        pauseBtn.addEventListener('click', function () {
          paused = !paused;
          if (pauseIcon) pauseIcon.className = paused ? 'ti ti-player-play' : 'ti ti-player-pause';
          if (paused) clearInterval(autoId); else startAuto();
        });
      }

      stage.addEventListener('click', function (e) {
        if (moved) return;
        var card = e.target.closest('.c-card');
        if (card) {
          app.openProjectModal(card.getAttribute('data-project-id'));
        }
      });

      scene.addEventListener('mousedown', function (e) {
        isDragging = true;
        moved = false;
        dragStartX = e.clientX;
        dragStartAngle = targetAngle;
        clearInterval(autoId);
      });

      window.addEventListener('mousemove', function (e) {
        if (!isDragging) return;
        var delta = e.clientX - dragStartX;
        if (Math.abs(delta) > 6) moved = true;
        targetAngle = dragStartAngle + delta * 0.25;
      });

      window.addEventListener('mouseup', function () {
        if (!isDragging) return;
        isDragging = false;
        targetAngle = Math.round(targetAngle / angleStep) * angleStep;
        resetAuto();
      });

      scene.addEventListener('touchstart', function (e) {
        isDragging = true;
        moved = false;
        dragStartX = e.touches[0].clientX;
        dragStartAngle = targetAngle;
        clearInterval(autoId);
      }, { passive: true });

      window.addEventListener('touchmove', function (e) {
        if (!isDragging) return;
        var delta = e.touches[0].clientX - dragStartX;
        if (Math.abs(delta) > 6) moved = true;
        targetAngle = dragStartAngle + delta * 0.25;
      }, { passive: true });

      window.addEventListener('touchend', function () {
        if (!isDragging) return;
        isDragging = false;
        targetAngle = Math.round(targetAngle / angleStep) * angleStep;
        resetAuto();
      });

      carouselApi = {
        start: function () {
          if (running) return;
          running = true;
          applyTransforms();
          animate();
          startAuto();
        },
        stop: function () {
          running = false;
          clearInterval(autoId);
        }
      };
    }

    // View mode toggle (Grid vs 3D Showcase)
    if (viewGridBtn && viewCarouselBtn && carouselWrap) {
      viewGridBtn.addEventListener('click', function () {
        viewGridBtn.classList.add('active');
        viewGridBtn.setAttribute('aria-pressed', 'true');
        viewCarouselBtn.classList.remove('active');
        viewCarouselBtn.setAttribute('aria-pressed', 'false');
        gridEl.classList.remove('hidden');
        carouselWrap.classList.add('hidden');
        if (carouselApi) carouselApi.stop();
      });

      viewCarouselBtn.addEventListener('click', function () {
        viewCarouselBtn.classList.add('active');
        viewCarouselBtn.setAttribute('aria-pressed', 'true');
        viewGridBtn.classList.remove('active');
        viewGridBtn.setAttribute('aria-pressed', 'false');
        gridEl.classList.add('hidden');
        carouselWrap.classList.remove('hidden');
        setupCarousel();
        if (carouselApi) carouselApi.start();
      });
    }

    // Delegate Inspect & Request Walkthrough buttons
    document.addEventListener('click', function (e) {
      var inspectBtn = e.target.closest('[data-inspect-project]');
      if (inspectBtn) {
        app.openProjectModal(inspectBtn.getAttribute('data-inspect-project'));
        return;
      }
      var inquireBtn = e.target.closest('[data-inquire-project]');
      if (inquireBtn) {
        var title = inquireBtn.getAttribute('data-inquire-project');
        closeAllModals();
        scrollToSection('contact');
        var subj = document.getElementById('contactSubject');
        var msg = document.getElementById('contactMessage');
        if (subj) subj.value = 'Project Walkthrough Inquiry: ' + title;
        if (msg) {
          msg.focus();
          if (!msg.value.trim()) {
            msg.value = 'Hi Frodolfre, I would love to learn more about "' + title + '" and see a code/demo walkthrough.';
            msg.dispatchEvent(new Event('input'));
          }
        }
        showToast('Contact form pre-filled for ' + title, 'info');
      }
    });
  }

  /* ========================================================================
     11. OPTIONAL LIVE GITHUB ACTIVITY (ONLY IF USERNAME IS CONFIGURED)
     ======================================================================== */
  function initGithubActivity() {
    var handle = (data.integrations && data.integrations.githubUsername || '').trim();
    var container = document.getElementById('githubActivityWrap');
    if (!handle || !container) return;

    container.className = 'github-activity-wrap spotlight-card reveal is-visible';
    container.innerHTML = '<p style="font-size:0.88rem;color:var(--text-secondary);">Loading live GitHub activity for <strong>@' + escapeHtml(handle) + '</strong>...</p>';

    Promise.all([
      fetch('https://api.github.com/users/' + encodeURIComponent(handle)).then(function (r) { if (!r.ok) throw new Error('User fetch failed'); return r.json(); }),
      fetch('https://api.github.com/users/' + encodeURIComponent(handle) + '/repos?sort=updated&per_page=3').then(function (r) { if (!r.ok) throw new Error('Repos fetch failed'); return r.json(); })
    ]).then(function (res) {
      var user = res[0];
      var repos = Array.isArray(res[1]) ? res[1] : [];
      container.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">' +
          '<div>' +
            '<span class="section-kicker" style="margin-bottom:8px;"><i class="ti ti-brand-github"></i> Live GitHub Activity</span>' +
            '<h3 style="font-size:1.25rem;">@' + escapeHtml(user.login) + ' · ' + escapeHtml(String(user.public_repos || 0)) + ' Public Repositories</h3>' +
          '</div>' +
          '<a href="' + escapeHtml(user.html_url) + '" target="_blank" rel="noopener noreferrer" class="btn-secondary btn-sm">' +
            '<span>View GitHub Profile</span><i class="ti ti-external-link"></i>' +
          '</a>' +
        '</div>' +
        '<div class="github-repos-grid">' +
          repos.map(function (repo) {
            return (
              '<a href="' + escapeHtml(repo.html_url) + '" target="_blank" rel="noopener noreferrer" class="github-repo-card">' +
                '<strong style="font-size:0.94rem;">' + escapeHtml(repo.name) + '</strong>' +
                '<p style="font-size:0.8rem;color:var(--text-secondary);flex:1;">' + escapeHtml(repo.description || 'Repository on GitHub') + '</p>' +
                '<div style="display:flex;gap:12px;font-family:var(--font-mono);font-size:0.72rem;color:var(--text-muted);">' +
                  '<span>' + escapeHtml(repo.language || 'Code') + '</span>' +
                  '<span>★ ' + escapeHtml(String(repo.stargazers_count || 0)) + '</span>' +
                '</div>' +
              '</a>'
            );
          }).join('') +
        '</div>';
    }).catch(function () {
      container.classList.add('hidden');
    });
  }

  /* ========================================================================
     12. JOURNEY TIMELINE RENDERER
     ======================================================================== */
  function initJourneyTimeline() {
    var container = document.getElementById('journeyTimeline');
    if (!container) return;

    container.innerHTML = data.timeline.map(function (item) {
      return (
        '<article class="timeline-item spotlight-card reveal">' +
          '<span class="timeline-node" aria-hidden="true"></span>' +
          '<div class="timeline-meta">' +
            '<span class="timeline-type">' + escapeHtml(item.type) + '</span>' +
            '<span class="timeline-status">' + escapeHtml(item.status) + '</span>' +
          '</div>' +
          '<h3>' + escapeHtml(item.title) + '</h3>' +
          '<p class="timeline-org">' + escapeHtml(item.organization) + '</p>' +
          '<p class="timeline-desc">' + escapeHtml(item.description) + '</p>' +
          '<div class="stack-badges">' +
            item.tags.map(function (t) { return '<span class="stack-badge">' + escapeHtml(t) + '</span>'; }).join('') +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  /* ========================================================================
     13. MODALS: PROJECT DETAILS, INTERACTIVE RESUME & CTRL+K COMMAND PALETTE
     ======================================================================== */
  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach(function (m) {
      m.classList.add('hidden');
    });
    document.body.classList.remove('modal-open');
  }

  function openModal(backdropId) {
    closeAllModals();
    var el = document.getElementById(backdropId);
    if (!el) return;
    el.classList.remove('hidden');
    document.body.classList.add('modal-open');
  }

  function openProjectModal(projectId) {
    var proj = data.projects.find(function (p) { return p.id === projectId; });
    var content = document.getElementById('projectModalContent');
    if (!proj || !content) return;

    content.innerHTML =
      '<div class="pm-header">' +
        '<span class="project-cat-pill">PROJECT ' + escapeHtml(proj.number) + ' · ' + escapeHtml(proj.categoryLabel) + '</span>' +
        '<h2 id="projectModalTitle">' + escapeHtml(proj.title) + '</h2>' +
        '<p class="pm-role">' + escapeHtml(proj.role) + '</p>' +
      '</div>' +
      '<div class="pm-preview">' + renderProjectMockup(proj.previewType) + '</div>' +
      '<div class="pm-section">' +
        '<h3>Overview</h3>' +
        '<p>' + escapeHtml(proj.details) + '</p>' +
      '</div>' +
      '<div class="pm-section">' +
        '<h3>Key Capabilities</h3>' +
        '<ul class="featured-highlights">' +
          proj.highlights.map(function (h) {
            return '<li><i class="ti ti-check" aria-hidden="true"></i><span>' + escapeHtml(h) + '</span></li>';
          }).join('') +
        '</ul>' +
      '</div>' +
      '<div class="pm-section">' +
        '<h3>Technology Stack</h3>' +
        '<div class="stack-badges">' +
          proj.stack.map(function (t) { return '<span class="stack-badge">' + escapeHtml(t) + '</span>'; }).join('') +
        '</div>' +
      '</div>' +
      '<div class="pm-footer">' +
        (proj.liveUrl
          ? '<a href="' + escapeHtml(proj.liveUrl) + '" target="_blank" rel="noopener noreferrer" class="btn-primary"><i class="ti ti-external-link"></i><span>View Live Project</span></a>'
          : '') +
        (proj.repoUrl
          ? '<a href="' + escapeHtml(proj.repoUrl) + '" target="_blank" rel="noopener noreferrer" class="btn-glass"><i class="ti ti-brand-github"></i><span>GitHub Repository</span></a>'
          : '<button type="button" class="btn-primary" data-inquire-project="' + escapeHtml(proj.title) + '"><i class="ti ti-message-code"></i><span>Request Demo / Code Walkthrough</span></button>') +
        '<button type="button" class="btn-secondary" data-close-modal="projectModalBackdrop">Close</button>' +
      '</div>';

    openModal('projectModalBackdrop');
  }

  function buildResumeHtml() {
    var p = data.person;
    return (
      '<div class="resume-sheet-header">' +
        '<div>' +
          '<h3>' + escapeHtml(p.fullName) + '</h3>' +
          '<p class="resume-sheet-role">' + escapeHtml(p.primaryTitle) + ' · BSIT Student (STI Fairview)</p>' +
        '</div>' +
        '<div class="resume-contact-list">' +
          '<span>' + escapeHtml(p.contact.email) + '</span>' +
          '<span>' + escapeHtml(p.contact.phone) + '</span>' +
          '<span>' + escapeHtml(p.location.city) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="resume-block">' +
        '<h4>Profile Summary</h4>' +
        '<p>' + escapeHtml(p.bio) + '</p>' +
      '</div>' +
      '<div class="resume-two-col">' +
        '<div class="resume-block">' +
          '<h4>Education</h4>' +
          '<p><strong>Bachelor of Science in Information Technology</strong><br />STI Fairview · Quezon City, Philippines</p>' +
          '<p style="margin-top:6px;">Coursework: ' + escapeHtml(data.academicFoundations.join(', ')) + '.</p>' +
        '</div>' +
        '<div class="resume-block">' +
          '<h4>Career Objective</h4>' +
          '<p>Aspiring Full Stack Developer focused on building efficient, user-friendly web and software applications while growing into React, Node.js, databases, and cloud services.</p>' +
        '</div>' +
      '</div>' +
      '<div class="resume-block">' +
        '<h4>Verified Technical Skills</h4>' +
        '<div class="stack-badges">' +
          data.skills.map(function (s) {
            return '<span class="stack-badge">' + escapeHtml(s.name) + '</span>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="resume-block">' +
        '<h4>Academic &amp; Applied Projects</h4>' +
        '<div class="resume-project-list">' +
          data.projects.map(function (proj) {
            return (
              '<div class="resume-project-item">' +
                '<header><strong>' + escapeHtml(proj.title) + '</strong><span>' + escapeHtml(proj.stack.join(' · ')) + '</span></header>' +
                '<p>' + escapeHtml(proj.summary) + '</p>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  function buildPrintResumeHtml() {
    var p = data.person;
    return (
      '<div class="pr-header">' +
        '<div><h1>' + escapeHtml(p.fullName) + '</h1><div class="pr-role">' + escapeHtml(p.primaryTitle) + ' · Aspiring Full Stack Developer</div></div>' +
        '<div class="pr-contact">' +
          escapeHtml(p.contact.email) + '<br />' +
          escapeHtml(p.contact.phone) + '<br />' +
          escapeHtml(p.location.city) +
        '</div>' +
      '</div>' +
      '<div class="pr-section"><h2>Profile</h2><p>' + escapeHtml(p.bio) + '</p></div>' +
      '<div class="pr-section"><h2>Education</h2>' +
        '<div class="pr-item"><div class="pr-item-head"><span>Bachelor of Science in Information Technology (BSIT)</span><span>Current</span></div>' +
        '<div class="pr-item-sub">STI Fairview — Quezon City, Philippines</div>' +
        '<p>Focus areas: ' + escapeHtml(data.academicFoundations.join(', ')) + '.</p></div>' +
      '</div>' +
      '<div class="pr-section"><h2>Technical Skills</h2>' +
        '<p class="pr-skills-line"><strong>Core Skills:</strong> ' +
          data.skills.map(function (s) { return escapeHtml(s.name); }).join(' · ') +
        '</p>' +
        '<p class="pr-skills-line"><strong>Learning Roadmap:</strong> ' +
          data.learningRoadmap.map(function (r) { return escapeHtml(r.name); }).join(', ') +
        '</p>' +
      '</div>' +
      '<div class="pr-section"><h2>Selected Projects</h2>' +
        data.projects.map(function (proj) {
          return (
            '<div class="pr-item">' +
              '<div class="pr-item-head"><span>' + escapeHtml(proj.title) + '</span><span>' + escapeHtml(proj.stack.join(', ')) + '</span></div>' +
              '<p>' + escapeHtml(proj.summary) + '</p>' +
            '</div>'
          );
        }).join('') +
      '</div>' +
      '<div class="pr-section"><h2>Hands-On Experience &amp; Collaboration</h2>' +
        '<p>' + escapeHtml(data.aboutCards[1].summary) + '</p>' +
      '</div>'
    );
  }

  function downloadStandaloneResume() {
    if (data.integrations && data.integrations.resumeUrl) {
      var a = document.createElement('a');
      a.href = data.integrations.resumeUrl;
      a.download = '';
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('Downloading resume PDF...', 'success');
      return;
    }

    var doc =
      '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Resume — ' +
      escapeHtml(data.person.fullName) +
      '</title><style>body{font-family:Arial,sans-serif;max-width:780px;margin:32px auto;padding:0 24px;color:#0f172a;line-height:1.55}h1{margin:0 0 4px}h2{font-size:13px;text-transform:uppercase;letter-spacing:.1em;color:#1d4ed8;border-bottom:1px solid #cbd5e1;padding-bottom:4px;margin-top:22px}.pr-header{display:flex;justify-content:space-between;border-bottom:2px solid #1d4ed8;padding-bottom:12px}.pr-contact{text-align:right;font-size:13px;color:#334155}.pr-role{color:#1d4ed8;font-weight:700}.pr-item-head{display:flex;justify-content:space-between;font-weight:700;margin-top:10px}.pr-item-sub{color:#475569;font-size:13px}</style></head><body>' +
      buildPrintResumeHtml() +
      '</body></html>';

    var blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'Frodolfre-Rodrigo-Lazo-V-Resume.html';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('Resume file downloaded (print it to save as PDF anytime)', 'success');
  }

  function initResumeModal() {
    var bodyEl = document.getElementById('resumeModalBody');
    var printEl = document.getElementById('printResumeSheet');
    if (bodyEl) bodyEl.innerHTML = buildResumeHtml();
    if (printEl) printEl.innerHTML = buildPrintResumeHtml();

    var printBtn = document.getElementById('printResumeModalBtn');
    var dlBtn = document.getElementById('downloadHtmlResumeBtn');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }
    if (dlBtn) {
      dlBtn.addEventListener('click', downloadStandaloneResume);
    }
  }

  function initCommandPalette(app) {
    var cmdInput = document.getElementById('cmdInput');
    var cmdResults = document.getElementById('cmdResults');
    if (!cmdInput || !cmdResults) return;

    var commands = [
      { title: 'Go to Home', desc: 'Top hero & quick highlights', group: 'Navigate', icon: 'ti-home', run: function () { scrollToSection('profile'); } },
      { title: 'Go to About Me', desc: 'Bio, education, goals & interests', group: 'Navigate', icon: 'ti-user', run: function () { scrollToSection('about'); } },
      { title: 'Go to Technical Skills', desc: 'Filter 9 verified skills & roadmap', group: 'Navigate', icon: 'ti-cpu', run: function () { scrollToSection('skills'); } },
      { title: 'Go to Projects Showcase', desc: 'Grid & 3D carousel of 4 projects', group: 'Navigate', icon: 'ti-layout-grid', run: function () { scrollToSection('projects'); } },
      { title: 'Go to Education & Journey', desc: 'STI Fairview BSIT & project timeline', group: 'Navigate', icon: 'ti-timeline', run: function () { scrollToSection('journey'); } },
      { title: 'Focus Developer Terminal', desc: 'Run CLI commands like help, skills, sunglasses', group: 'Action', icon: 'ti-terminal-2', run: function () { app.focusTerminal(); } },
      { title: 'Go to Contact Section', desc: 'Validated form, email & socials', group: 'Navigate', icon: 'ti-mail', run: function () { scrollToSection('contact'); } },
      { title: 'Open Interactive Resume', desc: 'View or print/save ATS-clean PDF resume', group: 'Action', icon: 'ti-file-cv', run: function () { app.openResumeModal(); } },
      { title: 'Ask Portfolio Assistant', desc: 'Chat with the local rule-based portfolio guide', group: 'Action', icon: 'ti-sparkles', run: function () { app.openAssistant(); } },
      { title: 'Toggle Dark / Light Mode', desc: 'Also switches Sunglasses Mode on portrait', group: 'Action', icon: 'ti-sunglasses', run: function () { toggleTheme(); } },
      { title: 'Copy Email Address', desc: data.person.contact.email, group: 'Action', icon: 'ti-copy', run: function () { copyText(data.person.contact.email, 'Email address'); } }
    ].concat(
      data.projects.map(function (p) {
        return {
          title: 'Inspect: ' + p.title,
          desc: p.stack.join(' · '),
          group: 'Project',
          icon: 'ti-code',
          run: function () { openProjectModal(p.id); }
        };
      })
    );

    var filtered = commands.slice();
    var selectedIdx = 0;

    function renderResults() {
      if (!filtered.length) {
        cmdResults.innerHTML = '<div class="cmd-empty">No matching sections or actions found.</div>';
        return;
      }
      cmdResults.innerHTML = filtered.map(function (item, idx) {
        return (
          '<button type="button" class="cmd-item' + (idx === selectedIdx ? ' is-selected' : '') + '" data-cmd-idx="' + idx + '" role="option" aria-selected="' + (idx === selectedIdx) + '">' +
            '<span class="cmd-item-left">' +
              '<i class="ti ' + item.icon + '" aria-hidden="true"></i>' +
              '<span><span class="cmd-item-title">' + escapeHtml(item.title) + '</span><span class="cmd-item-desc">' + escapeHtml(item.desc) + '</span></span>' +
            '</span>' +
            '<span class="cmd-item-group">' + escapeHtml(item.group) + '</span>' +
          '</button>'
        );
      }).join('');
    }

    function executeSelected() {
      var item = filtered[selectedIdx];
      if (!item) return;
      closeAllModals();
      item.run();
    }

    cmdInput.addEventListener('input', function () {
      var q = cmdInput.value.trim().toLowerCase();
      filtered = commands.filter(function (c) {
        return (c.title + ' ' + c.desc + ' ' + c.group).toLowerCase().indexOf(q) !== -1;
      });
      selectedIdx = 0;
      renderResults();
    });

    cmdInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % Math.max(1, filtered.length);
        renderResults();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length);
        renderResults();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeSelected();
      }
    });

    cmdResults.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cmd-idx]');
      if (!btn) return;
      selectedIdx = parseInt(btn.getAttribute('data-cmd-idx'), 10);
      executeSelected();
    });

    app.openCommandPalette = function () {
      cmdInput.value = '';
      filtered = commands.slice();
      selectedIdx = 0;
      renderResults();
      openModal('cmdModalBackdrop');
      setTimeout(function () { cmdInput.focus(); }, 40);
    };
  }

  /* ========================================================================
     14. VALIDATED CONTACT FORM WITH HONEST INTEGRATION POINT
     ======================================================================== */
  function initContactForm() {
    var form = document.getElementById('contactForm');
    if (!form) return;

    var nameEl = document.getElementById('contactName');
    var emailEl = document.getElementById('contactEmail');
    var subjectEl = document.getElementById('contactSubject');
    var messageEl = document.getElementById('contactMessage');
    var charCount = document.getElementById('messageCharCount');
    var feedback = document.getElementById('contactFormFeedback');
    var submitBtn = document.getElementById('contactSubmitBtn');
    var submitLabel = document.getElementById('contactSubmitLabel');
    var noteEl = document.getElementById('formIntegrationNote');

    var web3formsKey = (data.integrations && data.integrations.web3formsKey || '').trim();
    var endpoint = (data.integrations && data.integrations.contactEndpoint || '').trim();
    var targetEmail = data.person.contact.email;

    if ((web3formsKey || endpoint) && submitLabel && noteEl) {
      submitLabel.textContent = 'Send Message';
      noteEl.innerHTML =
        '<i class="ti ti-shield-check" aria-hidden="true"></i>' +
        '<span>All fields are validated before sending directly to <strong>' + escapeHtml(targetEmail) + '</strong>.</span>';
    }

    function setError(inputEl, errorId, message) {
      var field = inputEl.closest('.form-field');
      var errEl = document.getElementById(errorId);
      var hasError = Boolean(message);
      if (field) field.classList.toggle('has-error', hasError);
      inputEl.setAttribute('aria-invalid', String(hasError));
      if (errEl) errEl.textContent = message || '';
      return !hasError;
    }

    function validateField(el) {
      var val = el.value.trim();
      if (el === nameEl) {
        if (!val) return setError(el, 'errorName', 'Please enter your name.');
        return setError(el, 'errorName', val.length < 2 ? 'Name must be at least 2 characters.' : '');
      }
      if (el === emailEl) {
        if (!val) return setError(el, 'errorEmail', 'Please enter your email address.');
        var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        return setError(el, 'errorEmail', !emailOk ? 'Please enter a valid email address.' : '');
      }
      if (el === subjectEl) {
        if (!val) return setError(el, 'errorSubject', 'Please enter a subject.');
        return setError(el, 'errorSubject', val.length < 3 ? 'Subject must be at least 3 characters.' : '');
      }
      if (el === messageEl) {
        if (!val) return setError(el, 'errorMessage', 'Please write your message.');
        return setError(el, 'errorMessage', val.length < 10 ? 'Message must be at least 10 characters.' : '');
      }
      return true;
    }

    function buildSendActions(payload) {
      var formattedBody =
        'Name: ' + payload.name + '\n' +
        'Email: ' + payload.email + '\n\n' +
        payload.message;

      var gmailHref =
        'https://mail.google.com/mail/?view=cm&fs=1' +
        '&to=' + encodeURIComponent(targetEmail) +
        '&su=' + encodeURIComponent(payload.subject) +
        '&body=' + encodeURIComponent(formattedBody);

      var mailtoHref =
        'mailto:' + encodeURIComponent(targetEmail) +
        '?subject=' + encodeURIComponent(payload.subject) +
        '&body=' + encodeURIComponent(formattedBody);

      return {
        formattedBody: formattedBody,
        gmailHref: gmailHref,
        html:
          '<div class="form-feedback-actions">' +
            '<a href="' + gmailHref + '" target="_blank" rel="noopener noreferrer" class="btn-primary btn-sm"><i class="ti ti-brand-gmail"></i><span>Send via Gmail</span></a>' +
            '<a href="' + mailtoHref + '" class="btn-glass btn-sm"><i class="ti ti-mail-forward"></i><span>Email App</span></a>' +
            '<button type="button" class="btn-secondary btn-sm" id="copyPreparedMsgBtn"><i class="ti ti-copy"></i><span>Copy Message</span></button>' +
          '</div>'
      };
    }

    function bindCopyPrepared(payload, formattedBody) {
      var copyPreparedBtn = document.getElementById('copyPreparedMsgBtn');
      if (copyPreparedBtn) {
        copyPreparedBtn.addEventListener('click', function () {
          copyText('To: ' + targetEmail + '\nSubject: ' + payload.subject + '\n\n' + formattedBody, 'Formatted message');
        });
      }
    }

    [nameEl, emailEl, subjectEl, messageEl].forEach(function (el) {
      if (!el) return;
      el.addEventListener('blur', function () { validateField(el); });
      el.addEventListener('input', function () {
        if (el.closest('.form-field').classList.contains('has-error')) {
          validateField(el);
        }
        if (el === messageEl && charCount) {
          charCount.textContent = el.value.length + ' / 1000';
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // 1. Validate every required input BEFORE sending
      var fields = [nameEl, emailEl, subjectEl, messageEl];
      var firstInvalid = null;
      fields.forEach(function (el) {
        var valid = validateField(el);
        if (!valid && !firstInvalid) {
          firstInvalid = el;
        }
      });

      if (firstInvalid) {
        feedback.className = 'form-feedback is-error';
        feedback.innerHTML = '<strong>Please complete all required fields first.</strong><span>Fix the highlighted input(s) above before sending your message.</span>';
        firstInvalid.focus();
        showToast('Please fill out all required fields properly', 'warn');
        return;
      }

      var payload = {
        name: nameEl.value.trim(),
        email: emailEl.value.trim(),
        subject: subjectEl.value.trim(),
        message: messageEl.value.trim()
      };

      var sendActions = buildSendActions(payload);

      // 2A. Primary: Direct server-side PHP SMTP backend (contact.php) — OTP-style direct send to frodolfrerodrigolazo06@gmail.com
      if (endpoint) {
        if (window.location.protocol === 'file:') {
          feedback.className = 'form-feedback is-error';
          feedback.innerHTML =
            '<strong>Open via Laragon localhost to run PHP SMTP.</strong>' +
            '<span>PHP (<code>contact.php</code>) only executes through your local server — open <code>http://localhost/Profile/</code> instead of double-clicking the HTML file.</span>';
          showToast('Open http://localhost/Profile/ to send via PHP SMTP', 'warn');
          return;
        }

        submitBtn.disabled = true;
        if (submitLabel) submitLabel.textContent = 'Sending email...';
        feedback.className = 'form-feedback hidden';

        fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        })
          .then(function (res) {
            return res.json().catch(function () {
              return { success: false, message: 'Server returned non-JSON response (HTTP ' + res.status + '). Make sure Laragon Apache/PHP is running.' };
            }).then(function (body) {
              if (!res.ok || body.success === false || body.success === 'false') {
                var errObj = new Error(body.message || ('HTTP ' + res.status));
                errObj.fieldErrors = body.errors || null;
                throw errObj;
              }
              return body;
            });
          })
          .then(function (body) {
            feedback.className = 'form-feedback is-success';
            feedback.innerHTML =
              '<strong>' + escapeHtml(body.message || ('Message sent directly to ' + targetEmail + '!')) + '</strong>' +
              '<span>Thank you, ' + escapeHtml(payload.name) + '. Your message has been delivered directly to Frodolfre\'s inbox.</span>';
            form.reset();
            fields.forEach(function (el) { el.setAttribute('aria-invalid', 'false'); });
            if (charCount) charCount.textContent = '0 / 1000';
            showToast('Email sent directly to ' + targetEmail, 'success');
          })
          .catch(function (err) {
            if (err && err.fieldErrors) {
              if (err.fieldErrors.name) setError(nameEl, 'errorName', err.fieldErrors.name);
              if (err.fieldErrors.email) setError(emailEl, 'errorEmail', err.fieldErrors.email);
              if (err.fieldErrors.subject) setError(subjectEl, 'errorSubject', err.fieldErrors.subject);
              if (err.fieldErrors.message) setError(messageEl, 'errorMessage', err.fieldErrors.message);
            }
            var reason = err && err.message ? escapeHtml(err.message) : 'Unable to reach contact.php.';
            feedback.className = 'form-feedback is-error';
            feedback.innerHTML =
              '<strong>Email not sent yet.</strong>' +
              '<span style="color:var(--text-secondary);font-size:0.84rem;">' + reason + '</span>';
            showToast('Could not send email — check details below', 'warn');
          })
          .finally(function () {
            submitBtn.disabled = false;
            if (submitLabel) submitLabel.textContent = 'Send Message';
          });
        return;
      }

      // 2B. Optional static-host API via Web3Forms (if contactEndpoint is cleared)
      if (web3formsKey) {
        submitBtn.disabled = true;
        if (submitLabel) submitLabel.textContent = 'Sending...';
        feedback.className = 'form-feedback hidden';

        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            access_key: web3formsKey,
            from_name: 'Lazo Portfolio',
            name: payload.name,
            email: payload.email,
            replyto: payload.email,
            subject: '[Portfolio] ' + payload.subject,
            message: payload.message
          })
        })
          .then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (body) {
              if (!res.ok || body.success === false) {
                throw new Error(body.message || ('HTTP ' + res.status));
              }
              return body;
            });
          })
          .then(function () {
            feedback.className = 'form-feedback is-success';
            feedback.innerHTML =
              '<strong>Message sent to ' + escapeHtml(targetEmail) + '!</strong>' +
              '<span>Thank you, ' + escapeHtml(payload.name) + '. Frodolfre typically replies within 24 hours.</span>';
            form.reset();
            fields.forEach(function (el) { el.setAttribute('aria-invalid', 'false'); });
            if (charCount) charCount.textContent = '0 / 1000';
            showToast('Message sent to ' + targetEmail, 'success');
          })
          .catch(function (err) {
            var reason = err && err.message ? ' (' + escapeHtml(err.message) + ')' : '';
            feedback.className = 'form-feedback is-error';
            feedback.innerHTML =
              '<strong>Could not send automatically' + reason + '.</strong>' +
              '<p style="color:var(--text-secondary);font-size:0.83rem;">You can copy your message below or retry once connected:</p>' +
              sendActions.html;
            bindCopyPrepared(payload, sendActions.formattedBody);
            showToast('Automatic send failed', 'warn');
          })
          .finally(function () {
            submitBtn.disabled = false;
            if (submitLabel) submitLabel.textContent = 'Send Message';
          });
        return;
      }

      // 3. No API key configured yet — validated message ready for 1-click Gmail Web / Email App send
      feedback.className = 'form-feedback is-success';
      feedback.innerHTML =
        '<div><strong>All inputs validated! Ready to send to ' + escapeHtml(targetEmail) + '.</strong></div>' +
        '<p style="color:var(--text-secondary);font-size:0.83rem;">Click <strong>Send via Gmail</strong> to open your pre-filled message straight in Gmail (or paste a free Web3Forms key in <code>js/portfolio-data.js</code> for automatic background sending):</p>' +
        sendActions.html;
      bindCopyPrepared(payload, sendActions.formattedBody);
      showToast('Validated! Click "Send via Gmail" to send now', 'success');
    });
  }

  /* ========================================================================
     15. NAVIGATION, SHORTCUTS & EASTER EGGS
     ======================================================================== */
  function initInteractions(app) {
    // Theme controls
    if (themeBtn) {
      themeBtn.addEventListener('click', function () { toggleTheme(false); });
    }
    var portraitModeChip = document.getElementById('portraitModeChip');
    if (portraitModeChip) {
      portraitModeChip.addEventListener('click', function () { toggleTheme(false); });
    }

    // Mobile drawer
    var hamburger = document.getElementById('hamburgerBtn');
    var mobileMenu = document.getElementById('mobileMenu');
    function closeMobileMenu() {
      if (hamburger) {
        hamburger.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
      if (mobileMenu) mobileMenu.classList.remove('open');
    }

    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', function () {
        var open = mobileMenu.classList.toggle('open');
        hamburger.classList.toggle('is-open', open);
        hamburger.setAttribute('aria-expanded', String(open));
      });
      mobileMenu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', closeMobileMenu);
      });
      document.addEventListener('click', function (e) {
        if (!mobileMenu.classList.contains('open')) return;
        if (!e.target.closest('#siteHeader')) {
          closeMobileMenu();
        }
      });
    }

    // Resume triggers
    ['navResumeBtn', 'heroResumeBtn', 'aboutResumeBtn', 'journeyResumeBtn', 'mobileResumeBtn'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', function () {
          closeMobileMenu();
          app.openResumeModal();
        });
      }
    });

    var journeyPrintBtn = document.getElementById('journeyPrintResumeBtn');
    if (journeyPrintBtn) {
      journeyPrintBtn.addEventListener('click', function () { window.print(); });
    }

    // AI Assistant triggers
    ['heroAskAiChip', 'aboutAskAiBtn', 'mobileAskAiBtn'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', function () {
          closeMobileMenu();
          if (app.openAssistant) app.openAssistant();
        });
      }
    });

    // Command palette triggers
    ['openCmdPaletteBtn', 'footerCmdBtn'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', function () {
          if (app.openCommandPalette) app.openCommandPalette();
        });
      }
    });

    // Copy email & text buttons
    document.addEventListener('click', function (e) {
      var emailBtn = e.target.closest('[data-copy-email]');
      if (emailBtn) {
        copyText(data.person.contact.email, 'Email address');
        return;
      }
      var textBtn = e.target.closest('[data-copy-text]');
      if (textBtn) {
        copyText(textBtn.getAttribute('data-copy-text'), textBtn.getAttribute('data-copy-label') || 'Text');
        return;
      }
      var closeModalBtn = e.target.closest('[data-close-modal]');
      if (closeModalBtn) {
        closeAllModals();
        return;
      }
      if (e.target.classList && e.target.classList.contains('modal-backdrop')) {
        closeAllModals();
      }
    });

    // Keyboard shortcuts: Ctrl+K (Palette), Ctrl+` (Terminal), Escape (Close modals/drawer)
    var konamiSeq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    var konamiIdx = 0;

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (app.openCommandPalette) app.openCommandPalette();
        return;
      }
      if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        if (app.focusTerminal) app.focusTerminal();
        return;
      }
      if (e.key === 'Escape') {
        closeAllModals();
        closeMobileMenu();
      }

      // Easter Egg #1: Konami Code
      var expected = konamiSeq[konamiIdx];
      if (e.key === expected || e.key.toLowerCase() === expected) {
        konamiIdx++;
        if (konamiIdx === konamiSeq.length) {
          konamiIdx = 0;
          triggerParticleBurst();
          showToast('Developer Mode Unlocked! Check the Hero canvas & Terminal', 'success');
          if (app.terminalPrint) {
            app.terminalPrint('<span class="term-warn">[EASTER EGG]</span> <span class="term-success">Konami code accepted — welcome, fellow developer!</span>');
          }
        }
      } else {
        konamiIdx = 0;
      }
    });

    // Easter Egg #2: Triple-click portrait toggles Sunglasses Mode
    var portraitCard = document.getElementById('portraitCard');
    var portraitClicks = 0;
    var portraitTimer = null;
    if (portraitCard) {
      portraitCard.addEventListener('click', function () {
        portraitClicks++;
        clearTimeout(portraitTimer);
        if (portraitClicks >= 3) {
          portraitClicks = 0;
          toggleTheme(false);
        } else {
          portraitTimer = setTimeout(function () { portraitClicks = 0; }, 550);
        }
      });
    }

    // Easter Egg #3: Click Lazo. logo 5 times quickly to jump to Terminal
    var brandLogo = document.getElementById('brandLogo');
    var logoClicks = 0;
    var logoTimer = null;
    if (brandLogo) {
      brandLogo.addEventListener('click', function () {
        logoClicks++;
        clearTimeout(logoTimer);
        if (logoClicks >= 5) {
          logoClicks = 0;
          showToast('Secret shortcut: Terminal unlocked!', 'info');
          if (app.focusTerminal) app.focusTerminal('whoami');
        } else {
          logoTimer = setTimeout(function () { logoClicks = 0; }, 1100);
        }
      });
    }
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */
  var PortfolioApp = {
    showToast: showToast,
    copyText: copyText,
    toggleTheme: toggleTheme,
    setTheme: applyTheme,
    scrollToSection: scrollToSection,
    getManilaTimeString: function () { return getManilaTimeString(false); },
    openProjectModal: openProjectModal,
    openResumeModal: function () { openModal('resumeModalBackdrop'); },
    printResume: function () { window.print(); }
  };

  window.PortfolioApp = PortfolioApp;

  initLoader();
  applyTheme(currentTheme, false);
  initLiveClocks();
  initTypingEffect();
  initHeroCanvas();
  initPointerEffects();
  initSkillsSection();
  initProjectsSection(PortfolioApp);
  initGithubActivity();
  initJourneyTimeline();
  initResumeModal();
  initCommandPalette(PortfolioApp);
  initContactForm();
  initInteractions(PortfolioApp);
  initScrollChoreography();

  if (typeof window.initPortfolioAssistant === 'function') {
    window.initPortfolioAssistant(PortfolioApp);
  }
  if (typeof window.initDeveloperTerminal === 'function') {
    window.initDeveloperTerminal(PortfolioApp);
  }
})();

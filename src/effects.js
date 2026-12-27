let _inited = false;
export function initEffects() {
  if (_inited || typeof window === 'undefined') return;
  _inited = true;
/**
 * AIRCLAIR — Interactions
 * - Sticky header
 * - Mobile navigation
 * - Scroll reveal
 * - Animated counters
 * - Pollutant explorer
 * - AQI gauge
 * - Pledge picker
 * - Hero particle canvas
 */

(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------
   * Header scroll state
   * ------------------------------------------ */
  const header = document.getElementById('site-header');
  function updateHeader() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ------------------------------------------
   * Mobile menu
   * ------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');

  function openMenu() {
    if (!menuToggle || !mainNav) return;
    menuToggle.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Fermer le menu');
    mainNav.classList.add('is-open');
    document.body.classList.add('nav-open');
  }

  function closeMenu() {
    if (!menuToggle || !mainNav) return;
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Ouvrir le menu');
    mainNav.classList.remove('is-open');
    document.body.classList.remove('nav-open');
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.contains('is-open');
      if (isOpen) closeMenu();
      else openMenu();
    });

    // Close when clicking a nav link
    mainNav.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mainNav.classList.contains('is-open')) {
        closeMenu();
        menuToggle.focus();
      }
    });

    // Reset menu state when resizing to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 860) {
          closeMenu();
        }
      }, 100);
    });
  }

  /* ------------------------------------------
   * Smooth anchor offset for fixed header
   * ------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const headerH = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
      window.scrollTo({
        top: Math.max(top, 0),
        behavior: prefersReduced.matches ? 'auto' : 'smooth'
      });

      // Update hash without jump
      history.pushState(null, '', targetId);
    });
  });

  /* ------------------------------------------
   * Reveal on scroll
   * ------------------------------------------ */
  const revealElements = Array.from(document.querySelectorAll('.reveal'));

  function showAllReveals() {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  if (prefersReduced.matches || !('IntersectionObserver' in window)) {
    showAllReveals();
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------
   * Animated counters
   * ------------------------------------------ */
  const counters = Array.from(document.querySelectorAll('.counter'));

  function formatCounter(value, decimals) {
    const fixed = value.toFixed(decimals);
    // French formatting: dot for decimals in source, but keep it readable.
    // Use comma as decimal separator for French display.
    return fixed.replace('.', ',');
  }

  function animateCounter(el) {
    if (el.dataset.done === 'true') return;
    el.dataset.done = 'true';

    const target = parseFloat(el.dataset.target || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = prefersReduced.matches ? 0 : 1600;

    if (duration === 0) {
      el.textContent = prefix + formatCounter(target, decimals) + suffix;
      return;
    }

    const start = performance.now();
    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      el.textContent = prefix + formatCounter(current, decimals) + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = prefix + formatCounter(target, decimals) + suffix;
      }
    }
    requestAnimationFrame(tick);
  }

  if (counters.length > 0) {
    if (prefersReduced.matches || !('IntersectionObserver' in window)) {
      counters.forEach(animateCounter);
    } else {
      const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.35 });

      counters.forEach((el) => counterObserver.observe(el));
    }
  }
  /* ------------------------------------------
   * Pollutant explorer
   * ------------------------------------------ */
  const pollutantData = {
    pm25: {
      formula: 'PM2.5',
      name: 'Particules fines',
      badge: 'Très surveillé',
      badgeColor: '#d97706',
      badgeBg: '#faf7f1',
      badgeBorder: '#efe3c8',
      badgeText: '#8a6a2f',
      badgeColorDark: '#f5b24a',
      badgeBgDark: 'rgba(245, 178, 74, 0.12)',
      badgeBorderDark: 'rgba(245, 178, 74, 0.34)',
      badgeTextDark: '#f7c877',
      desc: "Des particules microscopiques d'un diamètre inférieur à 2,5 micromètres — environ 30 fois plus fines qu'un cheveu. Elles pénètrent profondément dans les poumons et peuvent atteindre la circulation sanguine.",
      sources: "Trafic routier, chauffage au bois, industrie, incendies",
      health: "Maladies cardiovasculaires, respiratoires, cancers",
      note: "Le polluant le plus dangereux pour la santé à l'échelle mondiale.",
      level: 88,
      levelText: "Élevé"
    },
    no2: {
      formula: 'NO₂',
      name: "Dioxyde d'azote",
      badge: 'Urbain',
      badgeColor: '#6b7f7a',
      badgeBg: '#f5f8f7',
      badgeBorder: '#dde7e4',
      badgeText: '#566867',
      badgeColorDark: '#a9bdb8',
      badgeBgDark: 'rgba(169, 189, 184, 0.12)',
      badgeBorderDark: 'rgba(169, 189, 184, 0.3)',
      badgeTextDark: '#c9d8d4',
      desc: "Un gaz irritant produit principalement par la combustion à haute température. Il est très présent en ville, près des axes de circulation, et contribue à la formation d'autres polluants.",
      sources: "Véhicules diesel et essence, centrales thermiques, industrie",
      health: "Irritation des voies respiratoires, aggravation de l'asthme",
      note: "Bon indicateur de la pollution liée au trafic routier.",
      level: 68,
      levelText: "Modéré à élevé"
    },
    o3: {
      formula: 'O₃',
      name: 'Ozone troposphérique',
      badge: 'Estival',
      badgeColor: '#5aa7c8',
      badgeBg: '#f2f8fb',
      badgeBorder: '#d8eaf2',
      badgeText: '#3f7288',
      badgeColorDark: '#7cc6e8',
      badgeBgDark: 'rgba(124, 198, 232, 0.12)',
      badgeBorderDark: 'rgba(124, 198, 232, 0.32)',
      badgeTextDark: '#a8dbf2',
      desc: "Contrairement à l'ozone stratosphérique qui nous protège, l'ozone au niveau du sol est un polluant nocif. Il se forme sous l'effet du soleil à partir d'autres polluants.",
      sources: "Réaction chimique (NOx + COV) sous l'effet du soleil",
      health: "Toux, gêne respiratoire, diminution de la fonction pulmonaire",
      note: "Les pics apparaissent souvent lors des fortes chaleurs estivales.",
      level: 62,
      levelText: "Modéré"
    },
    so2: {
      formula: 'SO₂',
      name: 'Dioxyde de soufre',
      badge: 'Industriel',
      badgeColor: '#a78bba',
      badgeBg: '#f8f5fa',
      badgeBorder: '#e8deee',
      badgeText: '#6f5a82',
      badgeColorDark: '#c7a9de',
      badgeBgDark: 'rgba(199, 169, 222, 0.12)',
      badgeBorderDark: 'rgba(199, 169, 222, 0.32)',
      badgeTextDark: '#dcc6ec',
      desc: "Un gaz piquant issu de la combustion de matières contenant du soufre. Ses niveaux ont fortement baissé en Europe, mais il reste préoccupant près de certaines zones industrielles.",
      sources: "Industrie, combustion de charbon et de fioul, maritime",
      health: "Irritation des yeux et des voies respiratoires, crises d'asthme",
      note: "Contributeur majeur aux pluies acides lorsqu'il se transforme dans l'atmosphère.",
      level: 52,
      levelText: "Variable"
    },
    co: {
      formula: 'CO',
      name: 'Monoxyde de carbone',
      badge: 'Intérieur',
      badgeColor: '#8a9a97',
      badgeBg: '#f7f8f8',
      badgeBorder: '#e3e8e7',
      badgeText: '#5f6f6d',
      badgeColorDark: '#aab8b5',
      badgeBgDark: 'rgba(170, 184, 181, 0.12)',
      badgeBorderDark: 'rgba(170, 184, 181, 0.3)',
      badgeTextDark: '#cdd8d6',
      desc: "Un gaz incolore et inodore produit par une combustion incomplète. Il est particulièrement dangereux en espace clos, où il peut s'accumuler sans être détecté.",
      sources: "Chauffage défectueux, moteurs, combustion incomplète",
      health: "Maux de tête, vertiges, intoxication grave voire mortelle à forte dose",
      note: "Les détecteurs de CO sont essentiels dans les logements équipés d'appareils à combustion.",
      level: 45,
      levelText: "Sous surveillance"
    }
  };

  const pollutantTabs = Array.from(document.querySelectorAll('.pollutant-tab[data-pollutant]'));
  const polFormula = document.getElementById('pol-formula');
  const polName = document.getElementById('pol-name');
  const polBadge = document.getElementById('pol-badge');
  const polBadgeDot = document.getElementById('pol-badge-dot');
  const polBadgeText = document.getElementById('pol-badge-text');
  const polDesc = document.getElementById('pol-desc');
  const polSources = document.getElementById('pol-sources');
  const polHealth = document.getElementById('pol-health');
  const polNote = document.getElementById('pol-note');
  const polMeter = document.getElementById('pol-meter');
  const polLevelText = document.getElementById('pol-level-text');
  const polPanel = document.getElementById('pollutant-panel');

  function setPollutant(key, options) {
    const data = pollutantData[key];
    if (!data) return;

    pollutantTabs.forEach((tab) => {
      const isActive = tab.dataset.pollutant === key;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      tab.setAttribute('tabindex', isActive ? '0' : '-1');
    });

    if (polFormula) polFormula.textContent = data.formula;
    if (polName) polName.textContent = data.name;
    if (polDesc) polDesc.textContent = data.desc;
    if (polSources) polSources.textContent = data.sources;
    if (polHealth) polHealth.textContent = data.health;
    if (polNote) polNote.textContent = data.note;
    if (polLevelText) polLevelText.textContent = data.levelText;

    if (polBadgeText) polBadgeText.textContent = data.badge;
    if (polBadge) {
      polBadge.style.setProperty('--badge-dot', data.badgeColor);
      polBadge.style.setProperty('--badge-bg-light', data.badgeBg);
      polBadge.style.setProperty('--badge-border-light', data.badgeBorder);
      polBadge.style.setProperty('--badge-text-light', data.badgeText);
      polBadge.style.setProperty('--badge-bg-dark', data.badgeBgDark);
      polBadge.style.setProperty('--badge-border-dark', data.badgeBorderDark);
      polBadge.style.setProperty('--badge-text-dark', data.badgeTextDark);
      polBadge.style.setProperty('--badge-dot-dark', data.badgeColorDark);
    }
    if (polBadgeDot) {
      polBadgeDot.style.backgroundColor = '';
    }
    if (polMeter) {
      polMeter.style.width = data.level + '%';
    }

    // Announce panel context for assistive tech by updating labelledby
    if (polPanel) {
      const activeTab = pollutantTabs.find(t => t.dataset.pollutant === key);
      if (activeTab) polPanel.setAttribute('aria-labelledby', activeTab.id);
    }

    if (options && options.focusPanel) {
      polPanel && polPanel.focus({ preventScroll: true });
    }
  }

  pollutantTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      setPollutant(tab.dataset.pollutant);
    });

    tab.addEventListener('keydown', (e) => {
      let newIndex = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        newIndex = (index + 1) % pollutantTabs.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        newIndex = (index - 1 + pollutantTabs.length) % pollutantTabs.length;
      } else if (e.key === 'Home') {
        e.preventDefault();
        newIndex = 0;
      } else if (e.key === 'End') {
        e.preventDefault();
        newIndex = pollutantTabs.length - 1;
      }

      if (newIndex !== -1) {
        const nextTab = pollutantTabs[newIndex];
        nextTab.focus();
        setPollutant(nextTab.dataset.pollutant);
      }
    });
  });

  // Initialize default pollutant
  setPollutant('pm25');

  /* ------------------------------------------
   * AQI interactive gauge
   * ------------------------------------------ */
  // Échelle pédagogique alignée sur l'indice américain (US AQI, 0–300) :
  // valeur / 300 → angle du curseur (-80° à +80°) et remplissage de l'arc (251,3).
  const aqiData = {
    good: {
      value: 42,
      range: 'Indice 0 – 50',
      label: 'Bon',
      color: '#5fbf8f',
      message: "L'air est de bonne qualité. C'est le moment idéal pour profiter des activités en plein air.",
      advice: "Aucune précaution particulière. Aérez votre logement et profitez de l'extérieur.",
      needle: -57.6,
      offset: 216.1
    },
    moderate: {
      value: 78,
      range: 'Indice 51 – 100',
      label: 'Modéré',
      color: '#d4b24a',
      message: "La qualité de l'air est acceptable. Les personnes très sensibles peuvent ressentir une légère gêne.",
      advice: "Si vous êtes sensible (asthme, allergies), limitez les efforts prolongés en extérieur.",
      needle: -38.4,
      offset: 185.9
    },
    sensitive: {
      value: 115,
      range: 'Indice 101 – 150',
      label: 'Groupes sensibles',
      color: '#e09a4a',
      message: "L'air peut affecter les groupes sensibles. Le grand public est peu touché à ce niveau.",
      advice: "Enfants, personnes âgées et personnes atteintes de maladies respiratoires : réduisez les activités intenses dehors.",
      needle: -18.7,
      offset: 154.9
    },
    unhealthy: {
      value: 165,
      range: 'Indice 151 – 200',
      label: 'Mauvais',
      color: '#dc6a5a',
      message: "Tout le monde peut commencer à ressentir des effets sur la santé. Les groupes sensibles sont plus à risque.",
      advice: "Évitez les efforts prolongés en extérieur. Fermez les fenêtres aux heures de pointe.",
      needle: 8,
      offset: 113
    },
    veryunhealthy: {
      value: 240,
      range: 'Indice 201 – 300',
      label: 'Très mauvais',
      color: '#a05a7a',
      message: "Conditions d'urgence sanitaire. L'ensemble de la population est susceptible d'être affectée.",
      advice: "Restez à l'intérieur, limitez les activités physiques et suivez les recommandations officielles.",
      needle: 48,
      offset: 50.3
    }
  };

  const aqiButtons = Array.from(document.querySelectorAll('.aqi-scale__btn[data-aqi]'));
  const aqiValue = document.getElementById('aqi-value');
  const aqiRange = document.getElementById('aqi-range');
  const aqiStatusText = document.getElementById('aqi-status-text');
  const aqiStatusDot = document.getElementById('aqi-status-dot');
  const aqiMessage = document.getElementById('aqi-message');
  const aqiAdvice = document.getElementById('aqi-advice');
  const aqiNeedle = document.getElementById('aqi-gauge-needle');
  const aqiGaugeFill = document.getElementById('aqi-gauge-fill');

  function setAqi(level) {
    const data = aqiData[level];
    if (!data) return;

    aqiButtons.forEach((btn) => {
      const active = btn.dataset.aqi === level;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
      btn.setAttribute('tabindex', active ? '0' : '-1');
    });

    if (aqiValue) aqiValue.textContent = String(data.value);
    if (aqiRange) aqiRange.textContent = data.range;
    if (aqiStatusText) aqiStatusText.textContent = data.label;
    if (aqiMessage) aqiMessage.textContent = data.message;
    if (aqiAdvice) aqiAdvice.textContent = data.advice;

    if (aqiStatusDot) {
      aqiStatusDot.style.backgroundColor = data.color;
      aqiStatusDot.style.boxShadow = '0 0 0 4px ' + hexToRgba(data.color, 0.14);
    }

    if (aqiNeedle) {
      aqiNeedle.style.transform = 'rotate(' + data.needle + 'deg)';
    }

    if (aqiGaugeFill) {
      aqiGaugeFill.style.strokeDashoffset = String(data.offset);
    }
  }

  function hexToRgba(hex, alpha) {
    const clean = hex.replace('#', '');
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean;
    const num = parseInt(full, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
  }

  aqiButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => setAqi(btn.dataset.aqi));

    btn.addEventListener('keydown', (e) => {
      let newIndex = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        newIndex = (index + 1) % aqiButtons.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        newIndex = (index - 1 + aqiButtons.length) % aqiButtons.length;
      } else if (e.key === 'Home') {
        e.preventDefault();
        newIndex = 0;
      } else if (e.key === 'End') {
        e.preventDefault();
        newIndex = aqiButtons.length - 1;
      }

      if (newIndex !== -1) {
        const next = aqiButtons[newIndex];
        next.focus();
        setAqi(next.dataset.aqi);
      }
    });
  });

  // Set initial tabindex for AQI buttons
  aqiButtons.forEach((btn) => {
    const active = btn.classList.contains('is-active');
    btn.setAttribute('tabindex', active ? '0' : '-1');
  });
  setAqi('good');
  /* ------------------------------------------
   * Pledge picker
   * ------------------------------------------ */
  const pledgeInputs = Array.from(document.querySelectorAll('input[name="pledge"]'));
  const pledgeCount = document.getElementById('pledge-count');
  const pledgeLabel = document.getElementById('pledge-label');
  const pledgeMessage = document.getElementById('pledge-message');

  function updatePledge() {
    if (!pledgeCount || !pledgeMessage) return;
    const count = pledgeInputs.filter((i) => i.checked).length;
    pledgeCount.textContent = String(count);
    if (pledgeLabel) {
      pledgeLabel.textContent = count > 1 ? 'gestes sélectionnés' : 'geste sélectionné';
    }

    let message = "Chaque geste compte. Lequel ferez-vous en premier ?";
    if (count === 1) {
      message = "Excellent début. Un geste concret, c'est déjà une différence.";
    } else if (count === 2) {
      message = "Très beau choix. Deux habitudes qui améliorent vraiment l'air du quotidien.";
    } else if (count === 3) {
      message = "Bravo ! Vous êtes sur une belle lancée pour un air plus sain.";
    } else if (count >= 4) {
      message = "Inspiration totale. Vous montrez que l'action commence à l'échelle personnelle.";
    }

    pledgeMessage.textContent = message;
  }

  pledgeInputs.forEach((input) => {
    input.addEventListener('change', updatePledge);
  });
  updatePledge();

  /* ------------------------------------------
   * Hero particle canvas
   * ------------------------------------------ */
  const canvas = document.getElementById('particle-canvas');

  function initParticles() {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const hero = canvas.closest('.hero');
    if (!hero) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let rafId = null;
    let running = false;

    const config = {
      baseCount: 70,
      maxCount: 110,
      connectDistance: 130,
      mouseRadius: 140
    };

    const mouse = {
      x: -9999,
      y: -9999,
      active: false
    };

    function random(min, max) {
      return Math.random() * (max - min) + min;
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildParticles();
    }

    function buildParticles() {
      const area = width * height;
      const target = Math.max(40, Math.min(config.maxCount, Math.round(area / 14000)));
      const count = Math.min(target, config.maxCount);
      particles = [];

      for (let i = 0; i < count; i++) {
        const isAccent = Math.random() < 0.22;
        const isWarm = !isAccent && Math.random() < 0.16;
        particles.push({
          x: random(0, width),
          y: random(0, height),
          vx: random(-0.18, 0.18),
          vy: random(-0.18, 0.18),
          r: random(1.2, 3.2),
          baseAlpha: random(0.18, 0.55),
          color: isAccent ? '125, 211, 192' : (isWarm ? '217, 150, 80' : '130, 160, 154'),
          drift: random(0, Math.PI * 2)
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Soft atmospheric wash on the right side
      const grad = ctx.createRadialGradient(width * 0.72, height * 0.38, 40, width * 0.72, height * 0.38, Math.max(width, height) * 0.55);
      grad.addColorStop(0, 'rgba(125, 211, 192, 0.10)');
      grad.addColorStop(0.45, 'rgba(125, 211, 192, 0.04)');
      grad.addColorStop(1, 'rgba(125, 211, 192, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // A faint warm pocket (pollution hint)
      const warm = ctx.createRadialGradient(width * 0.6, height * 0.68, 20, width * 0.6, height * 0.68, Math.max(width, height) * 0.28);
      warm.addColorStop(0, 'rgba(217, 140, 70, 0.06)');
      warm.addColorStop(1, 'rgba(217, 140, 70, 0)');
      ctx.fillStyle = warm;
      ctx.fillRect(0, 0, width, height);

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < config.connectDistance) {
            const alpha = (1 - dist / config.connectDistance) * 0.12;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = 'rgba(95, 135, 128, ' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      // Draw particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // gentle mouse repulsion
        if (mouse.active) {
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mdist < config.mouseRadius && mdist > 0.001) {
            const force = (1 - mdist / config.mouseRadius) * 0.35;
            p.x += (mdx / mdist) * force;
            p.y += (mdy / mdist) * force;
          }
        }

        // move
        p.drift += 0.003;
        p.x += p.vx + Math.cos(p.drift) * 0.03;
        p.y += p.vy + Math.sin(p.drift) * 0.03;

        // wrap
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        // draw
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.color + ', ' + p.baseAlpha.toFixed(3) + ')';
        ctx.fill();
      }
    }

    function loop() {
      if (!running) return;
      draw();
      rafId = window.requestAnimationFrame(loop);
    }

    function start() {
      if (running || prefersReduced.matches) return;
      running = true;
      rafId = window.requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    // Mouse interaction
    hero.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });

    hero.addEventListener('mouseleave', () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    });

    // Pause when out of view
    if ('IntersectionObserver' in window) {
      const visibilityObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) start();
          else stop();
        });
      }, { threshold: 0.01 });
      visibilityObserver.observe(hero);
    } else {
      start();
    }

    // Handle resize
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const wasRunning = running;
        resize();
        if (prefersReduced.matches) {
          draw();
        } else if (!wasRunning) {
          draw();
        }
      }, 120);
    });

    // Handle reduced motion preference changes
    const onMotionChange = () => {
      if (prefersReduced.matches) {
        stop();
        draw(); // render a single static frame
      } else {
        start();
      }
    };

    if (prefersReduced.addEventListener) {
      prefersReduced.addEventListener('change', onMotionChange);
    } else if (prefersReduced.addListener) {
      prefersReduced.addListener(onMotionChange);
    }

    // Init
    resize();
    if (prefersReduced.matches) {
      draw(); // static frame
    } else {
      start();
    }
  }

  initParticles();

  /* ------------------------------------------
   * Thème clair / sombre
   * ------------------------------------------ */
  const themeToggle = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function syncThemeUI(theme) {
    const isDark = theme === 'dark';
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      themeToggle.setAttribute('aria-label', isDark ? 'Activer le thème clair' : 'Activer le thème sombre');
      themeToggle.title = isDark ? 'Passer au thème clair' : 'Passer au thème sombre';
    }
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#070e12' : '#f6f8f6');
    }
  }

  function applyTheme(theme, origin, animate) {
    const root = document.documentElement;
    const commit = () => {
      root.setAttribute('data-theme', theme);
      syncThemeUI(theme);
      try {
        window.localStorage.setItem('airclair-theme', theme);
      } catch (e) {}
    };

    const canReveal = animate && origin && typeof document.startViewTransition === 'function' && !prefersReduced.matches;
    if (!canReveal) {
      commit();
      return;
    }

    const cx = origin.x;
    const cy = origin.y;
    const radius = Math.hypot(
      Math.max(cx, window.innerWidth - cx),
      Math.max(cy, window.innerHeight - cy)
    );

    const cleanup = () => root.classList.remove('theme-vt-active');
    try {
      root.classList.add('theme-vt-active');
      // Filet de sécurité : ne jamais laisser les transitions désactivées.
      const safety = window.setTimeout(cleanup, 1100);
      const transition = document.startViewTransition(commit);
      transition.ready.then(() => {
        root.animate(
          {
            clipPath: [
              'circle(0px at ' + cx + 'px ' + cy + 'px)',
              'circle(' + radius + 'px at ' + cx + 'px ' + cy + 'px)'
            ]
          },
          {
            duration: 640,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        );
      }).catch(() => {});
      transition.finished.then(
        () => {
          window.clearTimeout(safety);
          cleanup();
        },
        () => {
          window.clearTimeout(safety);
          cleanup();
        }
      );
    } catch (err) {
      cleanup();
      commit();
    }
  }

  syncThemeUI(getTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', (e) => {
      const next = getTheme() === 'dark' ? 'light' : 'dark';
      let origin;
      if (e.detail > 0 && (e.clientX || e.clientY)) {
        origin = { x: e.clientX, y: e.clientY };
      } else {
        const rect = themeToggle.getBoundingClientRect();
        origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
      applyTheme(next, origin, true);
    });
  }

  // Synchronise le thème entre onglets
  window.addEventListener('storage', (e) => {
    if (e.key !== 'airclair-theme') return;
    const next = e.newValue === 'dark' ? 'dark' : 'light';
    if (next !== getTheme()) {
      document.documentElement.setAttribute('data-theme', next);
      syncThemeUI(next);
    }
  });

  /* ------------------------------------------
   * Magnetic cursor-repulsion typography
   * Handled by src/lib/magneticTypography.js (initialised from App.jsx after mount).
   * It replaces the old hover-magnify splitter and works in Chrome, Brave,
   * Firefox and Edge regardless of hover/reduced-motion media queries.
   * ------------------------------------------ */

  /* ------------------------------------------
   * Effet "hollow" au survol des titres (trou/loupe qui suit la souris)
   * ------------------------------------------ */
  function initHollowTitles() {
    const selector = [
      '.hero__title',
      '.section-title',
      '.photo-card__title',
      '.source-list__title',
      '.source-item__name',
      '.impact-item__title',
      '.act-card__title',
      '.act-pledge__title',
      '.model-stage__title',
      '.air-subtitle',
      '.air-role__title',
      '.air-photo__title',
      '.closing__quote'
    ].join(', ');

    const targets = Array.from(new Set(Array.from(document.querySelectorAll(selector))));
    if (!targets.length) return;

    const hoverFine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!hoverFine.matches) return;

    targets.forEach((el) => {
      el.classList.add('hollow-title');
    });

    // The hollow spotlight follows the cursor for as long as the cursor
    // stays inside a title's box. Listening on the element alone is not
    // enough: magnetic letters can repel the cursor away from the title
    // text, leaving gaps where no mousemove reaches the element.
    document.addEventListener('mousemove', (e) => {
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (e.clientX >= rect.left && e.clientX <= rect.right &&
            e.clientY >= rect.top && e.clientY <= rect.bottom) {
          el.style.setProperty('--hx', (e.clientX - rect.left) + 'px');
          el.style.setProperty('--hy', (e.clientY - rect.top) + 'px');
        }
      });
    });

    targets.forEach((el) => {
      el.addEventListener('mouseleave', () => {
        el.style.setProperty('--hx', '-999px');
        el.style.setProperty('--hy', '-999px');
      });
    });
  }

  initHollowTitles();

  /* ------------------------------------------
   * Accordéon des couches de l'atmosphère
   * ------------------------------------------ */
  function initLayersAccordion() {
    const accordions = Array.from(document.querySelectorAll('[data-accordion]'));
    accordions.forEach((accordion) => {
      const items = Array.from(accordion.querySelectorAll('.layer-item'));
      if (!items.length) return;

      const setOpen = (target, open) => {
        items.forEach((item) => {
          const isTarget = item === target;
          const nextState = isTarget ? open : false;
          item.classList.toggle('is-open', nextState);
          const trigger = item.querySelector('.layer-item__trigger');
          if (trigger) trigger.setAttribute('aria-expanded', nextState ? 'true' : 'false');
        });
      };

      items.forEach((item) => {
        const trigger = item.querySelector('.layer-item__trigger');
        if (!trigger) return;
        trigger.addEventListener('click', () => {
          const isOpen = item.classList.contains('is-open');
          setOpen(item, !isOpen);
        });
      });
    });
  }

  initLayersAccordion();

  /* ------------------------------------------
   * Rejouer l'introduction (pied de page)
   * ------------------------------------------ */
  const replayIntro = document.getElementById('replay-intro');
  if (replayIntro) {
    replayIntro.addEventListener('click', () => {
      window.dispatchEvent(new Event('airclair:replay-intro'));
    });
  }

})();

}

/*!
 * Airclair Magnetic Typography
 * Cursor-repulsion + spring physics for display typography.
 *
 * Production engine:
 *  - Classic script (no ES modules) so it also works when index.html is opened from file://
 *  - Per-letter, distance based repulsion with smooth falloff
 *  - Frame-rate independent spring integration (fixed sub-steps)
 *  - requestAnimationFrame only runs while letters are moving
 *  - `prefers-reduced-motion` switches to a subtler, critically damped response
 *    instead of disabling the interaction
 *  - Touch / pen devices receive a short, passive ripple on tap (no scroll blocking)
 *  - Layout geometry is cached, so animation frames never read layout
 *
 * Configuration:
 *   window.AIRCLAIR_MAGNETIC_CONFIG = { radius: 150, strength: 40, stiffness: 220, damping: 20.5 }
 *   window.AirclairMagnetic.configure({ radius: 180, strength: 44 })
 *   window.AirclairMagnetic.refresh()   // rescan after dynamic DOM changes
 *   window.AirclairMagnetic.destroy()   // remove listeners, observers and animation frames
 */
(function (root) {
  'use strict';

  if (!root || !root.document) return;

  var doc = root.document;
  var hasOwn = Object.prototype.hasOwnProperty;

  var SELECTOR = [
    '[data-magnify]',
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

  var DEFAULTS = {
    /* Geometry */
    radius: 150,
    strength: 40,
    horizontalRatio: 0.44,
    lift: 9,
    rotation: 2.2,
    scale: 0.032,

    /* Spring: acceleration = (target - position) * stiffness - velocity * damping */
    stiffness: 220,
    damping: 20.5,

    /* Smaller titles receive proportionally calmer motion */
    sizeScaleBase: 58,
    sizeFactorMin: 0.42,

    /* Convergence thresholds */
    settlePosition: 0.06,
    settleVelocity: 0.55,
    settleTarget: 0.035,

    /* Reduced-motion mode: subtle, critically damped, no overshoot */
    reducedStrengthScale: 0.42,
    reducedRadiusScale: 0.86,
    reducedStiffnessScale: 1.15,
    reducedDampingRatio: 0.98,
    reducedVisualScale: 0.2,

    /* Touch ripple */
    touchStrengthScale: 0.72,
    touchRadiusScale: 0.92,
    touchDuration: 420,

    /* Integration */
    maxSubsteps: 5,
    timeStep: 0.01
  };

  var CONFIG_KEYS = Object.keys(DEFAULTS);

  function toFiniteNumber(value, fallback) {
    var n = typeof value === 'number' ? value : parseFloat(value);
    return typeof n === 'number' && isFinite(n) ? n : fallback;
  }

  function sanitizeConfig(cfg) {
    cfg.radius = Math.max(30, cfg.radius);
    cfg.strength = Math.max(0, cfg.strength);
    cfg.horizontalRatio = Math.max(0, Math.min(1.5, cfg.horizontalRatio));
    cfg.lift = Math.max(0, cfg.lift);
    cfg.rotation = Math.max(0, Math.min(12, cfg.rotation));
    cfg.scale = Math.max(0, Math.min(0.25, cfg.scale));
    cfg.stiffness = Math.max(10, cfg.stiffness);
    cfg.damping = Math.max(0, cfg.damping);
    cfg.sizeScaleBase = Math.max(10, cfg.sizeScaleBase);
    cfg.sizeFactorMin = Math.max(0.1, Math.min(1, cfg.sizeFactorMin));
    cfg.settlePosition = Math.max(0.001, cfg.settlePosition);
    cfg.settleVelocity = Math.max(0.01, cfg.settleVelocity);
    cfg.settleTarget = Math.max(0.001, cfg.settleTarget);
    cfg.reducedStrengthScale = Math.max(0, Math.min(1, cfg.reducedStrengthScale));
    cfg.reducedRadiusScale = Math.max(0.2, Math.min(2, cfg.reducedRadiusScale));
    cfg.reducedStiffnessScale = Math.max(0.2, Math.min(3, cfg.reducedStiffnessScale));
    cfg.reducedDampingRatio = Math.max(0.5, Math.min(2, cfg.reducedDampingRatio));
    cfg.reducedVisualScale = Math.max(0, Math.min(1, cfg.reducedVisualScale));
    cfg.touchStrengthScale = Math.max(0, Math.min(1.5, cfg.touchStrengthScale));
    cfg.touchRadiusScale = Math.max(0.2, Math.min(1.5, cfg.touchRadiusScale));
    cfg.touchDuration = Math.max(0, cfg.touchDuration);
    cfg.maxSubsteps = Math.max(1, Math.min(8, Math.round(cfg.maxSubsteps)));
    cfg.timeStep = Math.max(1 / 240, Math.min(1 / 30, cfg.timeStep));
    return cfg;
  }

  function createConfig(source) {
    var cfg = {};
    for (var i = 0; i < CONFIG_KEYS.length; i++) cfg[CONFIG_KEYS[i]] = DEFAULTS[CONFIG_KEYS[i]];
    applyConfig(cfg, source);
    return cfg;
  }

  function applyConfig(target, source) {
    if (!source || typeof source !== 'object') return target;
    for (var i = 0; i < CONFIG_KEYS.length; i++) {
      var key = CONFIG_KEYS[i];
      if (hasOwn.call(source, key)) target[key] = toFiniteNumber(source[key], target[key]);
    }
    return sanitizeConfig(target);
  }

  function copyConfig(cfg) {
    var out = {};
    for (var i = 0; i < CONFIG_KEYS.length; i++) out[CONFIG_KEYS[i]] = cfg[CONFIG_KEYS[i]];
    return out;
  }

  function createMagneticTypography(userOptions) {
    var config = createConfig(root.AIRCLAIR_MAGNETIC_CONFIG || {});
    applyConfig(config, userOptions);

    var states = [];
    var pointerX = -100000;
    var pointerY = -100000;
    var pointerActive = false;
    var pointerWeight = 1;
    var touchActive = false;
    var touchReleaseAt = 0;
    var targetsDirty = false;
    var rafId = 0;
    var running = false;
    var lastTime = 0;
    var destroyed = false;

    var observer = null;
    var resizeObserver = null;
    var mutationTimer = 0;
    var refreshTimer = 0;
    var recacheTimer = 0;
    var recacheForce = false;

    var supportsPointer = typeof root.PointerEvent !== 'undefined';
    var reducedQuery = null;
    var reducedMotion = false;
    var listeners = [];

    var requestFrame = root.requestAnimationFrame
      ? root.requestAnimationFrame.bind(root)
      : function (cb) { return root.setTimeout(function () { cb(Date.now()); }, 16); };
    var cancelFrame = root.cancelAnimationFrame
      ? root.cancelAnimationFrame.bind(root)
      : function (id) { root.clearTimeout(id); };

    /* ------------------------------------------
     * Helpers
     * ------------------------------------------ */
    function on(target, type, handler, options) {
      target.addEventListener(type, handler, options);
      listeners.push({ target: target, type: type, handler: handler, options: options });
    }

    function setStateLit(state, lit) {
      if (state.lit === lit) return;
      state.lit = lit;
      if (lit) state.root.classList.add('is-magnetic-active');
      else state.root.classList.remove('is-magnetic-active');
    }

    function resetLetter(letter, clearStyle) {
      letter.x = 0;
      letter.y = 0;
      letter.vx = 0;
      letter.vy = 0;
      letter.tx = 0;
      letter.ty = 0;
      letter.hasTransform = false;
      if (clearStyle && letter.el.style.transform) letter.el.style.transform = '';
    }

    function getEffectiveConfig() {
      var k = config.stiffness;
      var c = config.damping;
      var strength = config.strength;
      var radius = config.radius;
      var lift = config.lift;
      var rotation = config.rotation;
      var scale = config.scale;

      if (reducedMotion) {
        strength *= config.reducedStrengthScale;
        radius *= config.reducedRadiusScale;
        lift *= config.reducedStrengthScale;
        rotation *= config.reducedVisualScale;
        scale *= config.reducedVisualScale;
        k *= config.reducedStiffnessScale;
        c = 2 * Math.sqrt(k) * config.reducedDampingRatio;
      }

      return {
        strength: strength,
        radius: radius,
        lift: lift,
        rotation: rotation,
        scale: scale,
        k: k,
        c: c
      };
    }

    /* ------------------------------------------
     * DOM splitting (accessible, idempotent)
     * ------------------------------------------ */
    function collectText(node, pieces) {
      var children = node.childNodes;
      for (var i = 0; i < children.length; i++) {
        var child = children[i];
        if (child.nodeType === 3) {
          pieces.push(child.nodeValue);
        } else if (child.nodeType === 1) {
          var tag = child.tagName;
          if (tag === 'BR') {
            pieces.push(' ');
            continue;
          }
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') continue;
          var cls = typeof child.className === 'string' ? child.className : '';
          if (/(^|\s)mag-word(\s|$)/.test(cls)) {
            // Already-split words are one accessible token, never one token per letter.
            pieces.push(child.textContent || '');
            continue;
          }
          var isSplitPart = /(^|\s)mag-letter(\s|$)/.test(cls);
          if ((child.getAttribute('aria-hidden') === 'true' && !isSplitPart) || child.hidden) continue;
          if (/(^|\s)(visually-hidden|sr-only|no-magnetic)(\s|$)/.test(cls)) continue;
          collectText(child, pieces);
        }
      }
    }

    function joinTextPieces(pieces) {
      var text = '';
      for (var i = 0; i < pieces.length; i++) {
        var piece = pieces[i];
        if (!piece) continue;
        // Adjacent block-level spans (e.g. two headline lines) need a readable word gap.
        if (
          text &&
          /[0-9A-Za-z\u00C0-\u024F]$/.test(text) &&
          /^[0-9A-Za-z\u00C0-\u024F]/.test(piece)
        ) {
          text += ' ';
        }
        text += piece;
      }
      return text.replace(/\s+/g, ' ').trim();
    }

    function getAccessibleText(el) {
      var pieces = [];
      collectText(el, pieces);
      return joinTextPieces(pieces);
    }

    function shouldSkipTextNode(node, rootEl) {
      var parent = node.parentNode;
      while (parent && parent !== rootEl) {
        if (parent.nodeType === 1) {
          var tag = parent.tagName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return true;
          if (parent.getAttribute('aria-hidden') === 'true' || parent.hidden) return true;
          var cls = typeof parent.className === 'string' ? parent.className : '';
          if (/(^|\s)(visually-hidden|sr-only|no-magnetic|mag-word)(\s|$)/.test(cls)) return true;
        }
        parent = parent.parentNode;
      }
      return false;
    }

    function splitRoot(rootEl) {
      if (!rootEl.hasAttribute('aria-label') && rootEl.getAttribute('aria-hidden') !== 'true') {
        var label = getAccessibleText(rootEl);
        if (label) rootEl.setAttribute('aria-label', label);
      }

      // React's MagneticText (or a previous pass) may already have rendered the letters.
      if (rootEl.querySelectorAll('.mag-letter').length) return;

      var walker = doc.createTreeWalker(rootEl, 4 /* NodeFilter.SHOW_TEXT */, null, false);
      var textNodes = [];
      var node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue && node.nodeValue.trim() && !shouldSkipTextNode(node, rootEl)) {
          textNodes.push(node);
        }
      }

      for (var i = 0; i < textNodes.length; i++) {
        var textNode = textNodes[i];
        var parts = textNode.nodeValue.split(/(\s+)/);
        var fragment = doc.createDocumentFragment();

        for (var p = 0; p < parts.length; p++) {
          var part = parts[p];
          if (!part) continue;

          if (/^\s+$/.test(part)) {
            fragment.appendChild(doc.createTextNode(part));
            continue;
          }

          var word = doc.createElement('span');
          word.className = 'mag-word';
          word.setAttribute('aria-hidden', 'true');

          var chars = Array.from ? Array.from(part) : part.split('');
          for (var c = 0; c < chars.length; c++) {
            var letter = doc.createElement('span');
            letter.className = 'mag-letter';
            letter.textContent = chars[c];
            word.appendChild(letter);
          }
          fragment.appendChild(word);
        }

        if (textNode.parentNode) textNode.parentNode.replaceChild(fragment, textNode);
      }
    }

    /* ------------------------------------------
     * State + layout cache
     * ------------------------------------------ */
    function createState(rootEl) {
      var letterEls = rootEl.querySelectorAll('.mag-letter');
      if (!letterEls.length) return null;

      var letters = [];
      for (var i = 0; i < letterEls.length; i++) {
        letters.push({
          el: letterEls[i],
          index: i,
          ox: 0,
          oy: 0,
          w: 0,
          h: 0,
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          tx: 0,
          ty: 0,
          hasTransform: false
        });
      }

      rootEl.classList.add('magnetic-ready');
      rootEl.setAttribute('data-magnetic', 'ready');
      rootEl.setAttribute('data-magnetic-motion', reducedMotion ? 'subtle' : 'full');

      return {
        root: rootEl,
        letters: letters,
        valid: false,
        near: false,
        lit: false,
        fontSize: 16,
        sizeFactor: 1,
        width: 0,
        height: 0,
        signature: rootEl.textContent || ''
      };
    }

    function resetStateKinematics(state) {
      for (var i = 0; i < state.letters.length; i++) resetLetter(state.letters[i], true);
      state.near = false;
      setStateLit(state, false);
    }

    function measureState(state) {
      resetStateKinematics(state);
      var rect = state.root.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) {
        state.valid = false;
        state.width = rect.width;
        state.height = rect.height;
        return;
      }

      var view = state.root.ownerDocument.defaultView || root;
      var fontSize = 16;
      if (view && view.getComputedStyle) {
        fontSize = parseFloat(view.getComputedStyle(state.root).fontSize) || 16;
      }

      state.fontSize = fontSize;
      state.sizeFactor = Math.max(config.sizeFactorMin, Math.min(1, fontSize / config.sizeScaleBase));
      state.width = rect.width;
      state.height = rect.height;
      state.valid = true;

      for (var i = 0; i < state.letters.length; i++) {
        var l = state.letters[i];
        var r = l.el.getBoundingClientRect();
        l.ox = r.left + r.width * 0.5 - rect.left;
        l.oy = r.top + r.height * 0.5 - rect.top;
        l.w = r.width;
        l.h = r.height;
      }
    }

    function findState(rootEl) {
      for (var i = 0; i < states.length; i++) {
        if (states[i].root === rootEl) return states[i];
      }
      return null;
    }

    function attachResizeObserver(state) {
      if (!resizeObserver) return;
      try {
        resizeObserver.observe(state.root);
      } catch (err) { /* ignore */ }
    }

    function removeState(state) {
      for (var i = 0; i < state.letters.length; i++) resetLetter(state.letters[i], true);
      state.root.classList.remove('is-magnetic-active', 'magnetic-ready');
      state.root.removeAttribute('data-magnetic');
      state.root.removeAttribute('data-magnetic-motion');
      if (resizeObserver) {
        try { resizeObserver.unobserve(state.root); } catch (err) { /* ignore */ }
      }
      var idx = states.indexOf(state);
      if (idx !== -1) states.splice(idx, 1);
    }

    /* ------------------------------------------
     * Discovery, observers, resize/font recache
     * ------------------------------------------ */
    function discover() {
      var nodes;
      try {
        nodes = doc.querySelectorAll(SELECTOR);
      } catch (err) {
        nodes = [];
      }

      var seen = [];
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        var state = findState(el);

        // If external code re-rendered a root, its old letter nodes are detached: rebuild it.
        if (state) {
          var currentLetters = el.querySelectorAll('.mag-letter');
          if (
            currentLetters.length !== state.letters.length ||
            (state.letters.length && !el.contains(state.letters[0].el)) ||
            state.signature !== (el.textContent || '')
          ) {
            removeState(state);
            state = null;
          }
        }

        if (!state) {
          splitRoot(el);
          state = createState(el);
          if (state) {
            measureState(state);
            states.push(state);
            attachResizeObserver(state);
          }
        }

        if (state) seen.push(state);
      }

      for (var j = states.length - 1; j >= 0; j--) {
        if (seen.indexOf(states[j]) === -1) removeState(states[j]);
      }

      return seen.length;
    }

    function pauseObserver() {
      if (observer) observer.disconnect();
    }

    function resumeObserver() {
      if (observer && !destroyed) {
        observer.observe(doc.body || doc.documentElement, { childList: true, subtree: true });
      }
    }

    function updateMotionAttributes() {
      for (var i = 0; i < states.length; i++) {
        states[i].root.setAttribute('data-magnetic-motion', reducedMotion ? 'subtle' : 'full');
      }
    }

    function recacheAll(force) {
      if (destroyed) return;

      if (!force) {
        var sizeChanged = false;
        for (var i = 0; i < states.length; i++) {
          var s = states[i];
          if (!s.root.isConnected) continue;
          var r = s.root.getBoundingClientRect();
          if (!s.valid || Math.abs(r.width - s.width) > 0.5 || Math.abs(r.height - s.height) > 0.5) {
            sizeChanged = true;
            break;
          }
        }
        if (!sizeChanged) return;
      }

      for (var j = 0; j < states.length; j++) {
        if (states[j].root.isConnected) measureState(states[j]);
      }

      targetsDirty = true;
      if (running || pointerActive || touchActive) ensureRunning();
    }

    function scheduleRecache(force, delay) {
      if (destroyed) return;
      if (force) recacheForce = true;
      if (recacheTimer) root.clearTimeout(recacheTimer);
      recacheTimer = root.setTimeout(function () {
        recacheTimer = 0;
        var shouldForce = recacheForce;
        recacheForce = false;
        recacheAll(shouldForce);
      }, typeof delay === 'number' ? delay : 70);
    }

    function refresh() {
      if (destroyed) return;
      pauseObserver();
      discover();
      resumeObserver();
      targetsDirty = true;
      if (running || pointerActive || touchActive) ensureRunning();
    }

    function scheduleRefresh() {
      if (destroyed) return;
      if (refreshTimer) root.clearTimeout(refreshTimer);
      refreshTimer = root.setTimeout(function () {
        refreshTimer = 0;
        refresh();
      }, 80);
    }

    function onMutations() {
      scheduleRefresh();
    }

    function onFontsDone() {
      scheduleRecache(true, 0);
    }

    /* ------------------------------------------
     * Target computation (reads layout once per input/frame, before writes)
     * ------------------------------------------ */
    function computeTargets() {
      var eff = getEffectiveConfig();
      var active = pointerActive || touchActive;
      var modeScale = touchActive ? config.touchStrengthScale : pointerWeight;
      var reach = eff.radius * (touchActive ? config.touchRadiusScale : 1);
      var strength = eff.strength * modeScale;
      var lift = eff.lift * modeScale;

      for (var i = 0; i < states.length; i++) {
        var state = states[i];
        var letters = state.letters;
        var rootEl = state.root;
        var j;
        var l;

        if (!active || !state.valid || !rootEl.isConnected) {
          state.near = false;
          for (j = 0; j < letters.length; j++) {
            letters[j].tx = 0;
            letters[j].ty = 0;
          }
          continue;
        }

        var rect = rootEl.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) {
          state.near = false;
          for (j = 0; j < letters.length; j++) {
            letters[j].tx = 0;
            letters[j].ty = 0;
          }
          continue;
        }

        var near =
          pointerX >= rect.left - reach &&
          pointerX <= rect.right + reach &&
          pointerY >= rect.top - reach &&
          pointerY <= rect.bottom + reach;

        state.near = near;

        if (!near) {
          for (j = 0; j < letters.length; j++) {
            letters[j].tx = 0;
            letters[j].ty = 0;
          }
          continue;
        }

        var titleStrength = strength * state.sizeFactor;
        var titleLift = lift * state.sizeFactor;
        var maxUp = titleStrength * 1.12;
        var maxDown = titleStrength * 0.78;

        for (j = 0; j < letters.length; j++) {
          l = letters[j];
          var cx = rect.left + l.ox;
          var cy = rect.top + l.oy;
          var dx = cx - pointerX;
          var dy = cy - pointerY;
          var dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < reach) {
            var t = 1 - dist / reach;
            var falloff = t * t * (3 - 2 * t); // smooth, slightly stronger near the cursor
            var ux;
            var uy;

            if (dist > 0.0001) {
              ux = dx / dist;
              uy = dy / dist;
            } else {
              ux = (l.index & 1) ? 0.28 : -0.28;
              uy = -1;
              var norm = Math.sqrt(ux * ux + uy * uy);
              ux /= norm;
              uy /= norm;
            }

            // Repel horizontally (gently) and vertically (strongly), plus a subtle upward lift.
            l.tx = ux * falloff * titleStrength * config.horizontalRatio;

            var ty = uy * falloff * titleStrength - falloff * titleLift;
            if (ty < -maxUp) ty = -maxUp;
            else if (ty > maxDown) ty = maxDown;
            l.ty = ty;
          } else {
            l.tx = 0;
            l.ty = 0;
          }
        }
      }
    }

    /* ------------------------------------------
     * Spring integration + writes
     * ------------------------------------------ */
    function writeLetter(letter, eff, state) {
      var maxX = Math.max(1, eff.strength * state.sizeFactor * config.horizontalRatio);
      var maxY = Math.max(1, eff.strength * state.sizeFactor);
      var nx = letter.x / maxX;
      var ny = letter.y / maxY;
      var pull = Math.min(1, Math.sqrt(nx * nx + ny * ny));
      var rotation = Math.max(-1, Math.min(1, nx)) * eff.rotation;
      var scale = 1 + pull * eff.scale;

      var tx = Math.abs(letter.x) < 0.005 ? 0 : letter.x;
      var ty = Math.abs(letter.y) < 0.005 ? 0 : letter.y;
      var rot = Math.abs(rotation) < 0.005 ? 0 : rotation;

      letter.el.style.transform =
        'translate3d(' + tx.toFixed(2) + 'px, ' + ty.toFixed(2) + 'px, 0)' +
        ' rotate(' + rot.toFixed(2) + 'deg)' +
        ' scale(' + scale.toFixed(3) + ')';
      letter.hasTransform = true;
    }

    function integrate(dt, eff) {
      var steps = Math.max(1, Math.min(config.maxSubsteps, Math.ceil(dt / config.timeStep)));
      var h = dt / steps;
      var k = eff.k;
      var c = eff.c;
      var anyMoving = false;

      for (var i = 0; i < states.length; i++) {
        var state = states[i];
        if (!state.valid) continue;

        var letters = state.letters;
        var j;

        for (j = 0; j < letters.length; j++) {
          var l = letters[j];
          var moving = false;

          if (dt > 0) {
            for (var s = 0; s < steps; s++) {
              var ax = (l.tx - l.x) * k - l.vx * c;
              var ay = (l.ty - l.y) * k - l.vy * c;
              l.vx += ax * h;
              l.vy += ay * h;
              l.x += l.vx * h;
              l.y += l.vy * h;
            }
          }

          var closeToTarget =
            Math.abs(l.tx - l.x) <= config.settleTarget &&
            Math.abs(l.ty - l.y) <= config.settleTarget &&
            Math.abs(l.vx) <= config.settleVelocity &&
            Math.abs(l.vy) <= config.settleVelocity;

          if (closeToTarget) {
            var needsSnap = l.x !== l.tx || l.y !== l.ty || l.vx !== 0 || l.vy !== 0;
            l.x = l.tx;
            l.y = l.ty;
            l.vx = 0;
            l.vy = 0;

            if (l.tx === 0 && l.ty === 0) {
              if (l.hasTransform || needsSnap) resetLetter(l, true);
            } else if (needsSnap || !l.hasTransform) {
              writeLetter(l, eff, state);
            }
          } else {
            moving = true;
            writeLetter(l, eff, state);
          }

          if (moving) anyMoving = true;
        }

        var shouldBeLit = state.near;
        if (!shouldBeLit) {
          for (j = 0; j < letters.length; j++) {
            if (letters[j].hasTransform) {
              shouldBeLit = true;
              break;
            }
          }
        }
        setStateLit(state, shouldBeLit);
      }

      return anyMoving;
    }

    function tick(frameTime) {
      rafId = 0;
      if (destroyed) {
        running = false;
        return;
      }

      var now = typeof frameTime === 'number'
        ? frameTime
        : (root.performance && root.performance.now ? root.performance.now() : Date.now());

      var dt;
      if (!lastTime) {
        lastTime = now;
        dt = 1 / 60;
      } else {
        dt = (now - lastTime) / 1000;
        lastTime = now;
      }
      if (dt < 0) dt = 0;
      if (dt > 0.04) dt = 0.04;

      if (touchActive && now >= touchReleaseAt) {
        touchActive = false;
        touchReleaseAt = 0;
        targetsDirty = true;
      }

      if (targetsDirty) {
        computeTargets();
        targetsDirty = false;
      }

      var anyMoving = integrate(dt, getEffectiveConfig());

      if (anyMoving || targetsDirty || touchActive) {
        rafId = requestFrame(tick);
      } else {
        running = false;
        lastTime = 0;
      }
    }

    function ensureRunning() {
      if (running || destroyed) return;
      running = true;
      lastTime = 0;
      rafId = requestFrame(tick);
    }

    /* ------------------------------------------
     * Pointer input (pointer events primary, mouse/touch fallback for old engines)
     * ------------------------------------------ */
    function isFiniteCoordinate(value) {
      return typeof value === 'number' && isFinite(value);
    }

    function activatePointer(x, y, weight) {
      if (!isFiniteCoordinate(x) || !isFiniteCoordinate(y)) return;
      pointerX = x;
      pointerY = y;
      pointerActive = true;
      pointerWeight = weight;
      touchActive = false;
      touchReleaseAt = 0;
      targetsDirty = true;
      ensureRunning();
    }

    function onPointerMove(e) {
      if (destroyed || !e) return;
      if (e.pointerType === 'touch') return;
      activatePointer(e.clientX, e.clientY, e.pointerType === 'pen' ? 0.85 : 1);
    }

    function onMouseMove(e) {
      if (destroyed || !e) return;
      activatePointer(e.clientX, e.clientY, 1);
    }

    function startTouch(x, y) {
      if (destroyed || !isFiniteCoordinate(x) || !isFiniteCoordinate(y)) return;
      pointerX = x;
      pointerY = y;
      pointerActive = false;
      touchActive = true;
      touchReleaseAt = (root.performance && root.performance.now ? root.performance.now() : Date.now()) + config.touchDuration;
      targetsDirty = true;
      ensureRunning();
    }

    function onPointerDown(e) {
      if (destroyed || !e) return;
      if (e.pointerType === 'touch') {
        startTouch(e.clientX, e.clientY);
      } else if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        // Some older implementations leave pointerType empty for mouse input.
        activatePointer(e.clientX, e.clientY, 1);
      } else {
        activatePointer(e.clientX, e.clientY, e.pointerType === 'pen' ? 0.85 : 1);
      }
    }

    function onPointerUp(e) {
      if (destroyed || !e || e.pointerType !== 'touch') return;
      // A tap finishes on pointerup; a scroll gesture fires pointercancel instead.
      if (!touchActive) return;
      var remaining = touchReleaseAt - (root.performance && root.performance.now ? root.performance.now() : Date.now());
      if (remaining < 80) touchReleaseAt = (root.performance && root.performance.now ? root.performance.now() : Date.now()) + 80;
    }

    function onPointerCancel(e) {
      if (destroyed || !e || e.pointerType !== 'touch') return;
      if (!touchActive) return;
      touchActive = false;
      touchReleaseAt = 0;
      targetsDirty = true;
      ensureRunning();
    }

    function onTouchStart(e) {
      if (destroyed || !e || !e.touches || !e.touches.length) return;
      startTouch(e.touches[0].clientX, e.touches[0].clientY);
    }

    function onTouchEnd() {
      if (destroyed || !touchActive) return;
      var now = root.performance && root.performance.now ? root.performance.now() : Date.now();
      if (touchReleaseAt - now < 80) touchReleaseAt = now + 80;
    }

    function clearPointer() {
      if (destroyed) return;
      var hadActiveInput = pointerActive || touchActive;
      pointerActive = false;
      touchActive = false;
      touchReleaseAt = 0;
      pointerWeight = 1;
      pointerX = -100000;
      pointerY = -100000;
      if (hadActiveInput) {
        targetsDirty = true;
        ensureRunning();
      }
    }

    function onPointerOut(e) {
      if (!e || e.pointerType === 'touch') return;
      if (!e.relatedTarget) clearPointer();
    }

    function onVisibilityChange() {
      if (doc.hidden) clearPointer();
    }

    function onScroll() {
      if (destroyed) return;
      if (!pointerActive && !touchActive) return;
      targetsDirty = true;
      ensureRunning();
    }

    function onResize() {
      scheduleRecache(true, 90);
    }

    function onPageHide() {
      clearPointer();
    }

    function onPageShow() {
      clearPointer();
      scheduleRecache(true, 0);
    }

    function onReducedMotionChange(e) {
      reducedMotion = e && typeof e.matches === 'boolean'
        ? e.matches
        : !!(reducedQuery && reducedQuery.matches);
      updateMotionAttributes();
      targetsDirty = true;
      if (pointerActive || touchActive || running) ensureRunning();
    }

    /* ------------------------------------------
     * Lifecycle
     * ------------------------------------------ */
    function bindEvents() {
      if (supportsPointer) {
        on(root, 'pointermove', onPointerMove, { passive: true });
        on(root, 'pointerdown', onPointerDown, { passive: true });
        on(root, 'pointerup', onPointerUp, { passive: true });
        on(root, 'pointercancel', onPointerCancel, { passive: true });
        on(root, 'pointerout', onPointerOut, { passive: true });
      } else {
        on(root, 'mousemove', onMouseMove, { passive: true });
        on(root, 'mousedown', onMouseMove, { passive: true });
        on(root, 'touchstart', onTouchStart, { passive: true });
        on(root, 'touchend', onTouchEnd, { passive: true });
        on(root, 'touchcancel', onPointerCancel, { passive: true });
      }

      on(root, 'scroll', onScroll, { passive: true });
      on(root, 'resize', onResize, { passive: true });
      on(root, 'blur', clearPointer);
      on(root, 'pagehide', onPageHide);
      on(root, 'pageshow', onPageShow);
      on(doc, 'mouseleave', clearPointer);
      on(doc, 'visibilitychange', onVisibilityChange);
    }

    function bindObservers() {
      if (typeof root.ResizeObserver === 'function') {
        resizeObserver = new root.ResizeObserver(function () {
          scheduleRecache(false, 70);
        });
        for (var i = 0; i < states.length; i++) attachResizeObserver(states[i]);
      }

      if (typeof root.MutationObserver === 'function' && doc.body) {
        observer = new root.MutationObserver(onMutations);
        resumeObserver();
      }

      if (doc.fonts) {
        if (doc.fonts.ready && typeof doc.fonts.ready.then === 'function') {
          doc.fonts.ready.then(function () {
            if (!destroyed) scheduleRecache(true, 0);
          });
        }
        if (typeof doc.fonts.addEventListener === 'function') {
          doc.fonts.addEventListener('loadingdone', onFontsDone);
        }
      }
    }

    function setupReducedMotion() {
      if (typeof root.matchMedia !== 'function') return;
      reducedQuery = root.matchMedia('(prefers-reduced-motion: reduce)');
      reducedMotion = !!reducedQuery.matches;
      if (typeof reducedQuery.addEventListener === 'function') {
        reducedQuery.addEventListener('change', onReducedMotionChange);
      } else if (typeof reducedQuery.addListener === 'function') {
        reducedQuery.addListener(onReducedMotionChange);
      }
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;

      for (var i = 0; i < listeners.length; i++) {
        var entry = listeners[i];
        entry.target.removeEventListener(entry.type, entry.handler, entry.options);
      }
      listeners = [];

      if (rafId) cancelFrame(rafId);
      rafId = 0;
      running = false;
      lastTime = 0;

      if (mutationTimer) root.clearTimeout(mutationTimer);
      if (refreshTimer) root.clearTimeout(refreshTimer);
      if (recacheTimer) root.clearTimeout(recacheTimer);
      mutationTimer = 0;
      refreshTimer = 0;
      recacheTimer = 0;

      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      if (doc.fonts && typeof doc.fonts.removeEventListener === 'function') {
        doc.fonts.removeEventListener('loadingdone', onFontsDone);
      }
      if (reducedQuery) {
        if (typeof reducedQuery.removeEventListener === 'function') {
          reducedQuery.removeEventListener('change', onReducedMotionChange);
        } else if (typeof reducedQuery.removeListener === 'function') {
          reducedQuery.removeListener(onReducedMotionChange);
        }
        reducedQuery = null;
      }

      for (var j = states.length - 1; j >= 0; j--) removeState(states[j]);
      states = [];

      if (root.AirclairMagnetic === instance) {
        try { delete root.AirclairMagnetic; } catch (err) { root.AirclairMagnetic = undefined; }
      }
    }

    function configure(partial) {
      if (destroyed) return null;
      applyConfig(config, partial);
      updateMotionAttributes();
      recacheAll(true);
      targetsDirty = true;
      if (pointerActive || touchActive) ensureRunning();
      return copyConfig(config);
    }

    function getState() {
      var eff = getEffectiveConfig();
      var totalLetters = 0;
      var headings = [];

      for (var i = 0; i < states.length; i++) {
        var st = states[i];
        var moved = 0;
        var maxOffset = 0;
        var sampleX = 0;
        var sampleY = 0;
        for (var j = 0; j < st.letters.length; j++) {
          var l = st.letters[j];
          totalLetters++;
          if (l.hasTransform) moved++;
          var offset = Math.sqrt(l.x * l.x + l.y * l.y);
          if (offset > maxOffset) {
            maxOffset = offset;
            sampleX = l.x;
            sampleY = l.y;
          }
        }
        var r = st.root.getBoundingClientRect();
        headings.push({
          tag: st.root.tagName,
          className: typeof st.root.className === 'string' ? st.root.className : '',
          valid: st.valid,
          near: st.near,
          letters: st.letters.length,
          moved: moved,
          maxOffset: Math.round(maxOffset * 100) / 100,
          sampleX: Math.round(sampleX * 100) / 100,
          sampleY: Math.round(sampleY * 100) / 100,
          fontSize: st.fontSize,
          sizeFactor: Math.round(st.sizeFactor * 1000) / 1000,
          radius: Math.round(eff.radius * 10) / 10,
          rect: { left: r.left, top: r.top, width: r.width, height: r.height }
        });
      }

      return {
        destroyed: destroyed,
        running: running,
        pointerActive: pointerActive,
        touchActive: touchActive,
        supportsPointerEvents: supportsPointer,
        reducedMotion: reducedMotion,
        config: copyConfig(config),
        effective: eff,
        headingsCount: states.length,
        lettersCount: totalLetters,
        headings: headings
      };
    }

    var instance = {
      refresh: refresh,
      destroy: destroy,
      configure: configure,
      getState: getState
    };

    setupReducedMotion();
    bindEvents();
    discover();
    bindObservers();

    return instance;
  }

  root.AirclairMagneticFactory = createMagneticTypography;

  function autoInit() {
    if (root.AIRCLAIR_MAGNETIC_MANUAL) return;
    if (root.AirclairMagnetic && typeof root.AirclairMagnetic.destroy === 'function') {
      root.AirclairMagnetic.destroy();
    }
    root.AirclairMagnetic = createMagneticTypography(root.AIRCLAIR_MAGNETIC_CONFIG || {});
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', autoInit);
  } else {
    autoInit();
  }
})(typeof window !== 'undefined' ? window : this);

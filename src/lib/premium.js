/* ==========================================================================
   AIRCLAIR — Premium experience layer
   Shared by the static site (classic script) and the React build (copied to
   src/lib/premium.js). Everything is idempotent and removed by destroy().

   - Live air quality instrument (real measurements from Open-Meteo / CAMS)
   - Scroll progress bar + section scroll-spy
   - Magnetic buttons, hero cursor light, subtle scroll parallax
   ========================================================================== */
(function (global) {
  'use strict';

  var doc = global && global.document;
  if (!doc) return;

  /* ------------------------------------------------------------------------
     Data model
     ------------------------------------------------------------------------ */
  var LIVE_CITIES = [
    { id: 'paris', name: 'Paris', lat: 48.8566, lon: 2.3522 },
    { id: 'lyon', name: 'Lyon', lat: 45.7640, lon: 4.8357 },
    { id: 'marseille', name: 'Marseille', lat: 43.2965, lon: 5.3698 },
    { id: 'toulouse', name: 'Toulouse', lat: 43.6047, lon: 1.4442 },
    { id: 'nice', name: 'Nice', lat: 43.7102, lon: 7.2620 },
    { id: 'nantes', name: 'Nantes', lat: 47.2184, lon: -1.5536 },
    { id: 'montpellier', name: 'Montpellier', lat: 43.6108, lon: 3.8767 },
    { id: 'strasbourg', name: 'Strasbourg', lat: 48.5734, lon: 7.7521 },
    { id: 'bordeaux', name: 'Bordeaux', lat: 44.8378, lon: -0.5792 },
    { id: 'lille', name: 'Lille', lat: 50.6292, lon: 3.0573 },
    { id: 'rennes', name: 'Rennes', lat: 48.1173, lon: -1.6778 },
    { id: 'grenoble', name: 'Grenoble', lat: 45.1885, lon: 5.7245 }
  ];

  var POLLUTANTS = ['pm25', 'pm10', 'no2', 'o3'];
  var FETCH_KEYS = { pm25: 'pm2_5', pm10: 'pm10', no2: 'nitrogen_dioxide', o3: 'ozone' };
  var WHO_REFS = { pm25: 15, pm10: 45, no2: 25, o3: 100 };
  var MONTHS_FR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var STORAGE_CITY = 'airclair-live-city';
  var STORAGE_CACHE = 'airclair-live-cache-v1';
  var API_BASE = 'https://air-quality-api.open-meteo.com/v1/air-quality';

  function aqiInfo(aqi) {
    if (aqi === null || aqi === undefined || !isFinite(Number(aqi))) {
      return { label: 'Indisponible', color: '#8aa39c' };
    }
    var v = Number(aqi);
    if (v <= 20) return { label: 'Bon', color: '#8fe7c4' };
    if (v <= 40) return { label: 'Assez bon', color: '#d3e37d' };
    if (v <= 60) return { label: 'Moyen', color: '#f3c65c' };
    if (v <= 80) return { label: 'Mauvais', color: '#f39a5f' };
    if (v <= 100) return { label: 'Très mauvais', color: '#ee6d66' };
    return { label: 'Extrêmement mauvais', color: '#c984c0' };
  }

  function safeStorageGet(key) {
    try { return global.localStorage.getItem(key); } catch (e) { return null; }
  }

  function safeStorageSet(key, value) {
    try { global.localStorage.setItem(key, value); } catch (e) {}
  }

  function formatFr(value, digits) {
    var n = Number(value);
    if (value === null || value === undefined || !isFinite(n)) return '—';
    var d = digits === undefined ? 1 : digits;
    try {
      return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: d }).format(n);
    } catch (e) {
      return (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toString().replace('.', ',');
    }
  }

  function formatObsTime(iso) {
    if (typeof iso !== 'string') return '';
    var m = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (!m) return '';
    var month = MONTHS_FR[parseInt(m[2], 10) - 1] || '';
    return parseInt(m[3], 10) + ' ' + month + ' · ' + m[4] + ':' + m[5];
  }

  function formatCoords(city) {
    var lat = Math.abs(city.lat).toFixed(2) + '° ' + (city.lat >= 0 ? 'N' : 'S');
    var lon = Math.abs(city.lon).toFixed(2) + '° ' + (city.lon >= 0 ? 'E' : 'O');
    return lat + ' · ' + lon;
  }

  function readJsonStorage(key, fallback) {
    var raw = safeStorageGet(key);
    if (!raw) return fallback;
    try {
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  /* ------------------------------------------------------------------------
     Live air quality instrument
     ------------------------------------------------------------------------ */
  function initLiveAir() {
    var root = doc.querySelector('[data-live-air]');
    if (!root) {
      return { destroy: function () {}, refresh: function () {}, getState: function () { return null; } };
    }

    var select = root.querySelector('#live-city-select');
    var refreshBtn = root.querySelector('#live-refresh');
    var gauge = root.querySelector('#live-gauge');
    var valueEl = root.querySelector('#live-aqi-value');
    var statusEl = root.querySelector('#live-aqi-status');
    var arcEl = root.querySelector('#live-aqi-arc');
    var coordsEl = root.querySelector('#live-coords');
    var statusLine = root.querySelector('[data-live-status]');
    var sparkline = root.querySelector('#live-sparkline');
    var sparkArea = root.querySelector('#live-spark-area');
    var sparkLine = root.querySelector('#live-spark-line');
    var sparkDot = root.querySelector('#live-spark-dot');
    var trendRange = root.querySelector('#live-trend-range');

    var elsByKey = {};
    POLLUTANTS.forEach(function (key) {
      elsByKey[key] = {
        row: root.querySelector('[data-live-pollutant="' + key + '"]'),
        value: root.querySelector('[data-live-value="' + key + '"]'),
        bar: root.querySelector('[data-live-bar="' + key + '"]'),
        level: root.querySelector('[data-live-level="' + key + '"]')
      };
    });

    var citiesById = {};
    LIVE_CITIES.forEach(function (city) { citiesById[city.id] = city; });

    var currentCityId = 'paris';
    var savedCity = safeStorageGet(STORAGE_CITY);
    if (savedCity && citiesById[savedCity]) currentCityId = savedCity;

    if (select) {
      var hasOption = false;
      for (var oi = 0; oi < select.options.length; oi++) {
        if (select.options[oi].value === currentCityId) { hasOption = true; break; }
      }
      if (!hasOption) {
        var extra = doc.createElement('option');
        extra.value = currentCityId;
        extra.textContent = citiesById[currentCityId].name;
        select.appendChild(extra);
      }
      select.value = currentCityId;
    }

    var controller = null;
    var requestSeq = 0;
    var timeoutId = 0;
    var refreshInterval = 0;
    var sparkRaf = 0;
    var destroyed = false;
    var liveState = 'idle';
    var lastPayload = null;
    var listeners = [];

    function listen(el, type, handler) {
      if (!el) return;
      el.addEventListener(type, handler);
      listeners.push(function () { el.removeEventListener(type, handler); });
    }

    function setState(state, message) {
      liveState = state;
      root.setAttribute('data-live-state', state);
      root.setAttribute('aria-busy', state === 'loading' ? 'true' : 'false');
      if (message && statusLine) statusLine.textContent = message;
    }

    function setBusy(busy) {
      if (!refreshBtn) return;
      refreshBtn.classList.toggle('is-busy', !!busy);
      refreshBtn.disabled = !!busy;
    }

    function clearSpark() {
      if (sparkArea) sparkArea.setAttribute('d', '');
      if (sparkLine) {
        sparkLine.setAttribute('d', '');
        sparkLine.classList.remove('is-drawn');
        sparkLine.style.strokeDashoffset = '';
      }
      if (sparkDot) {
        sparkDot.setAttribute('cx', '0');
        sparkDot.setAttribute('cy', '0');
        sparkDot.style.opacity = '0';
      }
      if (trendRange) trendRange.textContent = '—';
      if (sparkline) sparkline.setAttribute('aria-label', 'Évolution des particules fines en cours de chargement');
    }

    function resetUI() {
      lastPayload = null;
      if (valueEl) valueEl.textContent = '—';
      if (statusEl) statusEl.textContent = 'Chargement';
      if (arcEl) {
        arcEl.style.stroke = '#8fe7c4';
        arcEl.style.strokeDashoffset = '100';
      }
      if (gauge) gauge.setAttribute('aria-label', 'Indice européen de qualité de l’air en cours de chargement');
      POLLUTANTS.forEach(function (key) {
        var els = elsByKey[key];
        if (!els) return;
        if (els.value) els.value.textContent = '—';
        if (els.bar) els.bar.style.width = '0%';
        if (els.level) els.level.textContent = '—';
        if (els.row) els.row.removeAttribute('data-tone');
      });
      clearSpark();
    }

    function renderSpark(payload) {
      var hourly = payload && payload.hourly ? payload.hourly : {};
      var times = hourly.time || [];
      var values = hourly.pm2_5 || [];
      var numeric = [];
      for (var i = 0; i < values.length; i++) {
        if (values[i] !== null && values[i] !== undefined && isFinite(Number(values[i]))) numeric.push(Number(values[i]));
      }
      if (numeric.length < 2 || !sparkLine || !sparkArea) {
        clearSpark();
        return;
      }

      var W = 520, H = 96, padX = 6, padTop = 14, padBottom = 12;
      var max = Math.max.apply(null, numeric);
      var min = Math.min.apply(null, numeric);
      var top = Math.max(max * 1.2, max + 2, 6);
      var n = Math.max(values.length, times.length);
      var coords = [];
      var lastIndex = -1;
      for (var j = 0; j < values.length; j++) {
        var raw = values[j];
        if (raw === null || raw === undefined || !isFinite(Number(raw))) continue;
        var v = Number(raw);
        var x = padX + (W - padX * 2) * (n <= 1 ? 0.5 : j / (n - 1));
        var y = padTop + (H - padTop - padBottom) * (1 - Math.min(1, Math.max(0, v / top)));
        coords.push([x, y]);
        lastIndex = j;
      }
      if (coords.length < 2) {
        clearSpark();
        return;
      }

      var d = 'M' + coords[0][0].toFixed(1) + ',' + coords[0][1].toFixed(1);
      for (var k = 1; k < coords.length; k++) {
        var p0 = coords[k - 1], p1 = coords[k];
        var cx = (p1[0] - p0[0]) * 0.45;
        d += ' C' + (p0[0] + cx).toFixed(1) + ',' + p0[1].toFixed(1) +
             ' ' + (p1[0] - cx).toFixed(1) + ',' + p1[1].toFixed(1) +
             ' ' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1);
      }
      var first = coords[0];
      var last = coords[coords.length - 1];
      var area = d + ' L' + last[0].toFixed(1) + ',' + H + ' L' + first[0].toFixed(1) + ',' + H + ' Z';

      sparkLine.setAttribute('d', d);
      sparkArea.setAttribute('d', area);
      if (sparkDot) {
        sparkDot.setAttribute('cx', last[0].toFixed(1));
        sparkDot.setAttribute('cy', last[1].toFixed(1));
        sparkDot.style.opacity = '1';
      }
      if (trendRange) trendRange.textContent = formatFr(min, 1) + ' – ' + formatFr(max, 1) + ' µg/m³';
      if (sparkline) {
        sparkline.setAttribute('aria-label', 'Évolution des particules fines PM2,5 sur les dernières 24 heures : minimum ' + formatFr(min, 1) + ', maximum ' + formatFr(max, 1) + ' microgrammes par mètre cube.');
      }

      // Signature draw-in of the sparkline (skipped for reduced motion via CSS).
      sparkLine.classList.remove('is-drawn');
      if (sparkRaf) global.cancelAnimationFrame(sparkRaf);
      sparkRaf = global.requestAnimationFrame(function () {
        sparkRaf = global.requestAnimationFrame(function () {
          if (!destroyed) sparkLine.classList.add('is-drawn');
        });
      });
    }

    function renderPayload(payload, city, fromCache) {
      var current = payload.current || {};
      var rawAqi = current.european_aqi;
      var hasAqi = rawAqi !== null && rawAqi !== undefined && isFinite(Number(rawAqi));
      var aqi = hasAqi ? Number(rawAqi) : null;
      var info = aqiInfo(aqi);

      if (valueEl) valueEl.textContent = hasAqi ? String(Math.round(aqi)) : '–';
      if (statusEl) statusEl.textContent = info.label;
      if (arcEl) {
        arcEl.style.stroke = info.color;
        arcEl.style.strokeDashoffset = String(100 - (hasAqi ? Math.max(0, Math.min(100, aqi)) : 0));
      }
      if (gauge) {
        gauge.setAttribute('aria-label', hasAqi
          ? 'Indice européen de qualité de l’air : ' + Math.round(aqi) + ', ' + info.label
          : 'Indice européen de qualité de l’air indisponible');
      }

      POLLUTANTS.forEach(function (key) {
        var els = elsByKey[key];
        if (!els) return;
        var raw = current[FETCH_KEYS[key]];
        var num = raw === null || raw === undefined ? null : Number(raw);
        if (num === null || !isFinite(num)) {
          if (els.value) els.value.textContent = '–';
          if (els.bar) els.bar.style.width = '0%';
          if (els.level) els.level.textContent = 'donnée indisponible';
          if (els.row) els.row.removeAttribute('data-tone');
          return;
        }
        var ratio = num / WHO_REFS[key];
        var width = ratio <= 0 ? 0 : Math.min(100, Math.max(2.5, (ratio / 2) * 100));
        if (els.value) els.value.textContent = formatFr(num, 1);
        if (els.bar) els.bar.style.width = width.toFixed(1) + '%';
        if (els.level) els.level.textContent = ratio <= 1 ? 'sous le seuil OMS' : formatFr(ratio, 1) + '× le seuil OMS';
        if (els.row) els.row.setAttribute('data-tone', ratio <= 1 ? 'good' : (ratio <= 2 ? 'warn' : 'bad'));
      });

      renderSpark(payload);

      var obs = formatObsTime(current.time);
      var prefix = fromCache ? 'Dernier relevé enregistré' : 'Relevé';
      if (statusLine) statusLine.textContent = (obs ? prefix + ' du ' + obs : prefix) + ' · ' + city.name;
      root.setAttribute('data-live-source', fromCache ? 'cache' : 'live');
      lastPayload = payload;
    }

    function saveCache(cityId, payload) {
      var cache = readJsonStorage(STORAGE_CACHE, {});
      cache[cityId] = {
        data: {
          current: payload.current,
          hourly: {
            time: payload.hourly ? payload.hourly.time : [],
            pm2_5: payload.hourly ? payload.hourly.pm2_5 : []
          }
        },
        fetchedAt: Date.now()
      };
      var ids = Object.keys(cache);
      if (ids.length > 6) {
        ids.sort(function (a, b) { return (cache[a].fetchedAt || 0) - (cache[b].fetchedAt || 0); });
        while (ids.length > 6) delete cache[ids.shift()];
      }
      safeStorageSet(STORAGE_CACHE, JSON.stringify(cache));
    }

    function readCache(cityId) {
      var cache = readJsonStorage(STORAGE_CACHE, {});
      var entry = cache[cityId];
      return entry && entry.data && entry.data.current ? entry : null;
    }

    function load(cityId, options) {
      var city = citiesById[cityId] || LIVE_CITIES[0];
      currentCityId = city.id;
      if (select && select.value !== city.id) select.value = city.id;
      if (coordsEl) coordsEl.textContent = formatCoords(city);

      if (controller) {
        try { controller.abort(); } catch (e) {}
      }
      controller = typeof global.AbortController === 'function' ? new global.AbortController() : null;
      var seq = ++requestSeq;
      var timedOut = false;

      if (timeoutId) global.clearTimeout(timeoutId);
      timeoutId = global.setTimeout(function () {
        timedOut = true;
        try { if (controller) controller.abort(); } catch (e) {}
      }, 12000);

      setBusy(true);
      setState('loading', 'Connexion aux mesures en direct…');

      var url = API_BASE +
        '?latitude=' + city.lat +
        '&longitude=' + city.lon +
        '&current=pm10,pm2_5,nitrogen_dioxide,sulphur_dioxide,ozone,european_aqi' +
        '&hourly=pm2_5,pm10,nitrogen_dioxide,ozone' +
        '&past_hours=24&forecast_hours=1&timezone=auto';

      var fetchOptions = { headers: { Accept: 'application/json' } };
      if (controller) fetchOptions.signal = controller.signal;

      global.fetch(url, fetchOptions)
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (data) {
          if (destroyed || seq !== requestSeq) return;
          if (!data || !data.current) throw new Error('Réponse invalide');
          if (timeoutId) { global.clearTimeout(timeoutId); timeoutId = 0; }
          saveCache(city.id, data);
          renderPayload(data, city, false);
          setState('ready', '');
          setBusy(false);
        })
        .catch(function (err) {
          if (destroyed || seq !== requestSeq) return;
          if (err && err.name === 'AbortError' && !timedOut) return;
          if (timeoutId) { global.clearTimeout(timeoutId); timeoutId = 0; }
          setBusy(false);
          var cached = readCache(city.id);
          if (cached) {
            renderPayload(cached.data, city, true);
            setState('cached', '');
          } else {
            resetUI();
            if (statusEl) statusEl.textContent = 'Indisponible';
            if (gauge) gauge.setAttribute('aria-label', 'Indice européen de qualité de l’air indisponible');
            setState('error', 'Mesures inaccessibles pour le moment. Vérifiez votre connexion puis réessayez.');
          }
        });
    }

    listen(select, 'change', function () {
      var next = citiesById[select.value] ? select.value : 'paris';
      safeStorageSet(STORAGE_CITY, next);
      load(next);
    });

    listen(refreshBtn, 'click', function () {
      load(currentCityId);
    });

    resetUI();
    if (coordsEl) coordsEl.textContent = formatCoords(citiesById[currentCityId]);
    load(currentCityId);

    refreshInterval = global.setInterval(function () {
      if (!doc.hidden) load(currentCityId);
    }, 15 * 60 * 1000);

    function destroy() {
      destroyed = true;
      requestSeq++;
      if (controller) { try { controller.abort(); } catch (e) {} controller = null; }
      if (timeoutId) { global.clearTimeout(timeoutId); timeoutId = 0; }
      if (refreshInterval) { global.clearInterval(refreshInterval); refreshInterval = 0; }
      if (sparkRaf) { global.cancelAnimationFrame(sparkRaf); sparkRaf = 0; }
      listeners.forEach(function (off) { try { off(); } catch (e) {} });
      listeners.length = 0;
      root.setAttribute('aria-busy', 'false');
    }

    return {
      destroy: destroy,
      refresh: function () { load(currentCityId); },
      getState: function () {
        return {
          city: currentCityId,
          state: liveState,
          aqi: lastPayload && lastPayload.current ? lastPayload.current.european_aqi : null,
          current: lastPayload ? lastPayload.current : null,
          source: root.getAttribute('data-live-source') || ''
        };
      }
    };
  }

  /* ------------------------------------------------------------------------
     Scroll progress, section spy, subtle hero parallax
     ------------------------------------------------------------------------ */
  function initScrollExperience(reduceMotion) {
    var progress = doc.createElement('div');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    var progressBar = doc.createElement('span');
    progress.appendChild(progressBar);
    doc.body.appendChild(progress);

    var hero = doc.querySelector('.hero');
    var links = Array.prototype.slice.call(doc.querySelectorAll('.nav-link[href^="#"]'));
    var targetsById = {};
    var targets = [];
    links.forEach(function (link) {
      var href = link.getAttribute('href') || '';
      var id = href.charAt(0) === '#' ? href.slice(1) : '';
      if (!id) return;
      if (!targetsById[id]) {
        var el = doc.getElementById(id);
        if (!el) return;
        targetsById[id] = { id: id, el: el, links: [] };
        targets.push(targetsById[id]);
      }
      targetsById[id].links.push(link);
    });

    var ticking = false;
    var rafId = 0;
    var destroyed = false;
    var allowParallax = !reduceMotion.matches;

    function update() {
      ticking = false;
      if (destroyed) return;
      var y = global.scrollY || global.pageYOffset || 0;
      var viewport = global.innerHeight || 0;
      var docEl = doc.documentElement;
      var scrollHeight = Math.max(docEl.scrollHeight, doc.body ? doc.body.scrollHeight : 0);
      var max = Math.max(1, scrollHeight - viewport);
      progressBar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, y / max)).toFixed(4) + ')';

      var probe = viewport * 0.36;
      var activeId = null;
      if (y + viewport >= scrollHeight - 4 && targets.length) {
        activeId = targets[targets.length - 1].id;
      } else {
        for (var i = 0; i < targets.length; i++) {
          var rect = targets[i].el.getBoundingClientRect();
          if (rect.top <= probe && rect.bottom > probe) { activeId = targets[i].id; break; }
        }
      }
      targets.forEach(function (target) {
        var current = target.id === activeId;
        target.links.forEach(function (link) {
          link.classList.toggle('is-current', current);
          if (current) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });

      if (hero && allowParallax) {
        hero.style.setProperty('--hero-shift', Math.min(y, viewport * 1.25).toFixed(1) + 'px');
      }
    }

    function schedule() {
      if (ticking || destroyed) return;
      ticking = true;
      rafId = global.requestAnimationFrame(update);
    }

    global.addEventListener('scroll', schedule, { passive: true });
    global.addEventListener('resize', schedule, { passive: true });
    update();

    return function cleanup() {
      destroyed = true;
      if (rafId) global.cancelAnimationFrame(rafId);
      global.removeEventListener('scroll', schedule);
      global.removeEventListener('resize', schedule);
      if (progress.parentNode) progress.parentNode.removeChild(progress);
      targets.forEach(function (target) {
        target.links.forEach(function (link) {
          link.classList.remove('is-current');
          link.removeAttribute('aria-current');
        });
      });
      if (hero) hero.style.removeProperty('--hero-shift');
    };
  }

  /* ------------------------------------------------------------------------
     Pointer experiences: hero light + magnetic buttons
     ------------------------------------------------------------------------ */
  function initPointerExperiences(reduceMotion) {
    if (!global.matchMedia) return function () {};
    var fine = global.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine || reduceMotion.matches) return function () {};

    var cleanups = [];
    var hero = doc.querySelector('.hero');

    if (hero) {
      var heroTicking = false;
      var heroRaf = 0;
      var lastEvent = null;
      var paintHero = function () {
        heroTicking = false;
        if (!lastEvent) return;
        var rect = hero.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var px = ((lastEvent.clientX - rect.left) / rect.width) * 100;
        var py = ((lastEvent.clientY - rect.top) / rect.height) * 100;
        hero.style.setProperty('--hero-mx', Math.max(0, Math.min(100, px)).toFixed(2) + '%');
        hero.style.setProperty('--hero-my', Math.max(0, Math.min(100, py)).toFixed(2) + '%');
      };
      var onHeroMove = function (event) {
        lastEvent = event;
        if (heroTicking) return;
        heroTicking = true;
        heroRaf = global.requestAnimationFrame(paintHero);
      };
      var onHeroLeave = function () {
        lastEvent = null;
        hero.style.setProperty('--hero-mx', '62%');
        hero.style.setProperty('--hero-my', '42%');
      };
      hero.addEventListener('pointermove', onHeroMove, { passive: true });
      hero.addEventListener('pointerleave', onHeroLeave, { passive: true });
      cleanups.push(function () {
        hero.removeEventListener('pointermove', onHeroMove);
        hero.removeEventListener('pointerleave', onHeroLeave);
        if (heroRaf) global.cancelAnimationFrame(heroRaf);
        hero.style.removeProperty('--hero-mx');
        hero.style.removeProperty('--hero-my');
      });
    }

    var magnetics = doc.querySelectorAll('.btn, .nav-pill, .footer__top-link, #theme-toggle, #live-refresh, .chip-btn, .aqi-scale__btn');
    Array.prototype.forEach.call(magnetics, function (el) {
      var onMove = function (event) {
        var rect = el.getBoundingClientRect();
        var dx = event.clientX - (rect.left + rect.width / 2);
        var dy = event.clientY - (rect.top + rect.height / 2);
        var tx = Math.max(-7, Math.min(7, dx * 0.22));
        var ty = Math.max(-5, Math.min(5, dy * 0.28));
        el.style.setProperty('--mag-x', tx.toFixed(2) + 'px');
        el.style.setProperty('--mag-y', ty.toFixed(2) + 'px');
      };
      var onLeave = function () {
        el.style.setProperty('--mag-x', '0px');
        el.style.setProperty('--mag-y', '0px');
      };
      el.addEventListener('pointermove', onMove, { passive: true });
      el.addEventListener('pointerleave', onLeave, { passive: true });
      cleanups.push(function () {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
        el.style.removeProperty('--mag-x');
        el.style.removeProperty('--mag-y');
      });
    });

    return function cleanup() {
      cleanups.forEach(function (off) { try { off(); } catch (e) {} });
      cleanups.length = 0;
    };
  }

  /* ------------------------------------------------------------------------
     Factory
     ------------------------------------------------------------------------ */
  function createPremium() {
    if (!doc) return { destroy: function () {} };
    var cleanups = [];
    var destroyed = false;
    var reduceMotion = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

    try { cleanups.push(initScrollExperience(reduceMotion)); } catch (e) {}
    try { cleanups.push(initPointerExperiences(reduceMotion)); } catch (e) {}
    var live = { destroy: function () {}, refresh: function () {}, getState: function () { return null; } };
    try { live = initLiveAir(); cleanups.push(live.destroy); } catch (e) {}

    doc.documentElement.classList.add('premium-ready');

    return {
      version: '1.0',
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        for (var i = cleanups.length - 1; i >= 0; i--) {
          try { cleanups[i](); } catch (e) {}
        }
        cleanups.length = 0;
        doc.documentElement.classList.remove('premium-ready');
      },
      refreshLiveAir: function () { live.refresh(); },
      getLiveState: function () { return live.getState(); }
    };
  }

  global.AirclairPremiumFactory = createPremium;

  if (!global.AIRCLAIR_PREMIUM_MANUAL) {
    var boot = function () {
      if (!global.AirclairPremium && typeof global.AirclairPremiumFactory === 'function') {
        global.AirclairPremium = global.AirclairPremiumFactory();
      }
    };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot, { once: true });
    else boot();
  }
})(typeof window !== 'undefined' ? window : undefined);

let _inited = false;
export function initThreeScenes() {
  if (_inited || typeof window === 'undefined') return;
  _inited = true;
/**
 * AIRCLAIR 3D
 * Scènes Three.js : Terre réaliste (jour / nuit / nuages / atmosphère) pour le hero
 * et modèle « atmosphère & particules » pour la section 3D.
 * Fonctionne avec le build global de Three.js (assets/vendor/three.min.js, r160).
 */
(function () {
  'use strict';

  var THREE = window.THREE;
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function isWebGLAvailable() {
    try {
      var canvas = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
    } catch (e) {
      return false;
    }
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function makeRenderer(container) {
    var renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 300, container.clientHeight || 300, false);
    renderer.setClearColor(0x000000, 0);
    if (renderer.outputColorSpace !== undefined && THREE.SRGBColorSpace !== undefined) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.outline = 'none';
    container.appendChild(renderer.domElement);
    return renderer;
  }

  function sizeToContainer(container, camera, renderer) {
    var rect = container.getBoundingClientRect();
    var w = Math.max(2, Math.floor(rect.width || container.clientWidth || 2));
    var h = Math.max(2, Math.floor(rect.height || container.clientHeight || 2));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (renderer.getPixelRatio && renderer.getPixelRatio() !== dpr) {
      renderer.setPixelRatio(dpr);
    }
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function addPointerDrag(element, state, maxTilt) {
    var limit = typeof maxTilt === 'number' ? maxTilt : 1.1;
    var dragging = false;
    var lastX = 0;
    var lastY = 0;
    var pointerId = null;

    function onDown(e) {
      dragging = true;
      pointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      state.isDragging = true;
      state.velocityY = 0;
      state.velocityX = 0;
      if (element.setPointerCapture) {
        try { element.setPointerCapture(e.pointerId); } catch (err) {}
      }
      element.classList.add('is-dragging');
      element.style.cursor = 'grabbing';
    }

    function onMove(e) {
      if (!dragging) return;
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      state.targetRotY += dx * 0.0055;
      state.targetRotX += dy * 0.004;
      state.targetRotX = clamp(state.targetRotX, -limit, limit);
      state.velocityY = dx * 0.0009;
      state.velocityX = dy * 0.00065;
    }

    function onUp() {
      if (!dragging) return;
      dragging = false;
      state.isDragging = false;
      element.classList.remove('is-dragging');
      element.style.cursor = 'grab';
      if (pointerId !== null && element.releasePointerCapture) {
        try { element.releasePointerCapture(pointerId); } catch (err) {}
      }
      pointerId = null;
    }

    element.style.touchAction = 'none';
    element.style.cursor = 'grab';
    element.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function addGlobeInteraction(container, element, state, opts) {
    opts = opts || {};
    var maxTilt = typeof opts.maxTilt === 'number' ? opts.maxTilt : 0.62;
    var minZoom = opts.minZoom || 1;
    var maxZoom = opts.maxZoom || 2.35;

    var pointers = new Map();
    var dragging = false;
    var dragId = null;
    var lastX = 0;
    var lastY = 0;
    var pinchStart = 0;
    var pinchZoom = 1;

    function setZoom(next) {
      state.targetZoom = clamp(next, minZoom, maxZoom);
      if (opts.onZoom) opts.onZoom(state.targetZoom);
    }

    function activate() {
      if (state.activated) return;
      state.activated = true;
      container.classList.add('is-active');
    }

    function deactivate() {
      if (!state.activated) return;
      state.activated = false;
      container.classList.remove('is-active');
    }

    function distanceBetween(a, b) {
      var dx = a.x - b.x;
      var dy = a.y - b.y;
      return Math.sqrt(dx * dx + dy * dy) || 1;
    }

    function firstTwo() {
      var list = [];
      pointers.forEach(function (p) { list.push(p); });
      return list;
    }

    function startDrag(x, y, id) {
      dragging = true;
      dragId = id;
      lastX = x;
      lastY = y;
      state.isDragging = true;
      state.velocityX = 0;
      state.velocityY = 0;
    }

    function stopDrag() {
      dragging = false;
      dragId = null;
      state.isDragging = false;
    }

    function onDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      activate();
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (element.setPointerCapture) {
        try { element.setPointerCapture(e.pointerId); } catch (err) {}
      }
      if (pointers.size === 1) {
        startDrag(e.clientX, e.clientY, e.pointerId);
      } else if (pointers.size === 2) {
        var two = firstTwo();
        pinchStart = distanceBetween(two[0], two[1]);
        pinchZoom = state.targetZoom;
        stopDrag();
      }
      element.classList.add('is-dragging');
    }

    function onMove(e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size >= 2) {
        var two = firstTwo();
        if (pinchStart > 0) setZoom(pinchZoom * distanceBetween(two[0], two[1]) / pinchStart);
        return;
      }
      if (!dragging || dragId !== e.pointerId) return;
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      state.targetRotY += dx * 0.0055;
      state.targetRotX = clamp(state.targetRotX + dy * 0.004, -maxTilt, maxTilt);
      state.velocityY = dx * 0.0009;
      state.velocityX = dy * 0.00065;
    }

    function onUp(e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (element.releasePointerCapture) {
        try { element.releasePointerCapture(e.pointerId); } catch (err) {}
      }
      if (pointers.size >= 1) {
        pinchStart = 0;
        if (pointers.size === 1) {
          var remainingId = pointers.keys().next().value;
          var remaining = pointers.get(remainingId);
          startDrag(remaining.x, remaining.y, remainingId);
        } else {
          stopDrag();
        }
      } else {
        pinchStart = 0;
        stopDrag();
        element.classList.remove('is-dragging');
      }
    }

    function onDblClick(e) {
      e.preventDefault();
      if (opts.onReset) opts.onReset();
    }

    function onWheel(e) {
      // The page keeps scrolling naturally until the visitor interacts with
      // the globe (click/focus), or uses Ctrl/Cmd + wheel (trackpad pinch).
      var force = e.ctrlKey || e.metaKey;
      if (!state.activated && !force) return;
      e.preventDefault();
      activate();
      var delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      setZoom(state.targetZoom * Math.exp(-delta * (force ? 0.009 : 0.0013)));
    }

    function onKeyDown(e) {
      var handled = true;
      switch (e.key) {
        case 'ArrowLeft': state.targetRotY -= 0.2; break;
        case 'ArrowRight': state.targetRotY += 0.2; break;
        case 'ArrowUp': state.targetRotX = clamp(state.targetRotX - 0.14, -maxTilt, maxTilt); break;
        case 'ArrowDown': state.targetRotX = clamp(state.targetRotX + 0.14, -maxTilt, maxTilt); break;
        case '+': case '=': activate(); setZoom(state.targetZoom + 0.18); break;
        case '-': case '_': activate(); setZoom(state.targetZoom - 0.18); break;
        case '0': case 'Home':
          e.preventDefault();
          if (opts.onReset) opts.onReset();
          return;
        default: handled = false;
      }
      if (handled) {
        e.preventDefault();
        activate();
      }
    }

    function onDocPointerDown(e) {
      if (!container.contains(e.target)) deactivate();
    }

    function onFocusOut(e) {
      if (!e.relatedTarget || !container.contains(e.relatedTarget)) deactivate();
    }

    element.style.touchAction = 'none';
    element.style.cursor = 'grab';
    element.addEventListener('pointerdown', onDown);
    element.addEventListener('pointermove', onMove);
    element.addEventListener('pointerup', onUp);
    element.addEventListener('pointercancel', onUp);
    element.addEventListener('dblclick', onDblClick);
    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('keydown', onKeyDown);
    container.addEventListener('focusin', activate);
    container.addEventListener('focusout', onFocusOut);
    document.addEventListener('pointerdown', onDocPointerDown, true);

    return { setZoom: setZoom };
  }

  /* ------------------------------------------
   * Textures de la Terre (partagées entre les deux scènes)
   * ------------------------------------------ */
  var textureStore = null;

  function solidTexture(r, g, b, a, srgb) {
    var data = new Uint8Array([r, g, b, a]);
    var tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
    tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }

  function getTextureStore(renderer) {
    if (textureStore) return textureStore;

    var maxAniso = 1;
    if (renderer && renderer.capabilities && renderer.capabilities.getMaxAnisotropy) {
      maxAniso = renderer.capabilities.getMaxAnisotropy();
    }
    var isWebGL2 = !!(renderer && renderer.capabilities && renderer.capabilities.isWebGL2);
    var localFirst = /^https?:$/.test(window.location.protocol);

    var specs = {
      day: {
        local: 'assets/earth/earth-day.webp',
        cdn: 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
        srgb: true, placeholder: [26, 74, 118, 255], aniso: Math.min(8, maxAniso)
      },
      night: {
        local: 'assets/earth/earth-night.webp',
        cdn: 'https://unpkg.com/three-globe/example/img/earth-night.jpg',
        srgb: true, placeholder: [0, 0, 0, 255], aniso: Math.min(4, maxAniso)
      },
      water: {
        local: 'assets/earth/earth-water.webp',
        cdn: 'https://unpkg.com/three-globe/example/img/earth-water.png',
        srgb: false, placeholder: [0, 0, 0, 255], aniso: Math.min(2, maxAniso)
      },
      topo: {
        local: 'assets/earth/earth-topology.webp',
        cdn: 'https://unpkg.com/three-globe/example/img/earth-topology.png',
        srgb: false, placeholder: [96, 96, 96, 255], aniso: Math.min(2, maxAniso)
      },
      clouds: {
        local: 'assets/earth/earth-clouds.webp',
        cdn: 'https://threejs.org/examples/textures/planets/earth_clouds_1024.png',
        srgb: false, placeholder: [0, 0, 0, 0], aniso: Math.min(4, maxAniso), cloud: true
      }
    };

    var loader = new THREE.TextureLoader();
    var entries = {};
    var keys = Object.keys(specs);
    var pending = keys.length;
    var settledCallbacks = [];
    var settled = false;

    function settle() {
      if (settled) return;
      settled = true;
      settledCallbacks.forEach(function (cb) {
        try { cb(); } catch (err) {}
      });
      settledCallbacks.length = 0;
    }

    function finishEntry() {
      pending -= 1;
      if (pending <= 0) settle();
    }

    function isPowerOfTwo(n) {
      return n > 0 && (n & (n - 1)) === 0;
    }

    Object.keys(specs).forEach(function (key) {
      var spec = specs[key];
      var entry = {
        texture: solidTexture(spec.placeholder[0], spec.placeholder[1], spec.placeholder[2], spec.placeholder[3], spec.srgb),
        useAlpha: true,
        refs: [],
        loaded: false,
        failed: false,
        spec: spec
      };
      entries[key] = entry;

      var urls = localFirst ? [spec.local, spec.cdn] : [spec.cdn, spec.local];

      function tryLoad(index) {
        if (index >= urls.length) {
          entry.failed = true;
          finishEntry();
          return;
        }
        var url = urls[index];
        loader.load(
          url,
          function (tex) {
            tex.colorSpace = spec.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
            tex.anisotropy = spec.aniso;
            // Repeat horizontally so the anti-meridian seam stays invisible.
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.ClampToEdgeWrapping;
            // WebP textures are decoded like any other bitmap: mipmaps can be
            // generated whenever WebGL2 is available (or the image is POT),
            // which keeps the surface crisp and flicker-free when zoomed.
            var img = tex.image || {};
            var w = img.width || img.naturalWidth || 0;
            var h = img.height || img.naturalHeight || 0;
            var canMip = isWebGL2 || (isPowerOfTwo(w) && isPowerOfTwo(h));
            tex.generateMipmaps = canMip;
            tex.minFilter = canMip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
            tex.magFilter = THREE.LinearFilter;
            tex.needsUpdate = true;
            entry.texture = tex;
            entry.loaded = true;
            entry.useAlpha = spec.cloud ? (url === spec.local) : true;
            entry.refs.forEach(function (cb) {
              try { cb(tex, entry.useAlpha); } catch (err) {}
            });
            finishEntry();
          },
          undefined,
          function () {
            tryLoad(index + 1);
          }
        );
      }
      tryLoad(0);
    });

    textureStore = {
      get: function (key) { return entries[key].texture; },
      useAlpha: function (key) { return entries[key].useAlpha; },
      isLoaded: function (key) { return !!(entries[key] && entries[key].loaded); },
      hasPending: function () { return pending > 0; },
      use: function (key, cb) {
        var entry = entries[key];
        entry.refs.push(cb);
        cb(entry.texture, entry.useAlpha);
      },
      // Calls cb immediately with { ready: boolean } once every texture is
      // either loaded or failed. `ready` is true when the Earth surface
      // textures are available.
      whenSettled: function (cb) {
        function notify() {
          cb({
            day: entries.day.loaded,
            night: entries.night.loaded,
            water: entries.water.loaded,
            topo: entries.topo.loaded,
            clouds: entries.clouds.loaded
          });
        }
        if (settled) notify();
        else settledCallbacks.push(notify);
      }
    };
    return textureStore;
  }

  /* ------------------------------------------
   * Shaders de la Terre (inspir�s de three.js webgpu_tsl_earth)
   * ------------------------------------------ */
  var EARTH_VERT = [
    'varying vec2 vUv;',
    'varying vec3 vNormalW;',
    'varying vec3 vPosW;',
    'void main() {',
    '  vUv = uv;',
    '  vNormalW = normalize((modelMatrix * vec4(normal, 0.0)).xyz);',
    '  vec4 wp = modelMatrix * vec4(position, 1.0);',
    '  vPosW = wp.xyz;',
    '  gl_Position = projectionMatrix * viewMatrix * wp;',
    '}'
  ].join('\n');

  var EARTH_FRAG = [
    'uniform sampler2D dayMap;',
    'uniform sampler2D nightMap;',
    'uniform sampler2D waterMap;',
    'uniform sampler2D topoMap;',
    'uniform vec3 sunDir;',
    'uniform float bumpScale;',
    'uniform float nightIntensity;',
    'uniform vec3 atmosphereDayColor;',
    'uniform vec3 atmosphereTwilightColor;',
    'varying vec2 vUv;',
    'varying vec3 vNormalW;',
    'varying vec3 vPosW;',
    'void main() {',
    '  vec3 N = normalize(vNormalW);',
    '  vec3 L = normalize(sunDir);',
    '  vec3 V = normalize(cameraPosition - vPosW);',
    '  float sunOrientation = dot(N, L);',
    '',
    '  // Relief : perturbation de normale � partir de la carte topographique',
    '  float h = texture2D(topoMap, vUv).r;',
    '  vec3 dpdx = dFdx(vPosW);',
    '  vec3 dpdy = dFdy(vPosW);',
    '  float dhdx = dFdx(h);',
    '  float dhdy = dFdy(h);',
    '  vec3 r1 = cross(dpdy, N);',
    '  vec3 r2 = cross(N, dpdx);',
    '  float det = dot(dpdx, r1);',
    '  vec3 grad = sign(det) * (dhdx * r1 + dhdy * r2);',
    '  vec3 Nb = normalize(abs(det) * N - bumpScale * grad);',
    '',
    '  // Couleur de jour',
    '  vec3 dayCol = texture2D(dayMap, vUv).rgb;',
    '  float water = texture2D(waterMap, vUv).r;',
    '  float luma = dot(dayCol, vec3(0.299, 0.587, 0.114));',
    '  dayCol = max(mix(vec3(luma), dayCol, 1.14), 0.0);',
    '',
    '  float ndl = dot(Nb, L);',
    '  float shading = smoothstep(-0.06, 0.34, sunOrientation) * (0.2 + 0.95 * clamp(ndl * 1.05, 0.0, 1.0));',
    '  vec3 lit = dayCol * shading * 1.2;',
    '  lit = mix(lit, lit * vec3(0.84, 0.95, 1.06), water * 0.4);',
    '',
    '  // Lueur chaude du cr�puscule sur le terminateur',
    '  float twilightBand = smoothstep(-0.2, 0.05, sunOrientation) * (1.0 - smoothstep(0.05, 0.38, sunOrientation));',
    '  lit += dayCol * vec3(1.0, 0.56, 0.32) * twilightBand * 0.3;',
    '',
    '  // Reflet sp�culaire sur les oc�ans',
    '  vec3 H = normalize(L + V);',
    '  float spec = pow(max(dot(N, H), 0.0), 110.0) * 0.55;',
    '  spec += pow(max(dot(Nb, H), 0.0), 36.0) * 0.12;',
    '  spec *= smoothstep(0.4, 0.8, water) * smoothstep(-0.02, 0.2, sunOrientation);',
    '  lit += vec3(1.0, 0.95, 0.86) * spec;',
    '',
    '  // Lumi�res des villes c�t� nuit',
    '  float nightMask = 1.0 - smoothstep(-0.18, 0.12, sunOrientation);',
    '  vec3 nightCol = texture2D(nightMap, vUv).rgb;',
    '  vec3 night = (nightCol * nightCol * 0.6 + nightCol * 0.55) * vec3(1.1, 0.97, 0.78) * nightIntensity * nightMask;',
    '  night += vec3(0.006, 0.014, 0.032) * (0.35 + water * 0.65) * nightMask;',
    '',
    '  // Atmosph�re (couleurs jour/cr�puscule comme l\'exemple three.js earth)',
    '  float fresnel = 1.0 - clamp(dot(N, V), 0.0, 1.0);',
    '  vec3 atmosphereColor = mix(atmosphereTwilightColor, atmosphereDayColor, smoothstep(-0.25, 0.75, sunOrientation));',
    '  float dayStrength = smoothstep(-0.25, 0.5, sunOrientation);',
    '  float atmosphereDayStrength = smoothstep(-0.5, 1.0, sunOrientation);',
    '  float atmosphereMix = clamp(atmosphereDayStrength * pow(fresnel, 2.0), 0.0, 1.0);',
    '',
    '  vec3 finalOutput = mix(night, lit, dayStrength);',
    '  finalOutput = mix(finalOutput, atmosphereColor, atmosphereMix);',
    '',
    '  gl_FragColor = vec4(finalOutput, 1.0);',
    '  #include <colorspace_fragment>',
    '}'
  ].join('\n');

  var CLOUD_FRAG = [
    'uniform sampler2D cloudMap;',
    'uniform float cloudAlpha;',
    'uniform vec3 sunDir;',
    'uniform float cloudOpacity;',
    'varying vec2 vUv;',
    'varying vec3 vNormalW;',
    'varying vec3 vPosW;',
    'void main() {',
    '  vec4 c = texture2D(cloudMap, vUv);',
    '  float density = cloudAlpha > 0.5 ? c.a : max(c.r, max(c.g, c.b));',
    '  density = smoothstep(0.03, 0.84, density);',
    '  float ndl = dot(normalize(vNormalW), normalize(sunDir));',
    '  float lightAmt = smoothstep(-0.2, 0.3, ndl);',
    '  float day = smoothstep(-0.08, 0.42, ndl);',
    '  vec3 col = mix(vec3(0.34, 0.44, 0.68), vec3(1.0, 0.985, 0.955), day);',
    '  float twilight = smoothstep(-0.22, 0.02, ndl) * (1.0 - smoothstep(0.02, 0.32, ndl));',
    '  col = mix(col, vec3(1.0, 0.6, 0.38), twilight * 0.5);',
    '  float alpha = density * cloudOpacity * mix(0.1, 1.0, lightAmt);',
    '  gl_FragColor = vec4(col, alpha);',
    '  #include <colorspace_fragment>',
    '}'
  ].join('\n');

  // Coque atmosph�re (style webgpu_tsl_earth : fresnel + orientation soleil)
  var ATMOSPHERE_FRAG = [
    'uniform vec3 sunDir;',
    'uniform float atmosphereIntensity;',
    'uniform vec3 atmosphereDayColor;',
    'uniform vec3 atmosphereTwilightColor;',
    'varying vec3 vNormalW;',
    'varying vec3 vPosW;',
    'void main() {',
    '  vec3 N = normalize(vNormalW);',
    '  vec3 V = normalize(cameraPosition - vPosW);',
    '  vec3 L = normalize(sunDir);',
    '  float sunOrientation = dot(N, L);',
    '  // Fresnel bord (effet coque/halo creux autour de la Terre)',
    '  float fresnel = 1.0 - clamp(abs(dot(N, V)), 0.0, 1.0);',
    '  float edge = clamp((fresnel - 0.62) / (1.0 - 0.62), 0.0, 1.0);',
    '  float alpha = pow(edge, 2.4);',
    '  alpha *= smoothstep(-0.45, 1.0, sunOrientation);',
    '  alpha *= atmosphereIntensity;',
    '  vec3 atmosphereColor = mix(atmosphereTwilightColor, atmosphereDayColor, smoothstep(-0.25, 0.75, sunOrientation));',
    '  gl_FragColor = vec4(atmosphereColor, clamp(alpha, 0.0, 1.0));',
    '  #include <colorspace_fragment>',
    '}'
  ].join('\n');

  function createEarthRig(store, camera, opts) {
    opts = opts || {};
    var radius = 1.55;
    var sunDir = new THREE.Vector3().fromArray(opts.sunDir || [-2.2, 1.05, 2.5]).normalize();
    var initialRotation = opts.initialRotation !== undefined ? opts.initialRotation : -1.72;
    var atmosphereDayColor = new THREE.Color(opts.atmosphereDayColor || '#4db2ff');
    var atmosphereTwilightColor = new THREE.Color(opts.atmosphereTwilightColor || '#bc490b');

    var group = new THREE.Group();
    var tilt = new THREE.Group();
    tilt.rotation.z = -23.4 * Math.PI / 180;
    group.add(tilt);

    var earthUniforms = {
      dayMap: { value: store.get('day') },
      nightMap: { value: store.get('night') },
      waterMap: { value: store.get('water') },
      topoMap: { value: store.get('topo') },
      cameraPosition: { value: camera.position },
      sunDir: { value: sunDir },
      bumpScale: { value: opts.bumpScale !== undefined ? opts.bumpScale : 1.5 },
      nightIntensity: { value: opts.nightIntensity !== undefined ? opts.nightIntensity : 1.45 },
      atmosphereDayColor: { value: atmosphereDayColor },
      atmosphereTwilightColor: { value: atmosphereTwilightColor }
    };
    store.use('day', function (t) { earthUniforms.dayMap.value = t; });
    store.use('night', function (t) { earthUniforms.nightMap.value = t; });
    store.use('water', function (t) { earthUniforms.waterMap.value = t; });
    store.use('topo', function (t) { earthUniforms.topoMap.value = t; });

    var earthMat = new THREE.ShaderMaterial({
      uniforms: earthUniforms,
      vertexShader: EARTH_VERT,
      fragmentShader: EARTH_FRAG,
      extensions: { derivatives: true }
    });
    var earth = new THREE.Mesh(new THREE.SphereGeometry(radius, 128, 96), earthMat);
    earth.rotation.y = initialRotation;
    tilt.add(earth);

    var cloudUniforms = {
      cloudMap: { value: store.get('clouds') },
      cloudAlpha: { value: store.useAlpha('clouds') ? 1 : 0 },
      sunDir: { value: sunDir },
      cloudOpacity: { value: opts.cloudOpacity !== undefined ? opts.cloudOpacity : 0.95 }
    };
    store.use('clouds', function (t, useAlpha) {
      cloudUniforms.cloudMap.value = t;
      cloudUniforms.cloudAlpha.value = useAlpha ? 1 : 0;
    });
    var cloudMat = new THREE.ShaderMaterial({
      uniforms: cloudUniforms,
      vertexShader: EARTH_VERT,
      fragmentShader: CLOUD_FRAG,
      transparent: true,
      depthWrite: false
    });
    var clouds = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.012, 96, 64), cloudMat);
    clouds.rotation.y = initialRotation;
    clouds.renderOrder = 2;
    tilt.add(clouds);

    // Atmosph�re (m�me logique que l'exemple threejs webgpu_tsl_earth)
    var atmosphereMat = new THREE.ShaderMaterial({
      uniforms: {
        cameraPosition: { value: camera.position },
        sunDir: { value: sunDir },
        atmosphereIntensity: { value: (opts.haloIntensity !== undefined ? opts.haloIntensity : 1.0) * 1.25 },
        atmosphereDayColor: { value: atmosphereDayColor },
        atmosphereTwilightColor: { value: atmosphereTwilightColor }
      },
      vertexShader: EARTH_VERT,
      fragmentShader: ATMOSPHERE_FRAG,
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false
    });
    var atmosphere = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.055, 64, 48), atmosphereMat);
    atmosphere.renderOrder = 1;
    group.add(atmosphere);

    // Halo doux ext�rieur pour garder la lisibilit� sur fond clair/sombre du site
    var haloMat = new THREE.ShaderMaterial({
      uniforms: {
        cameraPosition: { value: camera.position },
        sunDir: { value: sunDir },
        haloIntensity: { value: (opts.haloIntensity !== undefined ? opts.haloIntensity : 1.0) * 0.5 }
      },
      vertexShader: EARTH_VERT,
      fragmentShader: [
        'uniform vec3 sunDir;',
        'uniform float haloIntensity;',
        'varying vec3 vNormalW;',
        'varying vec3 vPosW;',
        'void main() {',
        '  vec3 N = normalize(vNormalW);',
        '  vec3 V = normalize(cameraPosition - vPosW);',
        '  float rim = clamp(-dot(N, V), 0.0, 1.0);',
        '  float glow = pow(rim, 2.4) * 2.2;',
        '  float sunSide = 0.45 + 0.55 * smoothstep(-0.55, 0.55, dot(N, normalize(sunDir)));',
        '  float a = clamp(glow * sunSide * haloIntensity, 0.0, 1.0);',
        '  vec3 col = mix(vec3(0.08, 0.2, 0.55), vec3(0.45, 0.72, 1.0), sunSide);',
        '  gl_FragColor = vec4(col, a);',
        '  #include <colorspace_fragment>',
        '}'
      ].join('\n'),
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    var halo = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.16, 64, 48), haloMat);
    halo.renderOrder = 0;
    group.add(halo);

    return {
      group: group,
      tilt: tilt,
      earth: earth,
      clouds: clouds,
      atmosphere: atmosphere,
      halo: halo,
      radius: radius
    };
  }

  /* ------------------------------------------
   * Champ d'étoiles
   * ------------------------------------------ */
  function createStars(count, minR, maxR) {
    var positions = new Float32Array(count * 3);
    var colors = new Float32Array(count * 3);
    var sizes = new Float32Array(count);
    var phases = new Float32Array(count);
    var palette = [
      [1, 1, 1], [0.82, 0.9, 1], [1, 0.93, 0.82], [0.72, 0.84, 1], [1, 0.86, 0.72], [0.86, 0.95, 1]
    ];

    for (var i = 0; i < count; i++) {
      var theta = Math.random() * Math.PI * 2;
      var cosPhi = Math.random() * 2 - 1;
      var sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      var r = minR + Math.random() * (maxR - minR);
      positions[i * 3] = r * sinPhi * Math.cos(theta);
      positions[i * 3 + 1] = r * cosPhi;
      positions[i * 3 + 2] = r * sinPhi * Math.sin(theta);

      var c = palette[Math.floor(Math.random() * palette.length)];
      var b = 0.5 + Math.random() * 0.5;
      colors[i * 3] = c[0] * b;
      colors[i * 3 + 1] = c[1] * b;
      colors[i * 3 + 2] = c[2] * b;

      sizes[i] = Math.pow(Math.random(), 3.2) * 3.0 + 0.75;
      phases[i] = Math.random() * 6.283;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    var mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
      },
      vertexShader: [
        'attribute vec3 aColor;',
        'attribute float aSize;',
        'attribute float aPhase;',
        'uniform float uTime;',
        'uniform float uPixelRatio;',
        'varying vec3 vColor;',
        'varying float vTwinkle;',
        'void main() {',
        '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
        '  gl_Position = projectionMatrix * mv;',
        '  float tw = 0.7 + 0.3 * sin(uTime * (0.5 + mod(aPhase, 1.4)) + aPhase * 6.283);',
        '  vTwinkle = tw;',
        '  vColor = aColor;',
        '  gl_PointSize = aSize * uPixelRatio * (56.0 / max(-mv.z, 0.001)) * (0.85 + 0.3 * tw);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec3 vColor;',
        'varying float vTwinkle;',
        'void main() {',
        '  float d = length(gl_PointCoord - vec2(0.5));',
        '  float core = smoothstep(0.5, 0.0, d);',
        '  float a = pow(core, 2.2) * vTwinkle;',
        '  gl_FragColor = vec4(vColor * (0.75 + 0.55 * vTwinkle), a);',
        '  #include <colorspace_fragment>',
        '}'
      ].join('\n')
    });

    var points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.renderOrder = -10;
    return { points: points, material: mat };
  }

  /* ------------------------------------------
   * HERO : la Terre réaliste
   * ------------------------------------------ */
  function createGlobe() {
    var container = document.getElementById('globe-container');
    if (!container) return null;

    var raf = null;
    var settled = false;
    var fallbackTimer = 0;

    function markFallback(force) {
      if (settled && !force) return;
      settled = true;
      if (fallbackTimer) { window.clearTimeout(fallbackTimer); fallbackTimer = 0; }
      container.classList.remove('is-loading');
      container.classList.add('is-ready', 'is-fallback');
      container.setAttribute('data-globe-state', 'fallback');
      container.setAttribute('aria-busy', 'false');
      if (raf !== null) { window.cancelAnimationFrame(raf); raf = null; }
    }

    if (!THREE || !isWebGLAvailable()) {
      markFallback(true);
      return null;
    }

    var renderer;
    try {
      renderer = makeRenderer(container);
    } catch (err) {
      markFallback(true);
      return null;
    }

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(36, 1, 0.1, 400);
    var baseZ = 5.9;
    camera.position.set(0, 0.06, baseZ);

    var store = getTextureStore(renderer);
    var rig = createEarthRig(store, camera, {
      sunDir: [-2.25, 1.05, 2.55],
      initialRotation: -1.72,
      bumpScale: 1.5,
      nightIntensity: 1.55,
      haloIntensity: 1.0,
      cloudOpacity: 0.95
    });
    scene.add(rig.group);

    var stars = createStars(1300, 38, 86);
    scene.add(stars.points);

    // State : rotation + zoom de l'utilisateur (glisser-déposer, pincement)
    var state = {
      targetRotX: 0,
      targetRotY: 0,
      rotX: 0,
      rotY: 0,
      velocityX: 0,
      velocityY: 0,
      isDragging: false,
      targetZoom: 1,
      zoom: 1,
      activated: false
    };

    var zoomInBtn = document.getElementById('globe-zoom-in');
    var zoomOutBtn = document.getElementById('globe-zoom-out');
    var resetBtn = document.getElementById('globe-reset');

    var lastZoomUi = '';
    function syncZoomUi() {
      var atMin = state.targetZoom <= 1.002;
      var atMax = state.targetZoom >= 2.348;
      var pct = Math.round(state.zoom * 100);
      var sig = pct + '|' + atMin + '|' + atMax;
      if (sig === lastZoomUi) return;
      lastZoomUi = sig;
      if (zoomInBtn) zoomInBtn.disabled = atMax;
      if (zoomOutBtn) zoomOutBtn.disabled = atMin;
      container.setAttribute('data-zoom', String(pct));
    }

    function resetGlobe() {
      state.targetRotX = 0;
      state.targetRotY = 0;
      state.velocityX = 0;
      state.velocityY = 0;
      if (state.setZoom) state.setZoom(1);
    }

    var interaction = addGlobeInteraction(container, renderer.domElement, state, {
      maxTilt: 0.62,
      minZoom: 1,
      maxZoom: 2.35,
      onZoom: syncZoomUi,
      onReset: resetGlobe
    });
    state.setZoom = interaction.setZoom;

    function nudgeZoom(delta) {
      state.activated = true;
      container.classList.add('is-active');
      if (state.setZoom) state.setZoom(state.targetZoom + delta);
    }
    if (zoomInBtn) zoomInBtn.addEventListener('click', function () { nudgeZoom(0.25); });
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', function () { nudgeZoom(-0.25); });
    if (resetBtn) resetBtn.addEventListener('click', function () { resetGlobe(); });

    var visible = true;
    var cloudExtra = 0;

    observeVisibility(container, function (v) {
      visible = v;
      if (v && raf === null && settled && !container.classList.contains('is-fallback')) {
        renderFrame();
      } else if (!v && raf !== null) {
        window.cancelAnimationFrame(raf);
        raf = null;
      }
    });

    function onResize() {
      sizeToContainer(container, camera, renderer);
      stars.material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }
    window.addEventListener('resize', onResize);
    if ('ResizeObserver' in window) {
      new ResizeObserver(onResize).observe(container);
    }
    onResize();

    var clock = new THREE.Clock();

    function renderFrame() {
      if (!visible) return;
      raf = window.requestAnimationFrame(renderFrame);
      var dt = Math.min(clock.getDelta(), 0.05);
      var t = clock.elapsedTime;
      var reduced = prefersReduced.matches;

      if (!state.isDragging) {
        state.targetRotY += state.velocityY * 9;
        state.targetRotX += state.velocityX * 9;
        state.targetRotX = clamp(state.targetRotX, -0.62, 0.62);
        state.velocityY *= 0.94;
        state.velocityX *= 0.94;
      }

      var ease = 1 - Math.exp(-dt * 8);
      state.rotX = lerp(state.rotX, state.targetRotX, 1 - Math.exp(-dt * 6));
      state.rotY = lerp(state.rotY, state.targetRotY, 1 - Math.exp(-dt * 6));
      state.zoom = lerp(state.zoom, state.targetZoom, ease);
      if (Math.abs(state.zoom - state.targetZoom) < 0.0005) state.zoom = state.targetZoom;

      rig.group.rotation.x = state.rotX;
      rig.group.rotation.y = state.rotY;
      camera.position.z = baseZ / state.zoom;
      camera.updateProjectionMatrix();

      if (!reduced) {
        rig.earth.rotation.y += dt * (state.isDragging ? 0.012 : 0.05);
        cloudExtra += dt * 0.006;
        stars.material.uniforms.uTime.value = t;
        stars.points.rotation.y = t * 0.004;
      }
      rig.clouds.rotation.y = rig.earth.rotation.y + cloudExtra;
      syncZoomUi();

      renderer.render(scene, camera);
    }

    function markReady() {
      if (settled) return;
      settled = true;
      if (fallbackTimer) { window.clearTimeout(fallbackTimer); fallbackTimer = 0; }
      container.classList.remove('is-loading');
      container.classList.add('is-ready');
      container.setAttribute('data-globe-state', 'ready');
      container.setAttribute('aria-busy', 'false');
      syncZoomUi();
      clock.start();
      if (visible && raf === null) renderFrame();
    }

    // Filet de sécurité : si les textures de base ne sont toujours pas prêtes
    // après 6,5 s, on bascule sur le rendu de secours. Lorsque l'appareil est
    // lent (compilation des shaders, décodage), on accorde deux courtes
    // périodes de grâce tant que des textures sont encore en cours de chargement.
    var graceChecks = 0;
    function checkTexturesTimeout() {
      if (settled) return;
      if (store.isLoaded('day') && store.isLoaded('night')) { markReady(); return; }
      if (store.hasPending() && graceChecks < 2) {
        graceChecks += 1;
        fallbackTimer = window.setTimeout(checkTexturesTimeout, 1800);
        return;
      }
      markFallback();
    }
    fallbackTimer = window.setTimeout(checkTexturesTimeout, 6500);

    store.whenSettled(function (info) {
      if (info.day && info.night) markReady();
      else markFallback();
    });

    renderer.domElement.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      markFallback(true);
    });

    return {
      renderer: renderer,
      destroy: function () {
        window.removeEventListener('resize', onResize);
        if (fallbackTimer) window.clearTimeout(fallbackTimer);
        if (raf) window.cancelAnimationFrame(raf);
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      }
    };
  }

  function observeVisibility(el, onChange) {
    if (!('IntersectionObserver' in window)) {
      onChange(true);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        onChange(entry.isIntersecting);
      });
    }, { threshold: 0.02 });
    io.observe(el);
  }

  /* ------------------------------------------
   * SECTION : modèle atmosphère & particules
   * ------------------------------------------ */
  function createPollutionModel() {
    var container = document.getElementById('pollution-model');
    if (!container) return null;

    var modelSettled = false;
    var modelTimer = 0;

    function markModelFallback(force) {
      if (modelSettled && !force) return;
      modelSettled = true;
      if (modelTimer) { window.clearTimeout(modelTimer); modelTimer = 0; }
      container.classList.remove('is-loading');
      container.classList.add('is-ready', 'is-fallback');
      container.setAttribute('data-model-state', 'fallback');
      container.setAttribute('aria-busy', 'false');
      if (raf) { window.cancelAnimationFrame(raf); raf = null; }
    }

    if (!THREE || !isWebGLAvailable()) {
      markModelFallback(true);
      return null;
    }

    var renderer;
    try {
      renderer = makeRenderer(container);
    } catch (err) {
      markModelFallback(true);
      return null;
    }

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(40, 1, 0.1, 400);
    camera.position.set(0, 0.18, 8.3);

    var store = getTextureStore(renderer);
    var storeReady = false;

    function markModelReady() {
      if (modelSettled) return;
      modelSettled = true;
      if (modelTimer) { window.clearTimeout(modelTimer); modelTimer = 0; }
      container.classList.remove('is-loading');
      container.classList.add('is-ready');
      container.setAttribute('data-model-state', 'ready');
      container.setAttribute('aria-busy', 'false');
    }

    renderer.domElement.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      markModelFallback(true);
    });
    var rig = createEarthRig(store, camera, {
      sunDir: [1.75, 1.1, 2.85],
      initialRotation: -2.7,
      bumpScale: 1.5,
      nightIntensity: 1.45,
      haloIntensity: 1.05,
      cloudOpacity: 0.92
    });
    scene.add(rig.group);

    var stars = createStars(900, 34, 80);
    stars.points.rotation.z = 0.5;
    scene.add(stars.points);

    // --- Nuage de particules de pollution ---
    var particleCount = 700;
    var positions = new Float32Array(particleCount * 3);
    var colors = new Float32Array(particleCount * 3);
    var velocities = new Float32Array(particleCount * 3);
    var clean = new THREE.Color(0x8ee6cf);
    var warn = new THREE.Color(0xf2b45f);
    var danger = new THREE.Color(0xe07a63);

    function randomPointInShell(minR, maxR, beltBias) {
      var u = Math.random();
      var v = Math.random();
      var theta = 2 * Math.PI * u;
      var phi = Math.acos(2 * v - 1);
      if (beltBias && Math.random() < 0.5) {
        phi = Math.PI * 0.5 + (Math.random() - 0.5) * 0.85;
      }
      var r = minR + Math.random() * (maxR - minR);
      return {
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.cos(phi) * 0.82,
        z: r * Math.sin(phi) * Math.sin(theta)
      };
    }

    for (var i = 0; i < particleCount; i++) {
      var p = randomPointInShell(1.7, 2.52, true);
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;

      var mix = Math.random();
      var c = mix < 0.32 ? clean : (mix < 0.7 ? warn : danger);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      velocities[i * 3] = (Math.random() - 0.5) * 0.003;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.002;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.003;
    }

    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    var pMat = new THREE.PointsMaterial({
      size: 0.052,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });
    var pollutionPoints = new THREE.Points(pGeo, pMat);
    rig.group.add(pollutionPoints);

    // --- Particules d'air « propre » ---
    var cleanCount = 180;
    var cleanPos = new Float32Array(cleanCount * 3);
    var cleanCol = new Float32Array(cleanCount * 3);
    for (var j = 0; j < cleanCount; j++) {
      var cp = randomPointInShell(1.62, 1.95, false);
      cleanPos[j * 3] = cp.x;
      cleanPos[j * 3 + 1] = cp.y;
      cleanPos[j * 3 + 2] = cp.z;
      cleanCol[j * 3] = clean.r;
      cleanCol[j * 3 + 1] = clean.g;
      cleanCol[j * 3 + 2] = clean.b;
    }
    var cleanGeo = new THREE.BufferGeometry();
    cleanGeo.setAttribute('position', new THREE.BufferAttribute(cleanPos, 3));
    cleanGeo.setAttribute('color', new THREE.BufferAttribute(cleanCol, 3));
    var cleanMat = new THREE.PointsMaterial({
      size: 0.036,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });
    var cleanPoints = new THREE.Points(cleanGeo, cleanMat);
    rig.group.add(cleanPoints);

    // --- Arcs orbitaux ---
    function makeArc(radius, tiltX, tiltZ, color, opacity) {
      var pts = [];
      var seg = 160;
      for (var k = 0; k <= seg; k++) {
        var a = (k / seg) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a * 2) * 0.07, Math.sin(a) * radius));
      }
      var geo = new THREE.BufferGeometry().setFromPoints(pts);
      var mat = new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: opacity });
      var line = new THREE.Line(geo, mat);
      line.rotation.x = tiltX;
      line.rotation.z = tiltZ;
      rig.group.add(line);
      return line;
    }
    var arc1 = makeArc(2.42, Math.PI * 0.45, 0.25, 0x93e7d2, 0.24);
    var arc2 = makeArc(2.68, Math.PI * 0.58, -0.35, 0xf0b06a, 0.18);
    var arc3 = makeArc(2.94, Math.PI * 0.36, 0.65, 0xe07a63, 0.12);

    // --- Petits satellites capteurs ---
    var sensorGeo = new THREE.SphereGeometry(0.052, 12, 12);
    var sensorMat = new THREE.MeshBasicMaterial({ color: 0xe2fbf6 });
    var sensors = [];
    for (var s = 0; s < 6; s++) {
      var sm = new THREE.Mesh(sensorGeo, sensorMat);
      sm.userData = { r: 2.28 + (s % 2) * 0.34, speed: 0.18 + s * 0.02, offset: s * Math.PI / 3, y: (s % 3 - 1) * 0.42 };
      rig.group.add(sm);
      sensors.push(sm);
    }

    // --- Interaction ---
    var state = {
      targetRotX: -0.2,
      targetRotY: 0.26,
      rotX: -0.2,
      rotY: 0.26,
      velocityX: 0,
      velocityY: 0,
      isDragging: false,
      autoRotate: !prefersReduced.matches,
      showParticles: true
    };
    addPointerDrag(renderer.domElement, state, 0.95);

    var rotateBtn = document.getElementById('model-toggle-rotate');
    var particlesBtn = document.getElementById('model-toggle-particles');
    var particleCountEl = document.getElementById('model-particle-count');

    function syncButtons() {
      if (rotateBtn) {
        rotateBtn.classList.toggle('is-active', state.autoRotate);
        rotateBtn.setAttribute('aria-pressed', state.autoRotate ? 'true' : 'false');
      }
      if (particlesBtn) {
        particlesBtn.classList.toggle('is-active', state.showParticles);
        particlesBtn.setAttribute('aria-pressed', state.showParticles ? 'true' : 'false');
      }
      if (particleCountEl) {
        particleCountEl.textContent = state.showParticles ? String(particleCount + cleanCount) : String(cleanCount);
      }
    }

    if (rotateBtn) {
      rotateBtn.addEventListener('click', function () {
        state.autoRotate = !state.autoRotate;
        syncButtons();
      });
    }
    if (particlesBtn) {
      particlesBtn.addEventListener('click', function () {
        state.showParticles = !state.showParticles;
        pollutionPoints.visible = state.showParticles;
        syncButtons();
      });
    }
    syncButtons();

    var visible = true;
    observeVisibility(container, function (v) {
      visible = v;
      if (v && raf === null && !container.classList.contains('is-fallback')) {
        animate();
      } else if (!v && raf !== null) {
        window.cancelAnimationFrame(raf);
        raf = null;
      }
    });

    function onResize() {
      sizeToContainer(container, camera, renderer);
      stars.material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }
    window.addEventListener('resize', onResize);
    if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(container);
    onResize();

    var clock = new THREE.Clock();
    var raf = null;
    var cloudExtra = 0;

    function animate() {
      if (!visible) return;
      raf = window.requestAnimationFrame(animate);

      var dt = Math.min(clock.getDelta(), 0.05);
      var t = clock.elapsedTime;
      var reduced = prefersReduced.matches;

      if (state.autoRotate && !state.isDragging) {
        state.targetRotY += dt * 0.16;
      } else if (!state.isDragging) {
        state.targetRotY += state.velocityY * 9;
        state.targetRotX += state.velocityX * 9;
        state.targetRotX = clamp(state.targetRotX, -0.95, 0.95);
        state.velocityY *= 0.94;
        state.velocityX *= 0.94;
      }

      state.rotX = lerp(state.rotX, state.targetRotX, 0.07);
      state.rotY = lerp(state.rotY, state.targetRotY, 0.07);
      rig.group.rotation.x = state.rotX;
      rig.group.rotation.y = state.rotY;

      if (state.autoRotate && !state.isDragging && !reduced) {
        rig.earth.rotation.y += dt * 0.045;
      }
      if (!reduced) {
        cloudExtra += dt * 0.006;
        stars.material.uniforms.uTime.value = t;
        stars.points.rotation.y = t * 0.004;
      }
      rig.clouds.rotation.y = rig.earth.rotation.y + cloudExtra;

      pollutionPoints.rotation.y -= dt * 0.032;
      pollutionPoints.rotation.z = Math.sin(t * 0.15) * 0.03;
      cleanPoints.rotation.y += dt * 0.018;

      arc1.rotation.z += dt * 0.015;
      arc2.rotation.y -= dt * 0.018;
      arc3.rotation.z -= dt * 0.01;

      // Dérive d'une partie des particules pour un nuage « vivant »
      var posAttr = pGeo.getAttribute('position');
      var arr = posAttr.array;
      for (var k = 0; k < particleCount; k += 7) {
        var idx3 = k * 3;
        arr[idx3] += velocities[idx3] + Math.sin(t * 0.5 + k) * 0.0008;
        arr[idx3 + 1] += velocities[idx3 + 1] + Math.cos(t * 0.4 + k) * 0.0006;
        arr[idx3 + 2] += velocities[idx3 + 2];

        var x = arr[idx3], y = arr[idx3 + 1], z = arr[idx3 + 2];
        var dist = Math.sqrt(x * x + y * y + z * z) || 1;
        if (dist < 1.68 || dist > 2.6) {
          var np = randomPointInShell(1.75, 2.45, true);
          arr[idx3] = np.x;
          arr[idx3 + 1] = np.y;
          arr[idx3 + 2] = np.z;
        }
      }
      posAttr.needsUpdate = true;

      sensors.forEach(function (sensor, idx) {
        var d = sensor.userData;
        var a = t * d.speed + d.offset;
        sensor.position.x = Math.cos(a) * d.r;
        sensor.position.z = Math.sin(a) * d.r;
        sensor.position.y = d.y + Math.sin(t * 0.8 + idx) * 0.12;
      });

      renderer.render(scene, camera);
    }

    animate();

    var modelGraceChecks = 0;
    function checkModelTexturesTimeout() {
      if (modelSettled) return;
      if (store.isLoaded('day') && store.isLoaded('night')) { markModelReady(); return; }
      if (store.hasPending() && modelGraceChecks < 2) {
        modelGraceChecks += 1;
        modelTimer = window.setTimeout(checkModelTexturesTimeout, 1800);
        return;
      }
      markModelFallback();
    }
    modelTimer = window.setTimeout(checkModelTexturesTimeout, 6500);

    store.whenSettled(function (info) {
      storeReady = true;
      if (info.day && info.night) markModelReady();
      else markModelFallback();
    });

    if (prefersReduced.addEventListener) {
      prefersReduced.addEventListener('change', function () {
        if (prefersReduced.matches) {
          state.autoRotate = false;
          syncButtons();
        }
      });
    }

    return { renderer: renderer, storeReady: storeReady };
  }

  /* ------------------------------------------
   * Inclinaison 3D subtile des cartes
   * ------------------------------------------ */
  function initTilt() {
    var elements = Array.prototype.slice.call(document.querySelectorAll('[data-tilt]'));
    if (!elements.length) return;

    var coarse = window.matchMedia('(pointer: coarse)').matches;
    if (coarse || prefersReduced.matches) return;

    elements.forEach(function (el) {
      var max = parseFloat(el.getAttribute('data-tilt-max') || '7');
      var rect = null;

      function update(e) {
        if (!rect) rect = el.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width;
        var y = (e.clientY - rect.top) / rect.height;
        var rx = (0.5 - y) * max;
        var ry = (x - 0.5) * max;
        el.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      }

      function reset() {
        rect = null;
        el.style.transform = '';
      }

      var raf = null;
      el.addEventListener('mouseenter', function (e) {
        rect = el.getBoundingClientRect();
        update(e);
      });
      el.addEventListener('mousemove', function (e) {
        if (raf) return;
        var ev = e;
        raf = window.requestAnimationFrame(function () {
          raf = null;
          update(ev);
        });
      });
      el.addEventListener('mouseleave', function () {
        if (raf) { window.cancelAnimationFrame(raf); raf = null; }
        reset();
      });
    });
  }

  function showFallbacks() {
    var nodes = document.querySelectorAll('.hero-orb__canvas, .model-stage__canvas');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      node.classList.remove('is-loading');
      node.classList.add('is-ready', 'is-fallback');
      node.setAttribute('aria-busy', 'false');
    }
    var globe = document.getElementById('globe-container');
    if (globe) globe.setAttribute('data-globe-state', 'fallback');
    var model = document.getElementById('pollution-model');
    if (model) model.setAttribute('data-model-state', 'fallback');
  }

  function boot() {
    if (!THREE || !isWebGLAvailable()) {
      showFallbacks();
      initTilt();
      return;
    }

    try { createGlobe(); } catch (err) { showFallbacks(); }
    try { createPollutionModel(); } catch (err) { showFallbacks(); }
    initTilt();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();

}

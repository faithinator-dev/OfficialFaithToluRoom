import * as THREE from 'three';

/**
 * Three.js WebGL Shader Transition & Effect Engine
 * Used strictly for monochrome cool-slate transitions & tactile waves (no 3D scene):
 *  - Subtle monochrome film grain & pointer coordinate sheen on idle stage
 *  - Filmstrip drag/wheel velocity monochrome wave
 *  - Card hover localized ripple pulse
 *  - Squash Theme Toggle radial elastic wave (250ms)
 *  - Filmstrip <-> Index View / Sheet liquid crossfade morph (240ms)
 *  - Internal route curtain wipe (200ms–240ms)
 */
(function initFxLayer() {
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const THEME_COLORS = {
    darkBg: '#090a0c',
    darkRim: '#cfd4de',
    lightBg: '#f4f5f7',
    lightRim: '#2b303a'
  };

  const isSoftwareGl = (() => {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  })();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
      premultipliedAlpha: true
    });
  } catch {
    return;
  }

  const canvas = renderer.domElement;
  canvas.id = 'fxCanvas';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '95'
  });
  document.body.appendChild(canvas);

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const vertexShader = /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  const fragmentShader = /* glsl */ `
    precision highp float;

    varying vec2 vUv;
    uniform float uTime;
    uniform float uAspect;
    uniform vec2 uOrigin;
    uniform float uWipeProgress;
    uniform float uWipeActive;
    uniform float uWipeKind;       // 0: squash wave, 1: exit curtain, 2: enter reveal, 3: mode morph, 4: hover pulse
    uniform vec3 uWipeColor;
    uniform vec3 uRimColor;
    uniform vec2 uPointer;
    uniform float uRippleStrength;
    uniform float uStripVel;
    uniform float uEffectsEnabled;
    uniform float uIsLight;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    void main() {
      vec2 uv = vUv;
      vec2 p = vec2((uv.x - uOrigin.x) * uAspect, uv.y - uOrigin.y);
      float dist = length(p);
      float maxDist = length(vec2(max(uOrigin.x, 1.0 - uOrigin.x) * uAspect, max(uOrigin.y, 1.0 - uOrigin.y))) + 0.25;

      vec3 col = vec3(0.0);
      float alpha = 0.0;

      // Idle ambient layer: subtle cool-slate grain + pointer coordinate sheen + drag velocity wave
      if (uEffectsEnabled > 0.5) {
        float grain = hash(floor(uv * vec2(680.0, 420.0)) + floor(uTime * 12.0));
        float gridX = smoothstep(0.985, 1.0, abs(sin(uv.x * 36.0)));
        float gridY = smoothstep(0.985, 1.0, abs(sin(uv.y * 22.0)));
        float microGrid = max(gridX, gridY);

        vec2 cp = vec2((uv.x - uPointer.x) * uAspect, uv.y - uPointer.y);
        float cDist = length(cp);
        float sheen = smoothstep(0.42, 0.0, cDist) * (0.02 + uRippleStrength * 0.04);
        float pointerGrid = microGrid * smoothstep(0.32, 0.0, cDist) * 0.04;

        // Horizontal filmstrip velocity monochrome wave (strictly brand cool-slate rim)
        float velMag = abs(uStripVel);
        float velWave = sin((uv.x * 18.0) - uTime * 7.0 * sign(uStripVel + 0.0001)) * 0.5 + 0.5;
        float bandMask = smoothstep(0.14, 0.45, uv.y) * smoothstep(0.88, 0.55, uv.y);
        float stripStreak = velMag * (0.04 + 0.05 * velWave) * bandMask;

        float baseGrainAlpha = grain * (uIsLight > 0.5 ? 0.015 : 0.02);
        vec3 grainCol = uIsLight > 0.5 ? vec3(0.09, 0.1, 0.13) : vec3(0.92, 0.94, 0.96);

        col = grainCol * baseGrainAlpha + uRimColor * (sheen + pointerGrid + stripStreak);
        alpha = clamp(baseGrainAlpha + sheen + pointerGrid + stripStreak, 0.0, 0.28);
      }

      // Active GLSL Transition Effects
      if (uWipeActive > 0.5) {
        if (uWipeKind < 0.5) {
          // 0: Squash Theme Radial Elastic Ring
          float eased = 1.0 - pow(1.0 - uWipeProgress, 3.0);
          float angle = atan(p.y, p.x);
          float squashWave = sin(angle * 2.0 + uTime * 3.5) * 0.04 * sin(uWipeProgress * 3.14159265);
          float organic = (noise(uv * 5.5 + uTime * 0.6) - 0.5) * 0.05 * sin(uWipeProgress * 3.14159265);
          float radius = eased * maxDist + squashWave + organic;

          float ring = exp(-abs(dist - radius) * 24.0);
          float softFill = smoothstep(radius + 0.04, radius - 0.02, dist) * (1.0 - smoothstep(0.42, 1.0, uWipeProgress));
          float ringFade = sin(clamp(uWipeProgress, 0.0, 1.0) * 3.14159265);

          float waveAlpha = softFill * 0.78 + ring * 0.48 * ringFade;
          vec3 waveCol = mix(uWipeColor, uRimColor, clamp(ring * 0.85, 0.0, 1.0));
          col = mix(col, waveCol, clamp(waveAlpha, 0.0, 1.0));
          alpha = clamp(max(alpha, waveAlpha), 0.0, 1.0);
        } else if (uWipeKind < 1.5) {
          // 1: Exit Curtain Wipe
          float e = smoothstep(0.0, 1.0, uWipeProgress);
          float curve = (1.0 - abs(uv.x - 0.5) * 2.0);
          curve = curve * curve * 0.14 * sin(e * 3.14159265);
          float edge = e * 1.18 - 0.09 + curve;
          float mask = smoothstep(edge + 0.02, edge - 0.02, uv.y);
          float rim = exp(-abs(uv.y - edge) * 38.0) * sin(e * 3.14159265);
          col = mix(uWipeColor, uRimColor, clamp(rim * 0.8, 0.0, 1.0));
          alpha = clamp(max(alpha, mask * 0.98 + rim * 0.2), 0.0, 1.0);
        } else if (uWipeKind < 2.5) {
          // 2: Enter Reveal Wipe
          float e = smoothstep(0.0, 1.0, uWipeProgress);
          float curve = (1.0 - abs(uv.x - 0.5) * 2.0);
          curve = curve * curve * 0.12 * sin(e * 3.14159265);
          float edge = e * 1.18 - 0.09 + curve;
          float mask = smoothstep(edge - 0.02, edge + 0.02, uv.y);
          float rim = exp(-abs(uv.y - edge) * 36.0) * sin(e * 3.14159265);
          col = mix(uWipeColor, uRimColor, clamp(rim * 0.8, 0.0, 1.0));
          alpha = clamp(max(alpha, mask * 0.98 + rim * 0.2), 0.0, 1.0);
        } else if (uWipeKind < 3.5) {
          // 3: Mode Morph Liquid Ripple
          float e = sin(clamp(uWipeProgress, 0.0, 1.0) * 3.14159265);
          float band = exp(-abs(dist - uWipeProgress * maxDist) * 14.0);
          float n = noise(uv * 6.0 + uTime * 1.4);
          float morphAlpha = (band * 0.3 + n * 0.07 * e) * e;
          vec3 morphCol = mix(uWipeColor, uRimColor, 0.65);
          col = mix(col, morphCol, clamp(morphAlpha, 0.0, 1.0));
          alpha = clamp(max(alpha, morphAlpha), 0.0, 1.0);
        } else {
          // 4: Card Hover Localized Ripple Pulse
          float e = sin(clamp(uWipeProgress, 0.0, 1.0) * 3.14159265);
          float ringRadius = uWipeProgress * 0.3;
          float ring = exp(-abs(dist - ringRadius) * 34.0) * e * 0.18;
          col = mix(col, uRimColor, clamp(ring * 1.3, 0.0, 1.0));
          alpha = clamp(max(alpha, ring), 0.0, 1.0);
        }
      }

      gl_FragColor = vec4(col, alpha);
    }
  `;

  const isLightInit = document.documentElement.dataset.theme === 'light';
  const uniforms = {
    uTime: { value: 0 },
    uAspect: { value: window.innerWidth / Math.max(1, window.innerHeight) },
    uOrigin: { value: new THREE.Vector2(0.5, 0.5) },
    uWipeProgress: { value: 0 },
    uWipeActive: { value: 0 },
    uWipeKind: { value: 0 },
    uWipeColor: { value: new THREE.Color(isLightInit ? THEME_COLORS.lightBg : THEME_COLORS.darkBg) },
    uRimColor: { value: new THREE.Color(isLightInit ? THEME_COLORS.lightRim : THEME_COLORS.darkRim) },
    uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    uRippleStrength: { value: 0 },
    uStripVel: { value: 0 },
    uEffectsEnabled: { value: 1 },
    uIsLight: { value: isLightInit ? 1 : 0 }
  };

  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const quadMat = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false
  });
  scene.add(new THREE.Mesh(quadGeo, quadMat));

  const resize = () => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    uniforms.uAspect.value = w / h;
    renderer.setSize(w, h, false);
    scheduleRender();
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  let frameId = 0;
  let busy = false;
  let dirty = false;
  let disposed = false;
  let lastTs = performance.now();

  let wipeStart = 0;
  let wipeDuration = 240;
  let wipeDoneCb = null;

  let targetPointerX = 0.5;
  let targetPointerY = 0.5;
  let targetRipple = 0;
  let targetStripVel = 0;

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 24);
        }
      };
      frameId = window.setTimeout(poll, 5);
    } else {
      frameId = window.setTimeout(cb, 32);
    }
  }

  function scheduleRender() {
    if (disposed) return;
    if (busy) {
      dirty = true;
      return;
    }
    busy = true;
    frameId = window.requestAnimationFrame(renderFrame);
  }

  function renderFrame() {
    frameId = 0;
    if (disposed) return;
    dirty = false;

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    uniforms.uTime.value = now * 0.001;

    uniforms.uPointer.value.x = THREE.MathUtils.damp(uniforms.uPointer.value.x, targetPointerX, 9, dt);
    uniforms.uPointer.value.y = THREE.MathUtils.damp(uniforms.uPointer.value.y, targetPointerY, 9, dt);
    uniforms.uRippleStrength.value = THREE.MathUtils.damp(uniforms.uRippleStrength.value, targetRipple, 7, dt);
    targetRipple = THREE.MathUtils.damp(targetRipple, 0, 5, dt);

    uniforms.uStripVel.value = THREE.MathUtils.damp(uniforms.uStripVel.value, targetStripVel, 8, dt);
    targetStripVel = THREE.MathUtils.damp(targetStripVel, 0, 6, dt);

    let keepRunning = false;
    if (uniforms.uWipeActive.value > 0.5) {
      const progress = Math.min(1, (now - wipeStart) / wipeDuration);
      uniforms.uWipeProgress.value = progress;
      if (progress >= 1) {
        uniforms.uWipeActive.value = 0;
        uniforms.uWipeProgress.value = 0;
        const cb = wipeDoneCb;
        wipeDoneCb = null;
        if (typeof cb === 'function') cb();
      } else {
        keepRunning = true;
      }
    }

    renderer.render(scene, camera);

    const needsMore =
      keepRunning ||
      uniforms.uRippleStrength.value > 0.015 ||
      Math.abs(uniforms.uStripVel.value) > 0.015;

    const finish = () => {
      busy = false;
      if (dirty || needsMore) scheduleRender();
    };

    if (isSoftwareGl && needsMore) {
      afterDraw(finish);
    } else {
      finish();
    }
  }

  function triggerWipe({ kind, originX, originY, colorHex, rimHex, duration, onComplete }) {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    uniforms.uOrigin.value.set(
      THREE.MathUtils.clamp((originX ?? w * 0.5) / w, 0, 1),
      THREE.MathUtils.clamp(1 - (originY ?? h * 0.5) / h, 0, 1)
    );
    uniforms.uWipeKind.value = kind;
    uniforms.uWipeColor.value.set(colorHex);
    uniforms.uRimColor.value.set(rimHex);
    uniforms.uWipeProgress.value = 0;
    uniforms.uWipeActive.value = 1;
    wipeStart = performance.now();
    wipeDuration = duration || 240;
    wipeDoneCb = onComplete || null;
    lastTs = performance.now();
    scheduleRender();
  }

  // 1. Squash Theme Wave (250ms)
  window.addEventListener('theme:squash', e => {
    const isLight = e.detail?.theme === 'light';
    uniforms.uIsLight.value = isLight ? 1 : 0;
    triggerWipe({
      kind: 0,
      originX: e.detail?.originX,
      originY: e.detail?.originY,
      colorHex: isLight ? THEME_COLORS.lightBg : THEME_COLORS.darkBg,
      rimHex: isLight ? THEME_COLORS.lightRim : THEME_COLORS.darkRim,
      duration: 250
    });
  });

  // 2. Mode Morph Pulse (240ms)
  window.addEventListener('fx:morph', e => {
    const isLight = document.documentElement.dataset.theme === 'light';
    triggerWipe({
      kind: 3,
      originX: e.detail?.originX,
      originY: e.detail?.originY,
      colorHex: isLight ? THEME_COLORS.lightBg : THEME_COLORS.darkBg,
      rimHex: isLight ? THEME_COLORS.lightRim : THEME_COLORS.darkRim,
      duration: 240
    });
  });

  // 3. Card Hover Ripple Pulse (210ms)
  window.addEventListener('fx:hover', e => {
    if (uniforms.uEffectsEnabled.value < 0.5 || uniforms.uWipeActive.value > 0.5) return;
    const isLight = document.documentElement.dataset.theme === 'light';
    triggerWipe({
      kind: 4,
      originX: e.detail?.originX,
      originY: e.detail?.originY,
      colorHex: isLight ? THEME_COLORS.lightBg : THEME_COLORS.darkBg,
      rimHex: isLight ? THEME_COLORS.lightRim : THEME_COLORS.darkRim,
      duration: 210
    });
  });

  // 4. Horizontal Carousel Velocity Pulse
  window.addEventListener('fx:velocity', e => {
    targetStripVel = THREE.MathUtils.clamp(e.detail?.vel || 0, -1, 1);
    scheduleRender();
  });

  // 5. Effects On/Off Toggle
  window.addEventListener('fx:toggle-ambient', e => {
    uniforms.uEffectsEnabled.value = e.detail?.enabled ? 1 : 0;
    scheduleRender();
  });

  const onPointerMove = e => {
    if (uniforms.uEffectsEnabled.value < 0.5) return;
    targetPointerX = e.clientX / Math.max(1, window.innerWidth);
    targetPointerY = 1 - e.clientY / Math.max(1, window.innerHeight);
    targetRipple = 1;
    scheduleRender();
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  // 6. Internal Route Curtain Transition (200ms exit -> 240ms enter)
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;

    const rawHref = link.getAttribute('href') || '';
    if (rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;

    let url;
    try {
      url = new URL(link.href, window.location.origin);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.hash) return;
    if (url.pathname.startsWith('/admin')) return;

    e.preventDefault();
    const isLight = document.documentElement.dataset.theme === 'light';
    try {
      sessionStorage.setItem('faith-fx-reveal', '1');
    } catch {}
    triggerWipe({
      kind: 1,
      originX: e.clientX,
      originY: e.clientY,
      colorHex: isLight ? THEME_COLORS.lightBg : THEME_COLORS.darkBg,
      rimHex: isLight ? THEME_COLORS.lightRim : THEME_COLORS.darkRim,
      duration: 200,
      onComplete: () => {
        window.location.href = url.href;
      }
    });
  });

  try {
    const shouldReveal = sessionStorage.getItem('faith-fx-reveal') === '1';
    if (shouldReveal) sessionStorage.removeItem('faith-fx-reveal');
    if (shouldReveal) {
      const isLight = document.documentElement.dataset.theme === 'light';
      triggerWipe({
        kind: 2,
        colorHex: isLight ? THEME_COLORS.lightBg : THEME_COLORS.darkBg,
        rimHex: isLight ? THEME_COLORS.lightRim : THEME_COLORS.darkRim,
        duration: 240
      });
    }
  } catch {}

  window.addEventListener('pagehide', () => {
    disposed = true;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    quadGeo.dispose();
    quadMat.dispose();
    renderer.dispose();
    canvas.remove();
  }, { once: true });
})();

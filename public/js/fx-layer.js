import * as THREE from 'three';

/**
 * Three.js WebGL Shader Transition & Effect Engine
 * Used strictly for visual transitions & reactive displacement effects:
 *  - Squash Theme Toggle radial elastic wave
 *  - Filmstrip <-> Index View liquid crossfade morph
 *  - Scroll/drag velocity displacement pulse
 *  - Internal route curtain wipe
 */
(function initFxLayer() {
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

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
    width: '100vw',
    height: '100vh',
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
    uniform float uWipeKind;       // 0: squash wave, 1: exit curtain, 2: enter reveal, 3: mode morph pulse
    uniform vec3 uWipeColor;
    uniform vec3 uRimColor;
    uniform vec2 uPointer;
    uniform float uRippleStrength;
    uniform float uStripVel;       // horizontal carousel velocity
    uniform float uEffectsEnabled;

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

      // Ambient pointer sheen + horizontal strip velocity grain/wave
      if (uEffectsEnabled > 0.5) {
        vec2 cp = vec2((uv.x - uPointer.x) * uAspect, uv.y - uPointer.y);
        float cDist = length(cp);
        float sheen = smoothstep(0.36, 0.0, cDist) * uRippleStrength * 0.06;

        float velWave = sin((uv.x * 14.0) - uTime * 5.0) * 0.5 + 0.5;
        float stripStreak = abs(uStripVel) * (0.04 + 0.04 * velWave) * smoothstep(0.18, 0.5, uv.y) * smoothstep(0.86, 0.5, uv.y);

        alpha = max(alpha, sheen + stripStreak);
        col = uRimColor;
      }

      // Active GLSL Transition Effects
      if (uWipeActive > 0.5) {
        if (uWipeKind < 0.5) {
          // 0: Squash Theme Radial Elastic Ring
          float eased = 1.0 - pow(1.0 - uWipeProgress, 3.0);
          float angle = atan(p.y, p.x);
          float squashWave = sin(angle * 2.0 + uTime * 3.5) * 0.048 * sin(uWipeProgress * 3.14159265);
          float organic = (noise(uv * 5.5 + uTime * 0.6) - 0.5) * 0.07 * sin(uWipeProgress * 3.14159265);
          float radius = eased * maxDist + squashWave + organic;

          float ring = exp(-abs(dist - radius) * 20.0);
          float softFill = smoothstep(radius + 0.05, radius - 0.02, dist) * (1.0 - smoothstep(0.45, 1.0, uWipeProgress));
          float ringFade = sin(clamp(uWipeProgress, 0.0, 1.0) * 3.14159265);

          float waveAlpha = softFill * 0.85 + ring * 0.45 * ringFade;
          col = mix(uWipeColor, uRimColor, clamp(ring * 0.9, 0.0, 1.0));
          alpha = clamp(max(alpha, waveAlpha), 0.0, 1.0);
        } else if (uWipeKind < 1.5) {
          // 1: Exit Curtain Wipe
          float e = smoothstep(0.0, 1.0, uWipeProgress);
          float curve = (1.0 - abs(uv.x - 0.5) * 2.0);
          curve = curve * curve * 0.16 * sin(e * 3.14159265);
          float edge = e * 1.18 - 0.09 + curve;
          float mask = smoothstep(edge + 0.02, edge - 0.02, uv.y);
          float rim = exp(-abs(uv.y - edge) * 38.0) * sin(e * 3.14159265);
          col = mix(uWipeColor, uRimColor, clamp(rim * 0.85, 0.0, 1.0));
          alpha = clamp(max(alpha, mask * 0.98 + rim * 0.24), 0.0, 1.0);
        } else if (uWipeKind < 2.5) {
          // 2: Enter Reveal Wipe
          float e = smoothstep(0.0, 1.0, uWipeProgress);
          float curve = (1.0 - abs(uv.x - 0.5) * 2.0);
          curve = curve * curve * 0.14 * sin(e * 3.14159265);
          float edge = e * 1.18 - 0.09 + curve;
          float mask = smoothstep(edge - 0.02, edge + 0.02, uv.y);
          float rim = exp(-abs(uv.y - edge) * 36.0) * sin(e * 3.14159265);
          col = mix(uWipeColor, uRimColor, clamp(rim * 0.85, 0.0, 1.0));
          alpha = clamp(max(alpha, mask * 0.98 + rim * 0.24), 0.0, 1.0);
        } else {
          // 3: Mode Morph Liquid Ripple (Filmstrip <-> Index List / Expand Sheet)
          float e = sin(clamp(uWipeProgress, 0.0, 1.0) * 3.14159265);
          float band = exp(-abs(dist - uWipeProgress * maxDist) * 14.0);
          float n = noise(uv * 6.0 + uTime * 1.4);
          float morphAlpha = (band * 0.34 + n * 0.09 * e) * e;
          col = mix(uWipeColor, uRimColor, 0.65);
          alpha = clamp(max(alpha, morphAlpha), 0.0, 1.0);
        }
      }

      gl_FragColor = vec4(col * alpha, alpha);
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
    uWipeColor: { value: new THREE.Color(isLightInit ? '#f3f2ee' : '#070709') },
    uRimColor: { value: new THREE.Color(isLightInit ? '#1d4ed8' : '#6094ff') },
    uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    uRippleStrength: { value: 0 },
    uStripVel: { value: 0 },
    uEffectsEnabled: { value: 1 }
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
  let wipeDuration = 600;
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
          frameId = window.setTimeout(cb, 32);
        }
      };
      frameId = window.setTimeout(poll, 5);
    } else {
      frameId = window.setTimeout(cb, 48);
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

    uniforms.uPointer.value.x = THREE.MathUtils.damp(uniforms.uPointer.value.x, targetPointerX, 7, dt);
    uniforms.uPointer.value.y = THREE.MathUtils.damp(uniforms.uPointer.value.y, targetPointerY, 7, dt);
    uniforms.uRippleStrength.value = THREE.MathUtils.damp(uniforms.uRippleStrength.value, targetRipple, 5, dt);
    targetRipple = THREE.MathUtils.damp(targetRipple, 0, 3.5, dt);

    uniforms.uStripVel.value = THREE.MathUtils.damp(uniforms.uStripVel.value, targetStripVel, 7, dt);
    targetStripVel = THREE.MathUtils.damp(targetStripVel, 0, 5, dt);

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
    wipeDuration = duration || 600;
    wipeDoneCb = onComplete || null;
    lastTs = performance.now();
    scheduleRender();
  }

  // 1. Squash Theme Wave
  window.addEventListener('theme:squash', e => {
    const isLight = e.detail?.theme === 'light';
    triggerWipe({
      kind: 0,
      originX: e.detail?.originX,
      originY: e.detail?.originY,
      colorHex: isLight ? '#f3f2ee' : '#070709',
      rimHex: isLight ? '#1d4ed8' : '#6094ff',
      duration: 620
    });
  });

  // 2. Mode Morph Pulse (Filmstrip <-> Index List / Expand Sheet)
  window.addEventListener('fx:morph', e => {
    const isLight = document.documentElement.dataset.theme === 'light';
    triggerWipe({
      kind: 3,
      originX: e.detail?.originX,
      originY: e.detail?.originY,
      colorHex: isLight ? '#f3f2ee' : '#070709',
      rimHex: isLight ? '#1d4ed8' : '#6094ff',
      duration: 520
    });
  });

  // 3. Horizontal Carousel Velocity Pulse
  window.addEventListener('fx:velocity', e => {
    targetStripVel = THREE.MathUtils.clamp(e.detail?.vel || 0, -1, 1);
    scheduleRender();
  });

  // 4. Effects On/Off Toggle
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

  // 5. Internal Route Curtain Transition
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
      colorHex: isLight ? '#f3f2ee' : '#070709',
      rimHex: isLight ? '#1d4ed8' : '#6094ff',
      duration: 320,
      onComplete: () => {
        window.location.href = url.href;
      }
    });
  });

  try {
    if (sessionStorage.getItem('faith-fx-reveal') === '1') {
      sessionStorage.removeItem('faith-fx-reveal');
      const isLight = document.documentElement.dataset.theme === 'light';
      triggerWipe({
        kind: 2,
        colorHex: isLight ? '#f3f2ee' : '#070709',
        rimHex: isLight ? '#1d4ed8' : '#6094ff',
        duration: 420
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

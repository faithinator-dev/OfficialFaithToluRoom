(() => {
  const stageShell = document.getElementById('stageShell');
  const ambientBackdropImg = document.getElementById('ambientBackdropImg');
  const filmstripTrack = document.getElementById('filmstripTrack');
  const indexTable = document.getElementById('indexTable');
  const sheetFeed = document.getElementById('sheetFeed');
  const sheetWorkCount = document.getElementById('sheetWorkCount');

  const activeTitle = document.getElementById('activeTitle');
  const activeCategory = document.getElementById('activeCategory');
  const activeYear = document.getElementById('activeYear');
  const activeCaseLink = document.getElementById('activeCaseLink');
  const activeLiveLink = document.getElementById('activeLiveLink');

  const expandedSheet = document.getElementById('expandedSheet');
  const expandBtn = document.getElementById('expandBtn');
  const sheetMinimizeBtn = document.getElementById('sheetMinimizeBtn');

  const holdModeBtn = document.getElementById('holdModeBtn');
  const holdModeLabel = document.getElementById('holdModeLabel');
  const holdRingProgress = document.getElementById('holdRingProgress');
  const escEffectsBtn = document.getElementById('escEffectsBtn');
  const liveClock = document.getElementById('liveClock');

  // Render-hosted apps that set X-Frame-Options: SAMEORIGIN (keep bespoke visual or spec card instead of broken iframe)
  const FRAME_BLOCKED_IDS = new Set(['gitweaver', 'wa-store']);

  function getLiveFrameUrl(project) {
    if (!project || FRAME_BLOCKED_IDS.has(project.id)) return '';
    const link = String(project.liveLink || '').trim();
    return /^https?:\/\//i.test(link) ? link : '';
  }

  // Accurate bespoke visual for Gitweaver (Render SAMEORIGIN)
  const CASE_IMAGES = {
    gitweaver: '/src/assets/images/case_gitweaver_studio_1798600291377.jpg'
  };

  const PROJECT_YEARS = {
    gitweaver: '2025',
    asopay: '2025',
    'wa-store': '2024',
    'insight-ink': '2026',
    whizwizard: '2025',
    finbuddy: '2026',
    'terminal-portfolio': '2026',
    'faith-tolu-webroom': '2025',
    'faithinator-credpal-clone-responsiveness-website': '2025',
    'spartan-online-simulator-game': '2026',
    'naijagrading-system': '2026',
    'c-meet-platform': '2026',
    'excellence-secondary-school': '2026',
    'faith-delight-dishes': '2026',
    'faithinator-dribbble-com': '2026',
    't-konekt': '2026'
  };

  function getProjectYear(project) {
    return project?.year || PROJECT_YEARS[project?.id] || '2025';
  }

  const LENS_CONTENT = {
    recruiters: {
      badge: 'For recruiters',
      copy: 'Frontend-strong, full-stack capable engineer shipping semantic HTML/CSS, fluid Three.js shader transitions, and Node.js/Express backends with clear documentation.',
      meta: 'Full-time or contract · Remote worldwide · Replies within 24h',
      inquiry: 'Full-time engineering role'
    },
    agencies: {
      badge: 'For agency clients',
      copy: 'Reliable white-label partner delivering Client-First Webflow builds, bespoke GLSL transition effects, and clean component handoffs on agency sprint timelines.',
      meta: 'Sprint-ready · Webflow & custom code · Async-friendly',
      inquiry: 'Agency partnership'
    },
    brands: {
      badge: 'For direct brands',
      copy: 'Conversion-focused flagship sites built in a transparent 4-week sprint—pairing sub-second HTML/CSS speed with signature tactile interactions.',
      meta: '4-week fixed timeline · Direct founder collaboration · Launch QA included',
      inquiry: 'Brand website (4-week build)'
    }
  };

  const TIMELINE_CONTENT = {
    1: {
      tag: 'Week 01 / 04',
      summary: 'Week 1 — Discovery & Scope: Align on audience goals, content hierarchy, wireframe flow, and Three.js transition targets before production begins.',
      deliverables: [
        'Goal brief & audience conversion map',
        'Page hierarchy & wireframe blueprint',
        'Stack lock (Webflow, HTML/CSS & Three.js FX)'
      ]
    },
    2: {
      tag: 'Week 02 / 04',
      summary: 'Week 2 — Design & Motion Prototype: Establish Swiss typographic tokens, dual-theme contrast, and physical squash/shader motion curves.',
      deliverables: [
        'Interactive typography & dual-theme system',
        'WebGL transition & squash-toggle prototype',
        'Responsive desktop & mobile layout lock'
      ]
    },
    3: {
      tag: 'Week 03 / 04',
      summary: 'Week 3 — Production Build & Integration: Engineer semantic HTML/CSS or Webflow CMS templates, on-demand WebGL transitions, and backend endpoints.',
      deliverables: [
        'Production frontend & Three.js shader overlay',
        'Backend API / CMS integration & form handling',
        'Staging preview URL for async review'
      ]
    },
    4: {
      tag: 'Week 04 / 04',
      summary: 'Week 4 — QA, Performance & Launch: Audit Core Web Vitals, accessibility, reduced-motion fallbacks, and clean handoff documentation.',
      deliverables: [
        'Cross-browser & mobile device QA pass',
        'SEO metadata, OpenGraph & Lighthouse optimization',
        'Production deployment & handoff Loom/notes'
      ]
    }
  };

  // 1. Live WAT Clock (Lagos, Nigeria)
  function updateClock() {
    if (!liveClock) return;
    try {
      const fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Lagos',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      liveClock.textContent = `${fmt.format(new Date())} WAT`;
    } catch {
      const now = new Date();
      liveClock.textContent = `${now.toTimeString().slice(0, 8)} WAT`;
    }
  }
  updateClock();
  window.setInterval(updateClock, 1000);

  // 2. Non-Interactive Live Preview Frame Scaler
  function updateLiveStageScale(stage, width, height) {
    if (!width) return;
    const scale = width / 1280;
    stage.style.setProperty('--frame-scale', scale.toFixed(4));
    const iframe = stage.querySelector('.live-frame-embed');
    if (iframe && height > 0 && stage.closest('.project-stage-viewport')) {
      iframe.style.height = `${Math.max(800, Math.round(height / scale))}px`;
    }
  }

  const frameResizeObserver = typeof ResizeObserver === 'function'
    ? new ResizeObserver(entries => {
        for (const entry of entries) {
          updateLiveStageScale(entry.target, entry.contentRect.width, entry.contentRect.height);
        }
      })
    : null;

  function attachIframeSrc(iframe) {
    if (!iframe || iframe.getAttribute('src')) return;
    const targetSrc = iframe.dataset.src;
    if (targetSrc) iframe.setAttribute('src', targetSrc);
  }

  const frameLazyObserver = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const stage = entry.target;
          attachIframeSrc(stage.querySelector('.live-frame-embed'));
          frameLazyObserver.unobserve(stage);
        }
      }, { rootMargin: '320px' })
    : null;

  function hydrateLiveFrames(root = document) {
    root.querySelectorAll('.live-frame-stage').forEach(stage => {
      if (!stage.dataset.observed) {
        stage.dataset.observed = '1';
        const rect = stage.getBoundingClientRect();
        updateLiveStageScale(stage, rect.width, rect.height);
        frameResizeObserver?.observe(stage);
      }
      const iframe = stage.querySelector('.live-frame-embed');
      if (iframe && !iframe.dataset.bound) {
        iframe.dataset.bound = '1';
        iframe.addEventListener('load', () => {
          if (iframe.getAttribute('src')) stage.classList.add('is-loaded');
        });
        if (!iframe.getAttribute('src') && iframe.dataset.src) {
          if (frameLazyObserver) {
            frameLazyObserver.observe(stage);
          } else {
            attachIframeSrc(iframe);
          }
        }
      }
    });
  }
  hydrateLiveFrames(document);

  // 3. Audience Lens Synchronization (Top Bar + Expanded Sheet)
  const inquirySelect = document.getElementById('inquiryType');
  const sheetLensBadge = document.getElementById('sheetLensBadge');
  const sheetLensCopy = document.getElementById('sheetLensCopy');
  const sheetLensMeta = document.getElementById('sheetLensMeta');

  function setAudienceLens(key) {
    const data = LENS_CONTENT[key] || LENS_CONTENT.recruiters;
    document.querySelectorAll('[data-lens]').forEach(btn => {
      btn.setAttribute('aria-selected', String(btn.dataset.lens === key));
    });
    if (sheetLensBadge) sheetLensBadge.textContent = data.badge;
    if (sheetLensCopy) sheetLensCopy.textContent = data.copy;
    if (sheetLensMeta) sheetLensMeta.textContent = data.meta;
    if (inquirySelect && data.inquiry) {
      const match = Array.from(inquirySelect.options).find(opt => opt.value === data.inquiry);
      if (match) inquirySelect.value = data.inquiry;
    }
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-lens]');
    if (!btn) return;
    setAudienceLens(btn.dataset.lens);
  });

  // 4. 4-Week Build Timeline Switcher
  const sheetWeekTag = document.getElementById('sheetWeekTag');
  const sheetWeekSummary = document.getElementById('sheetWeekSummary');
  const sheetWeekDeliverables = document.getElementById('sheetWeekDeliverables');

  function setTimelineWeek(weekNum) {
    const data = TIMELINE_CONTENT[weekNum] || TIMELINE_CONTENT[1];
    document.querySelectorAll('[data-week]').forEach(btn => {
      btn.setAttribute('aria-selected', String(Number(btn.dataset.week) === Number(weekNum)));
    });
    if (sheetWeekTag) sheetWeekTag.textContent = data.tag;
    if (sheetWeekSummary) sheetWeekSummary.textContent = data.summary;
    if (sheetWeekDeliverables) {
      sheetWeekDeliverables.innerHTML = data.deliverables.map(item => `<li>${escapeHtml(item)}</li>`).join('');
    }
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-week]');
    if (!btn) return;
    setTimelineWeek(Number(btn.dataset.week));
  });

  // 5. Expanded Sheet Open / Close & Navigation
  function setSheetOpen(open, originX, originY, scrollTargetId) {
    if (!expandedSheet) return;
    expandedSheet.classList.toggle('is-open', open);
    expandedSheet.setAttribute('aria-hidden', String(!open));
    if (expandBtn) {
      expandBtn.setAttribute('aria-expanded', String(open));
      expandBtn.textContent = open ? 'Minimize' : 'Expand';
    }
    window.dispatchEvent(new CustomEvent('fx:morph', { detail: { originX, originY } }));
    if (open) hydrateLiveFrames(expandedSheet);
    if (open && scrollTargetId) {
      window.setTimeout(() => {
        const el = document.getElementById(scrollTargetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  }

  expandBtn?.addEventListener('click', e => {
    const isOpen = expandedSheet?.classList.contains('is-open');
    setSheetOpen(!isOpen, e.clientX, e.clientY);
  });

  sheetMinimizeBtn?.addEventListener('click', e => {
    setSheetOpen(false, e.clientX, e.clientY);
  });

  document.addEventListener('click', e => {
    const targetBtn = e.target.closest('[data-sheet-target]');
    if (targetBtn) {
      const target = targetBtn.dataset.sheetTarget;
      const map = {
        work: 'sheetWorkCol',
        stack: 'sheetLensBlock',
        timeline: 'sheetTimelineBlock',
        contact: 'sheetContactBlock'
      };
      setSheetOpen(true, e.clientX, e.clientY, map[target]);
      return;
    }

    const scrollBtn = e.target.closest('[data-sheet-scroll]');
    if (scrollBtn) {
      const el = document.getElementById(scrollBtn.dataset.sheetScroll);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  // 6. Filmstrip <-> Index List Mode Switcher + Click-and-Hold Full-Screen Dedicated Project Page
  const viewModeBtn = document.getElementById('viewModeBtn');
  const inspectActiveBtn = document.getElementById('inspectActiveBtn');
  const projectStageOverlay = document.getElementById('projectStageOverlay');
  const stageOverlayViewport = document.getElementById('stageOverlayViewport');
  const stageOverlayIndex = document.getElementById('stageOverlayIndex');
  const stageOverlayBadge = document.getElementById('stageOverlayBadge');
  const stageOverlayTitle = document.getElementById('stageOverlayTitle');
  const stageOverlayMeta = document.getElementById('stageOverlayMeta');
  const stageOverlayDesc = document.getElementById('stageOverlayDesc');
  const stageOverlayCaseSections = document.getElementById('stageOverlayCaseSections');
  const stageOverlayStack = document.getElementById('stageOverlayStack');
  const stageOverlayLive = document.getElementById('stageOverlayLive');
  const stageOverlayCase = document.getElementById('stageOverlayCase');
  const stageOverlayRepo = document.getElementById('stageOverlayRepo');
  const stageCloseBtn = document.getElementById('stageCloseBtn');
  const stagePrevBtn = document.getElementById('stagePrevBtn');
  const stageNextBtn = document.getElementById('stageNextBtn');

  let listMode = false;
  let caseStudiesBySlug = new Map();
  let currentProject = null;
  let stageProjects = [];

  function setListMode(next, originX, originY) {
    listMode = Boolean(next);
    if (stageShell) stageShell.classList.toggle('is-list-mode', listMode);
    if (viewModeBtn) {
      viewModeBtn.setAttribute('aria-pressed', String(listMode));
      viewModeBtn.textContent = listMode ? 'Filmstrip view' : 'Index view';
    }
    window.dispatchEvent(new CustomEvent('fx:morph', { detail: { originX, originY } }));
  }

  viewModeBtn?.addEventListener('click', e => {
    setListMode(!listMode, e.clientX, e.clientY);
  });

  function renderProjectOverlay(project) {
    if (!projectStageOverlay || !project) return;
    currentProject = project;
    const idx = Math.max(0, stageProjects.findIndex(p => p.id === project.id));
    const total = Math.max(1, stageProjects.length);
    const numStr = String(idx + 1).padStart(2, '0');
    const totalStr = String(total).padStart(2, '0');
    const cs = project.caseStudySlug ? caseStudiesBySlug.get(project.caseStudySlug) : null;

    if (stageOverlayIndex) stageOverlayIndex.textContent = `${numStr} / ${totalStr} · FULL VIEW`;
    if (stageOverlayBadge) stageOverlayBadge.textContent = cs?.eyebrow || project.badge || 'PROJECT';
    if (stageOverlayTitle) stageOverlayTitle.textContent = project.title;
    if (stageOverlayMeta) {
      const rolePart = cs?.role || (project.categories || []).slice(0, 2).join(' · ') || 'Web engineering';
      const statusPart = cs?.status || (/^https?:\/\//i.test(project.liveLink || '') ? 'Live deployment' : 'Build');
      stageOverlayMeta.textContent = `${getProjectYear(project)} · ${statusPart} · ${rolePart}`;
    }
    if (stageOverlayDesc) {
      stageOverlayDesc.textContent = cs?.summary || project.full_description || project.description || '';
    }

    if (stageOverlayCaseSections) {
      if (cs) {
        stageOverlayCaseSections.innerHTML = `
          <div class="project-stage-section">
            <h3>01 · Problem</h3>
            <p>${escapeHtml(cs.problem)}</p>
          </div>
          <div class="project-stage-section">
            <h3>02 · Approach</h3>
            <p>${escapeHtml(cs.approach)}</p>
          </div>
          <div class="project-stage-section">
            <h3>03 · Architecture</h3>
            <ul>${(cs.architecture || []).map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
          </div>
          <div class="project-stage-section">
            <h3>04 · Decisions</h3>
            <ul>${(cs.decisions || []).map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
          </div>
          <div class="project-stage-section">
            <h3>05 · Reflection</h3>
            <p>${escapeHtml(cs.learning)}</p>
          </div>
        `;
      } else {
        const cats = project.categories || [];
        stageOverlayCaseSections.innerHTML = `
          <div class="project-stage-section">
            <h3>Overview</h3>
            <p>${escapeHtml(project.full_description || project.short_description || project.description)}</p>
          </div>
          ${cats.length ? `
          <div class="project-stage-section">
            <h3>Focus areas</h3>
            <ul>${cats.map(c => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
          </div>` : ''}
        `;
      }
    }

    if (stageOverlayStack) {
      const stack = cs?.stack || project.categories || [];
      stageOverlayStack.textContent = stack.join(' · ');
    }

    if (stageOverlayLive) {
      const liveUrl = project.liveLink && project.liveLink !== '#' ? project.liveLink : '';
      stageOverlayLive.href = liveUrl || '#';
      stageOverlayLive.hidden = !liveUrl;
    }
    if (stageOverlayCase) {
      stageOverlayCase.href = project.caseStudySlug ? `/work/${encodeURIComponent(project.caseStudySlug)}` : '#';
      stageOverlayCase.hidden = !project.caseStudySlug;
    }
    if (stageOverlayRepo) {
      const repoUrl = project.githubLink && project.githubLink !== '#' ? project.githubLink.trim() : '';
      stageOverlayRepo.href = repoUrl || '#';
      stageOverlayRepo.hidden = !repoUrl;
    }

    if (stageOverlayViewport) {
      stageOverlayViewport.innerHTML = buildProjectPreviewHtml(project, idx, total + 1);
      hydrateLiveFrames(stageOverlayViewport);
    }
  }

  function setProjectOverlayOpen(open, project, originX, originY) {
    if (!projectStageOverlay) return;
    if (open) {
      const target = project || currentProject || stageProjects[0];
      if (!target) return;
      renderProjectOverlay(target);
      setActiveProject(target);
    }
    projectStageOverlay.classList.toggle('is-open', open);
    projectStageOverlay.setAttribute('aria-hidden', String(!open));
    holdModeBtn?.setAttribute('aria-expanded', String(open));
    window.dispatchEvent(new CustomEvent('fx:morph', { detail: { originX, originY } }));
    if (open) {
      stageCloseBtn?.focus({ preventScroll: true });
    } else if (stageOverlayViewport) {
      window.setTimeout(() => {
        if (!projectStageOverlay.classList.contains('is-open')) {
          stageOverlayViewport.innerHTML = '';
        }
      }, 240);
    }
  }

  stageCloseBtn?.addEventListener('click', e => {
    setProjectOverlayOpen(false, null, e.clientX, e.clientY);
  });

  inspectActiveBtn?.addEventListener('click', e => {
    setProjectOverlayOpen(true, currentProject || stageProjects[0], e.clientX, e.clientY);
  });

  stagePrevBtn?.addEventListener('click', e => {
    if (!stageProjects.length) return;
    const idx = Math.max(0, stageProjects.findIndex(p => p.id === currentProject?.id));
    const prev = stageProjects[(idx - 1 + stageProjects.length) % stageProjects.length];
    setActiveProject(prev);
    renderProjectOverlay(prev);
    window.dispatchEvent(new CustomEvent('fx:morph', { detail: { originX: e.clientX, originY: e.clientY } }));
  });

  stageNextBtn?.addEventListener('click', e => {
    if (!stageProjects.length) return;
    const idx = Math.max(0, stageProjects.findIndex(p => p.id === currentProject?.id));
    const next = stageProjects[(idx + 1) % stageProjects.length];
    setActiveProject(next);
    renderProjectOverlay(next);
    window.dispatchEvent(new CustomEvent('fx:morph', { detail: { originX: e.clientX, originY: e.clientY } }));
  });

  const RING_CIRCUMFERENCE = 163.36;
  let holdTimer = 0;
  let holdStartTs = 0;
  let holdTriggered = false;
  const HOLD_DURATION = 420;

  function resetHoldProgress() {
    window.cancelAnimationFrame(holdTimer);
    holdTimer = 0;
    if (holdRingProgress) holdRingProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
  }

  function stepHoldProgress(originX, originY) {
    const elapsed = performance.now() - holdStartTs;
    const ratio = Math.min(1, elapsed / HOLD_DURATION);
    if (holdRingProgress) {
      holdRingProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
    }
    if (ratio >= 1) {
      holdTriggered = true;
      const isOpen = projectStageOverlay?.classList.contains('is-open');
      setProjectOverlayOpen(!isOpen, currentProject || stageProjects[0], originX, originY);
      window.setTimeout(resetHoldProgress, 140);
      return;
    }
    holdTimer = window.requestAnimationFrame(() => stepHoldProgress(originX, originY));
  }

  if (holdModeBtn) {
    holdModeBtn.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      holdTriggered = false;
      holdStartTs = performance.now();
      const rect = holdModeBtn.getBoundingClientRect();
      const ox = e.clientX || rect.left + rect.width / 2;
      const oy = e.clientY || rect.top + rect.height / 2;
      stepHoldProgress(ox, oy);
    });

    const cancelHold = () => {
      if (!holdTriggered) resetHoldProgress();
    };
    holdModeBtn.addEventListener('pointerup', cancelHold);
    holdModeBtn.addEventListener('pointerleave', cancelHold);
    holdModeBtn.addEventListener('pointercancel', cancelHold);

    holdModeBtn.addEventListener('click', e => {
      if (holdTriggered) {
        holdTriggered = false;
        return;
      }
      const rect = holdModeBtn.getBoundingClientRect();
      const ox = e.clientX || rect.left + rect.width / 2;
      const oy = e.clientY || rect.top + rect.height / 2;
      const isOpen = projectStageOverlay?.classList.contains('is-open');
      setProjectOverlayOpen(!isOpen, currentProject || stageProjects[0], ox, oy);
    });
  }

  // 7. Effects Toggle (ESC key or button)
  let effectsEnabled = true;
  function toggleEffects() {
    effectsEnabled = !effectsEnabled;
    if (escEffectsBtn) {
      escEffectsBtn.textContent = `FX: ${effectsEnabled ? 'ON' : 'OFF'} [ESC]`;
      escEffectsBtn.setAttribute('aria-pressed', String(effectsEnabled));
    }
    window.dispatchEvent(new CustomEvent('fx:toggle-ambient', { detail: { enabled: effectsEnabled } }));
  }
  escEffectsBtn?.addEventListener('click', toggleEffects);

  // 8. Projects Loader + Live Static Frame Rendering + Filmstrip + Index List + Sheet Visual Feed
  let lastActiveId = '';
  let lastHoverPulseTs = 0;

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function formatProjectHref(p) {
    if (p.caseStudySlug) return `/work/${encodeURIComponent(p.caseStudySlug)}`;
    if (p.liveLink && p.liveLink !== '#') return p.liveLink;
    if (p.githubLink && p.githubLink !== '#') return p.githubLink.trim();
    return '#';
  }

  function isExternalHref(href) {
    return /^https?:\/\//i.test(href);
  }

  function buildProjectPreviewHtml(project, idx, eagerCount = 4) {
    const liveUrl = getLiveFrameUrl(project);
    const imgSrc = CASE_IMAGES[project.caseStudySlug || project.id];
    const stackText = (project.categories || []).slice(0, 3).join(' · ');
    const year = getProjectYear(project);
    const numStr = String(idx + 1).padStart(2, '0');

    if (liveUrl) {
      const isEager = idx < eagerCount;
      const srcAttr = isEager
        ? `src="${escapeHtml(liveUrl)}"`
        : `data-src="${escapeHtml(liveUrl)}"`;
      return `
        <div class="live-frame-stage" inert aria-hidden="true">
          <div class="live-frame-skeleton">
            <div class="live-frame-skeleton-top">
              <span>${numStr} · LIVE PREVIEW</span>
              <span>${escapeHtml(year)}</span>
            </div>
            <div class="live-frame-skeleton-title">${escapeHtml(project.title)}</div>
            <div class="live-frame-skeleton-sub">${escapeHtml(stackText)}</div>
          </div>
          <iframe
            class="live-frame-embed"
            ${srcAttr}
            title="${escapeHtml(project.title)} live preview"
            loading="${isEager ? 'eager' : 'lazy'}"
            scrolling="no"
            tabindex="-1"
            sandbox="allow-scripts allow-same-origin"
            referrerpolicy="no-referrer"
          ></iframe>
        </div>
      `;
    }

    if (imgSrc) {
      return `<img src="${escapeHtml(imgSrc)}" width="1280" height="800" alt="${escapeHtml(project.title)} preview" loading="${idx < eagerCount ? 'eager' : 'lazy'}" referrerpolicy="no-referrer">`;
    }

    return `
      <div class="strip-art">
        <span class="strip-art-num">${numStr} · ${escapeHtml(year)}</span>
        <span class="strip-art-title">${escapeHtml(project.title)}</span>
        <span class="strip-art-stack">${escapeHtml(project.badge || stackText)}</span>
      </div>
    `;
  }

  function setActiveProject(project) {
    if (!project) return;
    currentProject = project;
    if (activeTitle) activeTitle.textContent = project.title;
    if (activeCategory) activeCategory.textContent = project.badge || (project.categories || []).slice(0, 2).join(' · ');
    if (activeYear) activeYear.textContent = getProjectYear(project);
    if (holdModeLabel) holdModeLabel.textContent = 'Hold · Full view';
    if (holdModeBtn) holdModeBtn.setAttribute('aria-label', `Click and hold to open ${project.title} in full view`);

    if (activeCaseLink) {
      if (project.caseStudySlug) {
        activeCaseLink.href = `/work/${encodeURIComponent(project.caseStudySlug)}`;
        activeCaseLink.textContent = 'Case study ↗';
        activeCaseLink.removeAttribute('target');
        activeCaseLink.removeAttribute('rel');
        activeCaseLink.hidden = false;
      } else if (project.githubLink && project.githubLink !== '#') {
        activeCaseLink.href = project.githubLink.trim();
        activeCaseLink.textContent = 'Source ↗';
        activeCaseLink.target = '_blank';
        activeCaseLink.rel = 'noopener noreferrer';
        activeCaseLink.hidden = false;
      } else {
        activeCaseLink.hidden = true;
      }
    }

    if (activeLiveLink) {
      if (project.liveLink && project.liveLink !== '#') {
        activeLiveLink.href = project.liveLink;
        activeLiveLink.hidden = false;
      } else {
        activeLiveLink.hidden = true;
      }
    }

    const imgSrc = CASE_IMAGES[project.caseStudySlug || project.id];
    if (ambientBackdropImg) {
      if (imgSrc) {
        ambientBackdropImg.src = imgSrc;
        ambientBackdropImg.classList.add('is-visible');
      } else {
        ambientBackdropImg.classList.remove('is-visible');
      }
    }

    document.querySelectorAll('.strip-card').forEach(card => {
      card.classList.toggle('is-active', card.dataset.slug === project.id);
    });
    document.querySelectorAll('.index-row').forEach(row => {
      row.classList.toggle('is-current', row.dataset.slug === project.id);
    });
  }

  function renderProjects(allProjects) {
    const priorityIds = [
      'gitweaver',
      'pulse-terminal',
      'stickgen',
      'asopay',
      'vespers',
      'hearth-herb',
      'insight-ink',
      'maison-amani',
      'bill-splitter',
      'cwf-outreach',
      'jerisolos-real-estates',
      'fitness-hub',
      'whizwizard',
      'finbuddy',
      'terminal-portfolio',
      'imperial-heritage-hotel',
      'niyassakh-real-estate',
      'visionaire-academy',
      'virallancerp',
      'wa-store',
      'c-meet-platform',
      'naijagrading-system',
      'excellence-secondary-school',
      'faith-tolu-webroom',
      'faithinator-credpal-clone-responsiveness-website',
      'spartan-online-simulator-game'
    ];
    const byId = new Map(allProjects.map(p => [p.id, p]));
    const prioritized = priorityIds.map(id => byId.get(id)).filter(Boolean);
    const seen = new Set(prioritized.map(p => p.id));
    const remainingLive = allProjects.filter(
      p => !seen.has(p.id) && /^https?:\/\//i.test(String(p.liveLink || '').trim())
    );
    stageProjects = [...prioritized, ...remainingLive];
    if (!stageProjects.length) stageProjects = allProjects.slice(0, 12);

    if (filmstripTrack) {
      filmstripTrack.innerHTML = stageProjects.map((project, idx) => {
        const href = formatProjectHref(project);
        const external = isExternalHref(href);
        return `
          <article class="strip-card ${idx === 0 ? 'is-active' : ''}" data-slug="${escapeHtml(project.id)}">
            <a class="strip-thumb" href="${escapeHtml(href)}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''}>
              ${buildProjectPreviewHtml(project, idx, 4)}
            </a>
          </article>
        `;
      }).join('');
      hydrateLiveFrames(filmstripTrack);
    }

    if (indexTable) {
      indexTable.innerHTML = stageProjects.map((project, idx) => {
        const href = formatProjectHref(project);
        const external = isExternalHref(href);
        const cat = project.badge || (project.categories || []).slice(0, 2).join(' · ');
        const year = getProjectYear(project);
        return `
          <a class="index-row ${idx === 0 ? 'is-current' : ''}" role="listitem" data-slug="${escapeHtml(project.id)}" href="${escapeHtml(href)}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''}>
            <span class="index-row-title">${escapeHtml(project.title)}</span>
            <span class="index-row-cat">${escapeHtml(cat)}</span>
            <span class="index-row-year">${escapeHtml(year)}</span>
          </a>
        `;
      }).join('');
    }

    if (sheetFeed) {
      const feedItems = stageProjects.slice(0, 12);
      if (sheetWorkCount) sheetWorkCount.textContent = `${stageProjects.length} Live Builds`;
      sheetFeed.innerHTML = feedItems.map((project, idx) => {
        const href = formatProjectHref(project);
        const external = isExternalHref(href);
        const cat = (project.categories || []).slice(0, 2).join(' · ');
        return `
          <a class="sheet-feed-card" href="${escapeHtml(href)}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''}>
            <div class="sheet-feed-img">${buildProjectPreviewHtml(project, idx, 2)}</div>
            <div class="sheet-feed-meta">
              <strong>${escapeHtml(project.title)}</strong>
              <span class="tabular">${escapeHtml(cat)} · ${escapeHtml(getProjectYear(project))}</span>
            </div>
          </a>
        `;
      }).join('');
      hydrateLiveFrames(sheetFeed);
    }

    setActiveProject(stageProjects[0]);
  }

  function triggerHoverFx(targetEl, event) {
    const now = performance.now();
    if (now - lastHoverPulseTs < 240) return;
    lastHoverPulseTs = now;
    const rect = targetEl.getBoundingClientRect();
    const ox = event?.clientX || (rect.left + rect.width * 0.5);
    const oy = event?.clientY || (rect.top + rect.height * 0.5);
    window.dispatchEvent(new CustomEvent('fx:hover', { detail: { originX: ox, originY: oy } }));
  }

  filmstripTrack?.addEventListener('pointerover', e => {
    const card = e.target.closest('.strip-card');
    if (!card) return;
    if (card.dataset.slug !== lastActiveId) {
      lastActiveId = card.dataset.slug;
      const found = stageProjects.find(p => p.id === card.dataset.slug);
      if (found) setActiveProject(found);
      triggerHoverFx(card, e);
    }
  });

  indexTable?.addEventListener('pointerover', e => {
    const row = e.target.closest('.index-row');
    if (!row) return;
    if (row.dataset.slug !== lastActiveId) {
      lastActiveId = row.dataset.slug;
      const found = stageProjects.find(p => p.id === row.dataset.slug);
      if (found) setActiveProject(found);
      triggerHoverFx(row, e);
    }
  });

  indexTable?.addEventListener('focusin', e => {
    const row = e.target.closest('.index-row');
    if (!row) return;
    const found = stageProjects.find(p => p.id === row.dataset.slug);
    if (found) setActiveProject(found);
  });

  // Filmstrip smooth horizontal drag with inertia momentum + wheel scroll + WebGL velocity wave
  if (filmstripTrack) {
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let dragged = false;
    let lastScrollLeft = 0;
    let dragVel = 0;
    let lastDragX = 0;
    let momentumRaf = 0;

    const runMomentum = () => {
      momentumRaf = 0;
      if (isDown || Math.abs(dragVel) < 0.4) {
        dragVel = 0;
        return;
      }
      filmstripTrack.scrollLeft += dragVel;
      dragVel *= 0.92;
      momentumRaf = window.requestAnimationFrame(runMomentum);
    };

    filmstripTrack.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      window.cancelAnimationFrame(momentumRaf);
      isDown = true;
      dragged = false;
      dragVel = 0;
      startX = e.pageX - filmstripTrack.offsetLeft;
      lastDragX = e.pageX;
      scrollLeft = filmstripTrack.scrollLeft;
      filmstripTrack.classList.add('is-dragging');
    });

    const endDrag = () => {
      if (!isDown) return;
      isDown = false;
      filmstripTrack.classList.remove('is-dragging');
      if (Math.abs(dragVel) > 1.2) {
        momentumRaf = window.requestAnimationFrame(runMomentum);
      }
    };
    window.addEventListener('pointerup', endDrag);
    filmstripTrack.addEventListener('pointerleave', endDrag);

    filmstripTrack.addEventListener('pointermove', e => {
      if (!isDown) return;
      const x = e.pageX - filmstripTrack.offsetLeft;
      const walk = (x - startX) * 1.25;
      dragVel = (lastDragX - e.pageX) * 0.85;
      lastDragX = e.pageX;
      if (Math.abs(walk) > 6) dragged = true;
      filmstripTrack.scrollLeft = scrollLeft - walk;
    });

    filmstripTrack.addEventListener('click', e => {
      if (dragged) {
        e.preventDefault();
        dragged = false;
      }
    }, true);

    filmstripTrack.addEventListener('wheel', e => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        filmstripTrack.scrollLeft += e.deltaY * 1.1;
      }
    }, { passive: false });

    filmstripTrack.addEventListener('scroll', () => {
      const delta = filmstripTrack.scrollLeft - lastScrollLeft;
      lastScrollLeft = filmstripTrack.scrollLeft;
      if (Math.abs(delta) > 1.5) {
        window.dispatchEvent(new CustomEvent('fx:velocity', { detail: { vel: delta / 40 } }));
      }

      const center = filmstripTrack.scrollLeft + filmstripTrack.clientWidth * 0.5;
      let closestCard = null;
      let minDist = Infinity;
      filmstripTrack.querySelectorAll('.strip-card').forEach(card => {
        const cardCenter = card.offsetLeft + card.offsetWidth * 0.5;
        const d = Math.abs(center - cardCenter);
        if (d < minDist) {
          minDist = d;
          closestCard = card;
        }
      });
      if (closestCard && closestCard.dataset.slug !== lastActiveId) {
        lastActiveId = closestCard.dataset.slug;
        const found = stageProjects.find(p => p.id === closestCard.dataset.slug);
        if (found) setActiveProject(found);
      }
    }, { passive: true });
  }

  // Load live projects and case study details
  if (filmstripTrack || indexTable || sheetFeed || projectStageOverlay) {
    Promise.all([
      fetch('/api/projects').then(res => (res.ok ? res.json() : [])),
      fetch('/api/case-studies').then(res => (res.ok ? res.json() : []))
    ])
      .then(([projectsData, caseData]) => {
        if (Array.isArray(caseData)) {
          caseStudiesBySlug = new Map(caseData.map(item => [item.slug, item]));
        }
        if (Array.isArray(projectsData) && projectsData.length) renderProjects(projectsData);
      })
      .catch(() => {});
  }

  // 9. Contact Form inside Expanded Sheet (with explicit actionable validation)
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const formStatus = document.getElementById('formStatus');
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  contactForm?.addEventListener('submit', async e => {
    e.preventDefault();
    if (!submitBtn || !formStatus) return;

    const nameEl = document.getElementById('contactName');
    const emailEl = document.getElementById('contactEmail');
    const msgEl = document.getElementById('contactMessage');

    const name = nameEl?.value.trim() || '';
    const email = emailEl?.value.trim() || '';
    const type = inquirySelect?.value || 'General inquiry';
    const message = msgEl?.value.trim() || '';

    if (name.length < 2) {
      formStatus.textContent = 'Your name is missing or too short. Enter at least 2 characters so Faith knows who is reaching out.';
      nameEl?.focus();
      return;
    }
    if (!EMAIL_RE.test(email)) {
      formStatus.textContent = 'That email address looks incomplete. Enter a valid address such as name@company.com.';
      emailEl?.focus();
      return;
    }
    if (message.length < 10) {
      formStatus.textContent = 'Your message is too short. Add at least 10 characters describing your role, brief, or timeline.';
      msgEl?.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    formStatus.textContent = '';

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message: `[${type}] ${message}` })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Could not send message right now. Verify all fields and try again.');
      }
      formStatus.textContent = result.message || 'Sent — Faith will reply within 24 hours.';
      contactForm.reset();
    } catch (err) {
      formStatus.textContent = err.message || 'Could not reach the mail service. Refresh or email faithinator.faithanic@gmail.com directly.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send inquiry →';
    }
  });

  // 10. AI Assistant Drawer
  const assistantToggleBtn = document.getElementById('assistantToggleBtn');
  const assistantPanel = document.getElementById('assistantPanel');
  const assistantClose = document.getElementById('assistantClose');
  const chatForm = document.getElementById('chatForm');
  const aiInput = document.getElementById('aiInput');
  const chatBox = document.getElementById('chatBox');

  function toggleAssistant(forceState) {
    if (!assistantPanel) return;
    const isOpen = assistantPanel.classList.contains('is-open');
    const next = typeof forceState === 'boolean' ? forceState : !isOpen;
    assistantPanel.classList.toggle('is-open', next);
    assistantPanel.setAttribute('aria-hidden', String(!next));
    assistantToggleBtn?.setAttribute('aria-expanded', String(next));
    if (next) aiInput?.focus();
  }

  assistantToggleBtn?.addEventListener('click', () => toggleAssistant());
  assistantClose?.addEventListener('click', () => toggleAssistant(false));

  function appendMessage(role, text) {
    if (!chatBox) return null;
    const el = document.createElement('div');
    el.className = `chat-msg ${role}`;
    el.textContent = text;
    chatBox.appendChild(el);
    chatBox.scrollTop = chatBox.scrollHeight;
    return el;
  }

  async function sendChatMessage(message) {
    if (!message || message.length < 2) {
      appendMessage('ai', 'Please type at least 2 characters asking about Faith’s work, stack, or 4-week timeline.');
      aiInput?.focus();
      return;
    }
    appendMessage('user', message);
    const pending = appendMessage('ai', 'Thinking…');
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });
      const result = await response.json();
      if (pending) {
        pending.textContent = response.ok
          ? (result.reply || 'No response was returned. Try rephrasing your question.')
          : (result.error || 'Assistant unavailable right now. Please try again in a moment.');
      }
    } catch {
      if (pending) pending.textContent = 'Connection error reaching the assistant. Check your network and try again, or email faithinator.faithanic@gmail.com.';
    }
  }

  chatForm?.addEventListener('submit', e => {
    e.preventDefault();
    const message = aiInput?.value.trim() || '';
    if (message.length < 2) {
      appendMessage('ai', 'Enter at least 2 characters before sending, e.g. "What projects has Faith built?".');
      aiInput?.focus();
      return;
    }
    if (aiInput) aiInput.value = '';
    sendChatMessage(message);
  });

  document.querySelectorAll('.assistant-suggestions button').forEach(btn => {
    btn.addEventListener('click', () => {
      toggleAssistant(true);
      sendChatMessage(btn.textContent.trim());
    });
  });

  // 11. Global Keyboard Shortcuts
  document.addEventListener('keydown', e => {
    const tag = e.target?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable;

    if (e.key === 'Escape') {
      if (assistantPanel?.classList.contains('is-open')) {
        toggleAssistant(false);
        return;
      }
      if (projectStageOverlay?.classList.contains('is-open')) {
        setProjectOverlayOpen(false);
        return;
      }
      if (expandedSheet?.classList.contains('is-open')) {
        setSheetOpen(false);
        return;
      }
      toggleEffects();
      return;
    }

    if (projectStageOverlay?.classList.contains('is-open') && !isTyping) {
      if (e.key === 'ArrowLeft') {
        stagePrevBtn?.click();
        return;
      }
      if (e.key === 'ArrowRight') {
        stageNextBtn?.click();
        return;
      }
    }

    if (!isTyping && (e.key === 't' || e.key === 'T') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const toggle = document.querySelector('[data-squash-toggle]');
      if (toggle) toggle.click();
    }
  });
})();

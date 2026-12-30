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

  const CASE_IMAGES = {
    gitweaver: '/src/assets/images/case_gitweaver_studio_1798600291377.jpg',
    'wa-store': '/src/assets/images/case_wastore_commerce_1798600292113.jpg',
    'insight-ink': '/src/assets/images/case_insight_ink_1798600292373.jpg',
    asopay: '/src/assets/images/case_asopay_fintech_1798600293479.jpg'
  };

  const PROJECT_YEARS = {
    gitweaver: '2025',
    asopay: '2025',
    'wa-store': '2024',
    'insight-ink': '2024',
    '3dfaithportfolio': '2025',
    whizwizard: '2024',
    finbuddy: '2024',
    't-konekt': '2024',
    'chatgpt-clone': '2024',
    'terminal-portfolio': '2024',
    'faithinator-dribbble-com': '2023',
    'faithinator-credpal-clone-responsiveness-website': '2023'
  };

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

  // 2. Audience Lens Synchronization (Top Bar + Expanded Sheet)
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

  // 3. 4-Week Build Timeline Switcher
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

  // 4. Expanded Sheet Open / Close & Navigation
  function setSheetOpen(open, originX, originY, scrollTargetId) {
    if (!expandedSheet) return;
    expandedSheet.classList.toggle('is-open', open);
    expandedSheet.setAttribute('aria-hidden', String(!open));
    if (expandBtn) {
      expandBtn.setAttribute('aria-expanded', String(open));
      expandBtn.textContent = open ? 'Minimize' : 'Expand';
    }
    window.dispatchEvent(new CustomEvent('fx:morph', { detail: { originX, originY } }));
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

  // 5. Filmstrip <-> Index List Mode Switcher (Click-and-Hold Ring + Instant Tap Fallback)
  let listMode = false;
  const RING_CIRCUMFERENCE = 163.36;
  let holdTimer = 0;
  let holdStartTs = 0;
  let holdTriggered = false;
  const HOLD_DURATION = 420;

  function setListMode(next, originX, originY) {
    listMode = Boolean(next);
    if (stageShell) stageShell.classList.toggle('is-list-mode', listMode);
    if (holdModeBtn) holdModeBtn.setAttribute('aria-pressed', String(listMode));
    if (holdModeLabel) holdModeLabel.textContent = listMode ? 'Click and hold · Strip' : 'Click and hold · Index';
    window.dispatchEvent(new CustomEvent('fx:morph', { detail: { originX, originY } }));
  }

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
      setListMode(!listMode, originX, originY);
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

    // Accessible quick click / keyboard activation also toggles smoothly
    holdModeBtn.addEventListener('click', e => {
      if (holdTriggered) {
        holdTriggered = false;
        return;
      }
      const rect = holdModeBtn.getBoundingClientRect();
      const ox = e.clientX || rect.left + rect.width / 2;
      const oy = e.clientY || rect.top + rect.height / 2;
      setListMode(!listMode, ox, oy);
    });
  }

  // 6. Effects Toggle (ESC key or button)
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

  // 7. Projects Loader + Filmstrip + Index List + Sheet Visual Feed
  let stageProjects = [];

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

  function setActiveProject(project) {
    if (!project) return;
    if (activeTitle) activeTitle.textContent = project.title;
    if (activeCategory) activeCategory.textContent = project.badge || (project.categories || []).slice(0, 2).join(' · ');
    if (activeYear) activeYear.textContent = PROJECT_YEARS[project.id] || '2024';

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
    if (ambientBackdropImg && imgSrc) {
      ambientBackdropImg.src = imgSrc;
    }

    document.querySelectorAll('.strip-card').forEach(card => {
      card.classList.toggle('is-active', card.dataset.slug === project.id);
    });
    document.querySelectorAll('.index-row').forEach(row => {
      row.classList.toggle('is-current', row.dataset.slug === project.id);
    });
  }

  function renderProjects(allProjects) {
    // Prioritize the 4 flagship case studies first, followed by top live/interactive builds
    const curatedIds = [
      'gitweaver',
      'asopay',
      'wa-store',
      'insight-ink',
      '3dfaithportfolio',
      'whizwizard',
      't-konekt',
      'finbuddy',
      'terminal-portfolio',
      'chatgpt-clone'
    ];
    const byId = new Map(allProjects.map(p => [p.id, p]));
    stageProjects = curatedIds.map(id => byId.get(id)).filter(Boolean);
    if (!stageProjects.length) stageProjects = allProjects.slice(0, 8);

    // 7a. Render Horizontal Filmstrip
    if (filmstripTrack) {
      filmstripTrack.innerHTML = stageProjects.map((project, idx) => {
        const href = formatProjectHref(project);
        const external = isExternalHref(href);
        const imgSrc = CASE_IMAGES[project.caseStudySlug || project.id];
        const stackText = (project.categories || []).slice(0, 3).join(' · ');
        const mediaHtml = imgSrc
          ? `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(project.title)} preview" loading="${idx < 4 ? 'eager' : 'lazy'}" referrerpolicy="no-referrer">`
          : `<div class="strip-art">
               <span class="strip-art-num">0${idx + 1} · ${escapeHtml(PROJECT_YEARS[project.id] || '2024')}</span>
               <span class="strip-art-title">${escapeHtml(project.title)}</span>
               <span class="strip-art-stack">${escapeHtml(stackText)}</span>
             </div>`;
        return `
          <article class="strip-card ${idx === 0 ? 'is-active' : ''}" data-slug="${escapeHtml(project.id)}">
            <a class="strip-thumb" href="${escapeHtml(href)}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''}>
              ${mediaHtml}
            </a>
          </article>
        `;
      }).join('');
    }

    // 7b. Render Index List Table
    if (indexTable) {
      indexTable.innerHTML = stageProjects.map((project, idx) => {
        const href = formatProjectHref(project);
        const external = isExternalHref(href);
        const cat = project.badge || (project.categories || []).slice(0, 2).join(' · ');
        const year = PROJECT_YEARS[project.id] || '2024';
        return `
          <a class="index-row ${idx === 0 ? 'is-current' : ''}" role="listitem" data-slug="${escapeHtml(project.id)}" href="${escapeHtml(href)}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''}>
            <span class="index-row-title">${escapeHtml(project.title)}</span>
            <span class="index-row-cat">${escapeHtml(cat)}</span>
            <span class="index-row-year">${escapeHtml(year)}</span>
          </a>
        `;
      }).join('');
    }

    // 7c. Render Expanded Sheet Col 3 Visual Feed
    if (sheetFeed) {
      const feedItems = stageProjects.slice(0, 6);
      if (sheetWorkCount) sheetWorkCount.textContent = `${feedItems.length} Featured`;
      sheetFeed.innerHTML = feedItems.map((project, idx) => {
        const href = formatProjectHref(project);
        const external = isExternalHref(href);
        const imgSrc = CASE_IMAGES[project.caseStudySlug || project.id];
        const cat = (project.categories || []).slice(0, 2).join(' · ');
        const visual = imgSrc
          ? `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(project.title)}" loading="lazy" referrerpolicy="no-referrer">`
          : `<div class="strip-art">
               <span class="strip-art-num">0${idx + 1}</span>
               <span class="strip-art-title">${escapeHtml(project.title)}</span>
               <span class="strip-art-stack">${escapeHtml(project.badge || cat)}</span>
             </div>`;
        return `
          <a class="sheet-feed-card" href="${escapeHtml(href)}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''}>
            <div class="sheet-feed-img">${visual}</div>
            <div class="sheet-feed-meta">
              <strong>${escapeHtml(project.title)}</strong>
              <span>${escapeHtml(cat)} · ${escapeHtml(PROJECT_YEARS[project.id] || '2024')}</span>
            </div>
          </a>
        `;
      }).join('');
    }

    setActiveProject(stageProjects[0]);
  }

  // Hover sync on Filmstrip & Index List
  filmstripTrack?.addEventListener('pointerover', e => {
    const card = e.target.closest('.strip-card');
    if (!card) return;
    const found = stageProjects.find(p => p.id === card.dataset.slug);
    if (found) setActiveProject(found);
  });

  indexTable?.addEventListener('pointerover', e => {
    const row = e.target.closest('.index-row');
    if (!row) return;
    const found = stageProjects.find(p => p.id === row.dataset.slug);
    if (found) setActiveProject(found);
  });

  indexTable?.addEventListener('focusin', e => {
    const row = e.target.closest('.index-row');
    if (!row) return;
    const found = stageProjects.find(p => p.id === row.dataset.slug);
    if (found) setActiveProject(found);
  });

  // Filmstrip horizontal drag, wheel scroll, and center-card tracking
  if (filmstripTrack) {
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let dragged = false;
    let lastScrollLeft = 0;

    filmstripTrack.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDown = true;
      dragged = false;
      startX = e.pageX - filmstripTrack.offsetLeft;
      scrollLeft = filmstripTrack.scrollLeft;
      filmstripTrack.classList.add('is-dragging');
    });

    const endDrag = () => {
      if (!isDown) return;
      isDown = false;
      filmstripTrack.classList.remove('is-dragging');
    };
    window.addEventListener('pointerup', endDrag);
    filmstripTrack.addEventListener('pointerleave', endDrag);

    filmstripTrack.addEventListener('pointermove', e => {
      if (!isDown) return;
      const x = e.pageX - filmstripTrack.offsetLeft;
      const walk = (x - startX) * 1.25;
      if (Math.abs(walk) > 6) dragged = true;
      filmstripTrack.scrollLeft = scrollLeft - walk;
    });

    // Prevent click navigation immediately after dragging the strip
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
      if (Math.abs(delta) > 2) {
        window.dispatchEvent(new CustomEvent('fx:velocity', { detail: { vel: delta / 45 } }));
      }
      // Highlight card closest to center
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
      if (closestCard) {
        const found = stageProjects.find(p => p.id === closestCard.dataset.slug);
        if (found) setActiveProject(found);
      }
    }, { passive: true });
  }

  // Load live projects from /api/projects
  if (filmstripTrack || indexTable || sheetFeed) {
    fetch('/api/projects')
      .then(res => (res.ok ? res.json() : []))
      .then(data => {
        if (Array.isArray(data) && data.length) renderProjects(data);
      })
      .catch(() => {});
  }

  // 8. Contact Form inside Expanded Sheet
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const formStatus = document.getElementById('formStatus');

  contactForm?.addEventListener('submit', async e => {
    e.preventDefault();
    if (!submitBtn || !formStatus) return;

    const name = document.getElementById('contactName')?.value.trim() || '';
    const email = document.getElementById('contactEmail')?.value.trim() || '';
    const type = inquirySelect?.value || 'General inquiry';
    const message = document.getElementById('contactMessage')?.value.trim() || '';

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
      if (!response.ok) throw new Error(result.error || 'Could not send message.');
      formStatus.textContent = result.message || 'Sent — Faith will reply within 24 hours.';
      contactForm.reset();
    } catch (err) {
      formStatus.textContent = err.message || 'Could not send message. Try email directly.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send inquiry →';
    }
  });

  // 9. AI Assistant Drawer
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
    if (!message) return;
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
          ? (result.reply || 'No response available.')
          : (result.error || 'Assistant unavailable right now.');
      }
    } catch {
      if (pending) pending.textContent = 'Connection error. Try emailing faithinator.faithanic@gmail.com.';
    }
  }

  chatForm?.addEventListener('submit', e => {
    e.preventDefault();
    const message = aiInput?.value.trim() || '';
    if (!message) return;
    if (aiInput) aiInput.value = '';
    sendChatMessage(message);
  });

  document.querySelectorAll('.assistant-suggestions button').forEach(btn => {
    btn.addEventListener('click', () => {
      toggleAssistant(true);
      sendChatMessage(btn.textContent.trim());
    });
  });

  // 10. Global Keyboard Shortcuts ('T' for Squash Theme, 'Escape' to close overlays or toggle FX)
  document.addEventListener('keydown', e => {
    const tag = e.target?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable;

    if (e.key === 'Escape') {
      if (assistantPanel?.classList.contains('is-open')) {
        toggleAssistant(false);
        return;
      }
      if (expandedSheet?.classList.contains('is-open')) {
        setSheetOpen(false);
        return;
      }
      toggleEffects();
      return;
    }

    if (!isTyping && (e.key === 't' || e.key === 'T') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const toggle = document.querySelector('[data-squash-toggle]');
      if (toggle) toggle.click();
    }
  });
})();

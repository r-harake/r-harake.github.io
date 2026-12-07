function selectGroup(selector, key, value) {
  document.querySelectorAll(selector).forEach(button => button.setAttribute('aria-pressed', String(button.dataset[key] === value)));
}
function wireGroup(key, update) {
  const selector = '[data-' + key + ']';
  for (const button of document.querySelectorAll(selector)) {
    button.addEventListener('click', () => {
      const value = button.dataset[key];
      selectGroup(selector, key, value);
      update(value);
    });
  }
}
wireGroup('angle', angle => {
  for (const note of document.querySelectorAll('[data-view-note]')) note.hidden = note.dataset.viewNote !== angle;
  for (const img of document.querySelectorAll('[data-angle-image]')) img.hidden = img.dataset.angleImage !== angle;
});

const aircraftPhotos = document.querySelectorAll('[data-airframe-photo]');
function showAirframe(index) {
  for (const figure of aircraftPhotos) figure.hidden = figure.dataset.airframePhoto !== index;
}
document.querySelector('[data-aircraft-picker]').hidden = false;
showAirframe('0');
wireGroup('airframe', showAirframe);

(() => {
  const mast = document.querySelector('.mast');
  const nav = document.getElementById('main-navigation');
  const toggle = mast?.querySelector('.nav-toggle');
  if (!nav || !toggle) return;

  const compact = matchMedia('(max-width:54rem)');
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const byTarget = new Map(links.map(link => [link.hash.slice(1), link]));
  const sections = [...document.querySelectorAll('main > section[id]')]
    .filter(section => byTarget.has(section.id));
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  const close = () => toggle.setAttribute('aria-expanded', 'false');

  toggle.hidden = false;
  document.documentElement.classList.add('has-portfolio-nav');
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(!isOpen())));
  nav.addEventListener('click', event => {
    if (event.target.closest('a') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) close();
  });
  document.addEventListener('pointerdown', event => {
    if (isOpen() && !mast.contains(event.target)) close();
  });
  mast.addEventListener('focusout', event => {
    if (isOpen() && !mast.contains(event.relatedTarget)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      close();
      toggle.focus();
    }
  });
  compact.addEventListener('change', () => {
    const focused = document.activeElement;
    close();
    if (compact.matches && nav.contains(focused)) toggle.focus();
    if (!compact.matches && focused === toggle) links[0]?.focus();
  });

  let pending = 0;
  let active;
  function markSection() {
    pending = 0;
    const boundary = mast.getBoundingClientRect().bottom + Math.min(96, innerHeight * .12);
    let current = sections.findLast(section => section.getBoundingClientRect().top <= boundary);
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
    if (current === active) return;
    if (active) byTarget.get(active.id).removeAttribute('aria-current');
    if (current) byTarget.get(current.id).setAttribute('aria-current','location');
    active = current;
  }
  function schedule() {
    if (!pending) pending = requestAnimationFrame(markSection);
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', () => { close(); schedule(); });
  window.addEventListener('pageshow', () => { close(); schedule(); });
  new ResizeObserver(schedule).observe(document.querySelector('main'));
  schedule();
})();

(() => {
  const search = document.getElementById('paper-search');
  const total = document.getElementById('paper-total');
  const years = [...document.querySelectorAll('.publication-year')];
  if (!search || !total || years.length === 0) return;
  search.parentElement.hidden = false;

  function filterPapers() {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const year of years) {
      const label = year.querySelector('.year').textContent;
      let yearMatches = 0;
      for (const paper of year.querySelectorAll('.paper-row')) {
        const fields = [...paper.querySelectorAll('h4, p, .kind')].map(node => node.textContent);
        const text = [label, ...fields].join(' ').toLowerCase();
        paper.hidden = !terms.every(term => text.includes(term));
        if (!paper.hidden) yearMatches++;
      }
      year.hidden = yearMatches === 0;
      matches += yearMatches;
    }
    total.textContent = matches + (matches === 1 ? ' publication' : ' publications');
  }

  search.addEventListener('input', filterPapers);
  if (search.value) filterPapers();
})();

(() => {
  const viewer = document.querySelector('.vorticity-viewer');
  if (!viewer) return;
  const stage = viewer.querySelector('.wing-stage');
  const media = viewer.querySelector('.wing-media');
  const film = viewer.querySelector('video');
  const choices = [...viewer.querySelectorAll('[data-vorticity-view]')];
  const expand = viewer.querySelector('.wing-expand');
  const dialog = viewer.querySelector('.wing-dialog');
  const canvas = viewer.querySelector('.wing-section-frame');
  const ctx = canvas.getContext('2d');
  const narrow = matchMedia('(max-width: 700px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = true;
  let frameId = null;
  let pending = null;

  // Both views are encoded in one synchronized source. On a narrow screen,
  // show its 3D region in the native player and draw its right-hand region below.
  const sectionStart = 496;
  function paintSection() {
    if (!narrow.matches || !ctx || film.readyState < 2 || film.videoWidth <= sectionStart) return;
    ctx.drawImage(film, sectionStart, 0, film.videoWidth - sectionStart, film.videoHeight,
                  0, 0, canvas.width, canvas.height);
    canvas.hidden = false;
    media.classList.add('is-stacked');
  }

  function cancelFrame() {
    if (frameId === null) return;
    if (film.cancelVideoFrameCallback) film.cancelVideoFrameCallback(frameId);
    else cancelAnimationFrame(frameId);
    frameId = null;
  }
  function queueFrame() {
    if (frameId !== null || !ctx || !narrow.matches || film.paused || !inView || document.hidden) return;
    const draw = () => {
      frameId = null;
      paintSection();
      queueFrame();
    };
    frameId = film.requestVideoFrameCallback
      ? film.requestVideoFrameCallback(draw)
      : requestAnimationFrame(draw);
  }
  function refreshLayout() {
    cancelFrame();
    if (!narrow.matches) {
      media.classList.remove('is-stacked');
      canvas.hidden = true;
    } else {
      paintSection();
      queueFrame();
    }
  }
  narrow.addEventListener('change', refreshLayout);
  document.addEventListener('visibilitychange', refreshLayout);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) refreshLayout();
      else cancelFrame();
    }).observe(stage);
  }
  for (const event of ['loadeddata', 'seeked', 'playing']) film.addEventListener(event, refreshLayout);
  film.addEventListener('pause', () => { cancelFrame(); paintSection(); });
  film.addEventListener('error', () => {
    cancelFrame();
    canvas.hidden = true;
    media.classList.remove('is-stacked');
    viewer.removeAttribute('aria-busy');
  });

  if (reduced.matches) { film.autoplay = false; film.pause(); }
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      film.autoplay = false;
      film.pause();
      if (pending) pending.playing = false;
    }
  });

  for (const choice of choices) {
    choice.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (choice.getAttribute('aria-current') === 'true' && !film.error) return;
      // Rapid switches while metadata is loading must keep the original phase.
      pending = {
        url: choice.href,
        time: pending?.time ?? film.currentTime,
        playing: pending?.playing ?? (!film.paused || (film.autoplay && film.readyState < 2))
      };
      viewer.setAttribute('aria-busy', 'true');
      for (const other of choices) other.removeAttribute('aria-current');
      choice.setAttribute('aria-current', 'true');
      film.autoplay = false;
      film.pause();
      film.removeAttribute('poster');
      film.setAttribute('aria-label', 'Flapping wing beside vorticity at ' + choice.textContent.trim());
      film.src = choice.href;
      film.load();
    });
  }
  film.addEventListener('loadedmetadata', () => {
    if (!pending || film.currentSrc !== pending.url) return;
    if (Number.isFinite(film.duration)) film.currentTime = Math.min(pending.time, film.duration);
    if (pending.playing) film.play().catch(() => {});
  });
  function finishSwitch() {
    if (!pending || film.currentSrc !== pending.url || film.seeking || film.readyState < 2) return;
    pending = null;
    viewer.removeAttribute('aria-busy');
  }
  film.addEventListener('loadeddata', finishSwitch);
  film.addEventListener('seeked', finishSwitch);

  if (typeof dialog.showModal === 'function') {
    expand.hidden = false;
    // Moving the already-loaded player preserves the source and the selected span.
    // moveBefore also preserves playing state; explicitly restore it on older engines.
    function moveStage(parent, before = null) {
      const wasPlaying = !film.paused;
      if (parent.moveBefore) parent.moveBefore(stage, before);
      else parent.insertBefore(stage, before);
      if (wasPlaying && film.paused) film.play().catch(() => {});
    }
    function labelButton(open) {
      const label = open ? 'Close flapping-wing viewer' : 'Expand flapping-wing viewer';
      expand.setAttribute('aria-label', label);
      expand.title = label;
      expand.setAttribute('aria-expanded', String(open));
    }
    expand.addEventListener('click', () => {
      if (dialog.open) { dialog.close(); return; }
      viewer.style.minHeight = viewer.offsetHeight + 'px';
      dialog.showModal();
      moveStage(dialog);
      labelButton(true);
      expand.focus({preventScroll: true});
      refreshLayout();
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      moveStage(viewer, dialog);
      viewer.style.minHeight = '';
      labelButton(false);
      expand.focus({preventScroll: true});
      refreshLayout();
    });
  }
  refreshLayout();
})();

(() => {
  const viewer = document.querySelector('#enclosure-case');
  if (!viewer) return;
  const panel = viewer.querySelector('.heat-console');
  const fields = [...panel.querySelectorAll('[data-plot]')];
  const modes = [...panel.querySelectorAll('[data-field]')];
  const thumbs = [...panel.querySelectorAll('[data-heat-case]')];
  const raInput = panel.querySelector('#heat-ra');
  const eccInput = panel.querySelector('#heat-ecc');
  const raOutput = panel.querySelector('output[for="heat-ra"]');
  const eccOutput = panel.querySelector('output[for="heat-ecc"]');
  const caseTemplates = viewer.querySelector('#heat-cases').content;
  const sources = new Map([...caseTemplates.querySelectorAll('[data-case]')].map(img =>
    [img.dataset.case, img.getAttribute('src')]
  ));
  const rayleigh = ['200,000', '400,000', '600,000', '800,000'];
  let mode = 'isotherm';

  // On a new selection, replace a pending image as well as its source. A slow
  // response for an earlier case must never appear under the current values.
  function setImage(img, kind, ra, position, alt) {
    const key = [kind, ra, position].join('-');
    const src = sources.get(key);
    if (img.getAttribute('src') === src) {
      img.alt = alt;
      return;
    }
    const next = img.cloneNode(false);
    next.alt = alt;
    next.setAttribute('src', src);
    img.replaceWith(next);
  }

  function render() {
    const ra = Number(raInput.value);
    const position = Math.round(Number(eccInput.value) * 10);
    const eccentricity = (position / 10).toFixed(1);
    raOutput.value = rayleigh[ra];
    eccOutput.value = eccentricity;
    raInput.setAttribute('aria-valuetext', rayleigh[ra]);
    eccInput.setAttribute('aria-valuetext', eccentricity);
    panel.querySelector('.heat-figures').classList.toggle('is-comparing', mode === 'compare');
    for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.field === mode));
    for (const figure of fields) {
      const kind = figure.dataset.plot;
      figure.hidden = mode !== 'compare' && mode !== kind;
      if (!figure.hidden) {
        const subject = kind === 'isotherm' ? 'Temperature contours' : 'Flow streamlines';
        setImage(figure.querySelector('img'), kind, ra, position,
          subject + ' at Rayleigh number ' + rayleigh[ra] + ' and eccentricity ' + eccentricity + '.');
      }
    }
    const thumbnailField = mode === 'streamline' ? 'streamline' : 'isotherm';
    for (const button of thumbs) {
      const index = Number(button.dataset.heatCase);
      setImage(button.querySelector('img'), thumbnailField, ra, index, '');
      button.setAttribute('aria-pressed', String(index === position));
    }
  }

  // Store the selection on this history entry. Following the paper link
  // opens its pictured case; Back can still restore a case explored earlier.
  function remember() {
    try {
      history.replaceState({...history.state, heatCase: {
        ra: raInput.value, eccentricity: eccInput.value, mode
      }}, '');
    } catch {
      // The downloadable, file-based preview can run without History API access.
    }
  }
  function restore() {
    const saved = history.state?.heatCase;
    if (!saved || !modes.some(b => b.dataset.field === saved.mode)) return false;
    raInput.value = saved.ra;
    eccInput.value = saved.eccentricity;
    mode = saved.mode;
    return true;
  }
  function changed() { render(); remember(); }
  for (const button of modes) button.addEventListener('click', () => {
    mode = button.dataset.field;
    changed();
  });
  for (const button of thumbs) button.addEventListener('click', () => {
    eccInput.value = Number(button.dataset.heatCase) / 10;
    changed();
  });
  raInput.addEventListener('input', changed);
  eccInput.addEventListener('input', changed);

  const dialog = viewer.querySelector('#heat-dialog');
  const expand = panel.querySelector('.heat-expand');
  const icon = expand.querySelector('path');
  const expandPath = icon.getAttribute('d');
  const placeholder = document.createElement('div');
  if (typeof dialog.showModal === 'function') {
    expand.hidden = false;
    expand.addEventListener('click', () => {
      if (dialog.open) { dialog.close(); return; }
      placeholder.style.height = panel.getBoundingClientRect().height + 'px';
      panel.before(placeholder);
      dialog.append(panel);
      expand.title = 'Close enclosure viewer';
      expand.setAttribute('aria-label', expand.title);
      expand.removeAttribute('aria-haspopup');
      icon.setAttribute('d', 'M5 5l14 14M19 5L5 19');
      dialog.showModal();
      expand.focus({preventScroll:true});
    });
    dialog.addEventListener('close', () => {
      placeholder.replaceWith(panel);
      expand.title = 'Expand enclosure viewer';
      expand.setAttribute('aria-label', expand.title);
      expand.setAttribute('aria-haspopup', 'dialog');
      icon.setAttribute('d', expandPath);
      expand.focus({preventScroll:true});
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right ||
          event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
  }

  const hash = '#enclosure-case';
  function visitCase(fromLink) {
    if (location.hash !== hash) return;
    if (fromLink || !restore()) {
      raInput.value = '2';
      eccInput.value = '0.3';
      mode = 'isotherm';
    }
    viewer.open = true;
    changed();
    viewer.querySelector('summary').focus({preventScroll:true});
    viewer.scrollIntoView({block:'start', behavior:'instant'});
  }
  let fromLink = false;
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || !event.target.closest('a[href="#enclosure-case"]')) return;
    if (location.hash === hash) visitCase(true);
    else fromLink = true;
  });
  window.addEventListener('hashchange', () => {
    if (location.hash === hash) visitCase(fromLink);
    else if (restore()) render();
    fromLink = false;
  });

  panel.querySelector('.heat-toolbar').hidden = false;
  panel.querySelector('.heat-adjust').hidden = false;
  panel.querySelector('.heat-casestrip').hidden = false;
  if (location.hash === hash) visitCase(false);
  else { restore(); render(); }
})();

(() => {
  const mount = document.querySelector('.piero-mount');
  const dialog = document.querySelector('#piero-compare-dialog');
  if (!mount || !dialog || typeof dialog.showModal !== 'function') return;
  const panel = mount.querySelector('.piero-panel');
  const toggle = panel.querySelector('.piero-expand');
  toggle.hidden = false;

  function setExpanded(expanded) {
    const label = expanded ? 'Close aircraft comparison' : 'Expand aircraft comparison';
    toggle.title = label;
    toggle.setAttribute('aria-label', label);
    toggle.setAttribute('aria-expanded', String(expanded));
  }

  toggle.addEventListener('click', () => {
    if (dialog.open) {
      dialog.close();
      return;
    }
    // Hold the inline position while the same controls and content are in the dialog.
    mount.style.minHeight = mount.offsetHeight + 'px';
    dialog.append(panel);
    setExpanded(true);
    dialog.showModal();
    toggle.focus({preventScroll:true});
  });

  dialog.addEventListener('close', () => {
    mount.append(panel);
    mount.style.minHeight = '';
    setExpanded(false);
    toggle.focus({preventScroll:true});
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
})();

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
const pieroViewNotes = {
  Profile: 'Follow the upper fuselage from the cockpit to the tail. The Jet I’s intake sits close to the fuselage, while the Jet III’s engine nacelles stand clear of the cabin sides.',
  Wing: 'From this angle you can trace each wing from its root to its upturned tip. Look above the wing roots to see how the Jet III’s two separate engine inlets frame the rear fuselage.',
  Tail: 'Both aircraft carry the horizontal tailplane at the top of the fin. Below it, the Jet I has a single central exhaust. The Jet III’s exhausts sit on either side of the rear fuselage.'
};
wireGroup('angle', angle => {
  document.querySelector('#piero-view-note').textContent = pieroViewNotes[angle];
  for (const img of document.querySelectorAll('[data-angle-image]')) img.hidden = img.dataset.angleImage !== angle;
});

const paperSearch = document.querySelector('#paper-search');
paperSearch.parentElement.hidden = false;
const papers = [...document.querySelectorAll('.paper-list li')];
paperSearch.addEventListener('input', () => {
  const terms = paperSearch.value.trim().toLowerCase().split(/\s+/);
  const matches = papers.filter(paper => {
    const body = paper.textContent.toLowerCase();
    paper.hidden = !terms.every(term => body.includes(term));
    return !paper.hidden;
  });
  document.querySelector('#paper-total').textContent = matches.length === 1 ? '1 publication' : matches.length + ' publications';
});

function mountVorticityViewer() {
  const viewer = document.querySelector('.vorticity-viewer');
  const film = viewer.querySelector('.vorticity-film');
  const links = Array.from(viewer.querySelectorAll('[data-vorticity-view]'));
  let pending = null;
  let readyListener;

  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.getAttribute('aria-current') === 'true') return;
      // All three crops have the same time base. Retain the instant and play state even on rapid switches.
      const state = pending || {time: film.currentTime, playing: !film.paused && !film.ended};
      pending = state;
      if (readyListener) film.removeEventListener('loadedmetadata', readyListener);
      film.pause();
      for (const option of links) option.removeAttribute('aria-current');
      link.setAttribute('aria-current', 'true');
      const wholeWing = link === links[0];
      film.classList.toggle('section-view', !wholeWing);
      film.setAttribute('aria-label', wholeWing ? '3D view of the flapping-wing simulation' : 'Spanwise vorticity at ' + link.textContent);
      film.removeAttribute('poster');
      readyListener = () => {
        film.currentTime = Math.min(state.time, film.duration);
        pending = null;
        if (state.playing && viewer.open) film.play().catch(() => {});
      };
      film.addEventListener('loadedmetadata', readyListener, {once:true});
      film.preload = 'auto';
      film.src = link.getAttribute('href');
      film.load();
    });
  }
  viewer.addEventListener('toggle', () => {
    if (!viewer.open) {
      if (pending) pending.playing = false;
      film.pause();
    }
  });
}
mountVorticityViewer();

(() => {
  const viewer = document.querySelector('.heat-viewer');
  if (!viewer) return;

  const plate = viewer.querySelector('.heat-plate');
  const caption = viewer.querySelector('#heat-caption');
  const raInput = viewer.querySelector('#heat-ra');
  const eccInput = viewer.querySelector('#heat-ecc');
  const raOutput = viewer.querySelector('output[for="heat-ra"]');
  const eccOutput = viewer.querySelector('output[for="heat-ecc"]');
  const buttons = viewer.querySelectorAll('.heat-switch button');
  const templates = viewer.querySelector('#heat-cases').content;
  const values = {
    isotherm: [1000, 10000, 100000, 1000000],
    streamline: [200000, 400000, 600000, 800000]
  };
  const descriptions = {
    isotherm: 'Isotherms connect points at the same temperature.',
    streamline: 'Streamlines trace the direction of circulation around the cylinder.'
  };
  let field = 'isotherm';
  let generation = 0;

  function render() {
    const request = ++generation;
    const ra = values[field][Number(raInput.value)].toLocaleString('en-US');
    const eccentricity = Number(eccInput.value).toFixed(1);
    const key = [field, raInput.value, Math.round(Number(eccInput.value) * 10)].join('-');
    raOutput.value = ra;
    eccOutput.value = eccentricity;
    raInput.setAttribute('aria-valuetext', ra);
    eccInput.setAttribute('aria-valuetext', eccentricity);
    const description = descriptions[field];
    const alt = (field === 'isotherm' ? 'Temperature contours' : 'Flow streamlines')
      + ' at Rayleigh number ' + ra + ' and eccentricity ' + eccentricity + '.';
    const image = new Image();
    image.alt = alt;
    image.onload = () => {
      if (request !== generation) return;
      const previous = plate.lastElementChild;
      previous.setAttribute('aria-hidden', 'true');
      plate.replaceChildren(previous, image);
      caption.textContent = description;
      image.className = 'heat-enter';
    };
    image.onerror = () => {
      if (request === generation) caption.textContent = 'This plot could not be loaded.';
    };
    image.src = templates.querySelector('[data-case="' + key + '"]').getAttribute('src');
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (field === button.dataset.field) return;
      field = button.dataset.field;
      for (const tab of buttons) tab.setAttribute('aria-pressed', String(tab === button));
      render();
    });
  }
  raInput.addEventListener('input', render);
  eccInput.addEventListener('input', render);
  viewer.querySelector('.heat-switch').hidden = false;
  viewer.querySelector('.heat-adjust').hidden = false;
})();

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
  Profile: 'The cabin windows make the proportions easier to read in profile. On the Piero Jet I, the short row sits close behind the cockpit. On the Piero Jet III, the window line continues farther back before the fuselage narrows toward the tail.',
  Wing: 'The wings taper from a broad root to a slender, upturned tip on both the Piero Jet I and Piero Jet III. The three-quarter view shows how each wing meets the curved side of the fuselage.',
  Tail: 'The rear view brings the engine layout into focus. The Piero Jet I has one exhaust on the fuselage centerline. On the Piero Jet III, two separate nacelles leave the centerline clear below the T-tail.'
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

// Each clip combines two simultaneous crops of the same simulation frames.
function mountVorticityViewer() {
  const viewer = document.querySelector('.vorticity-viewer');
  const film = viewer.querySelector('video');
  const choices = viewer.querySelectorAll('[data-vorticity-view]');
  let pending;
  let onReady;
  for (const choice of choices) {
    choice.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (choice.getAttribute('aria-current') === 'true') return;
      pending ??= {time: film.currentTime, play: !film.paused || film.readyState === 0};
      if (onReady) film.removeEventListener('loadedmetadata', onReady);
      for (const link of choices) link.removeAttribute('aria-current');
      choice.setAttribute('aria-current', 'true');
      film.autoplay = pending.play;
      film.pause();
      film.removeAttribute('poster');
      film.setAttribute('aria-label', 'Flapping wing beside vorticity at ' + choice.textContent);
      onReady = () => {
        film.currentTime = Math.min(pending.time, film.duration);
        if (pending.play) film.play().catch(() => {});
        pending = null;
      };
      film.addEventListener('loadedmetadata', onReady, {once:true});
      film.src = choice.getAttribute('href');
      film.load();
    });
  }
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
    isotherm: [200000, 400000, 600000, 800000],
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

const aircraftPhotos = document.querySelectorAll('[data-airframe-photo]');
function showAirframe(index) {
  for (const figure of aircraftPhotos) figure.hidden = figure.dataset.airframePhoto !== index;
}
document.querySelector('[data-aircraft-picker]').hidden = false;
showAirframe('0');
wireGroup('airframe', showAirframe);

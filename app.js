// ============ HARPA EM GRAUS - MOTOR REVISADO ============

// TEORIA MUSICAL
const NOTES_SHARP = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const ENHARMONIC = {
  'Db':'C#','Eb':'D#','Gb':'F#','Ab':'G#','Bb':'A#',
  'C#':'C#','D#':'D#','F#':'F#','G#':'G#','A#':'A#',
  'Cb':'B','Fb':'E','E#':'F','B#':'C'
};

const MAJOR_INTERVALS = [0, 2, 4, 5, 7, 9, 11];
const MAJOR_ROMAN =    ['I','ii','iii','IV','V','vi','vii°'];
const MAJOR_QUALITY =  ['maj','min','min','maj','maj','min','dim'];

const MINOR_INTERVALS = [0, 2, 3, 5, 7, 8, 10];
const MINOR_ROMAN =    ['i','ii°','III','iv','v','VI','VII'];
const MINOR_QUALITY =  ['min','dim','maj','min','min','maj','maj'];

function normalizeNote(n) {
  if (!n) return null;
  n = n.charAt(0).toUpperCase() + n.slice(1);
  if (ENHARMONIC[n]) return ENHARMONIC[n];
  if (NOTES_SHARP.includes(n)) return n;
  return null;
}

function noteToSemitone(n) {
  return NOTES_SHARP.indexOf(normalizeNote(n));
}

const CHORD_REGEX = /^([A-G][b#]?)((?:m|maj|min|dim|aug|sus|add|°|\+)?(?:[0-9]+)?(?:sus[0-9]*)?(?:add[0-9]+)?(?:[b#][0-9]+)?)(\/([A-G][b#]?))?$/;

function parseChord(chordStr) {
  const m = chordStr.match(CHORD_REGEX);
  if (!m) return null;
  const root = normalizeNote(m[1]);
  if (!root) return null;
  const rest = m[2] || '';
  const bass = m[4] ? normalizeNote(m[4]) : null;

  let quality = 'maj';
  if (/^m(?!aj)/i.test(rest) && !rest.startsWith('M')) quality = 'min';
  if (/^(dim|°|o)/i.test(rest)) quality = 'dim';
  if (/^(aug|\+)/i.test(rest)) quality = 'aug';

  const has7 = /7/.test(rest);
  const hasMaj7 = /(maj7|M7|Δ)/i.test(rest);
  const hasSus = /sus/i.test(rest);

  return { root, quality, rest, bass, has7, hasMaj7, hasSus, original: chordStr };
}

function isChordToken(token) {
  return CHORD_REGEX.test(token);
}

function isChordLine(line) {
  const tokens = line.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return false;
  const chordCount = tokens.filter(isChordToken).length;
  return chordCount / tokens.length >= 0.6;
}

// TRANSPOSIÇÃO
function transposeChord(chordStr, semitones) {
  const chord = parseChord(chordStr);
  if (!chord) return chordStr;
  const newRootIdx = ((noteToSemitone(chord.root) + semitones) % 12 + 12) % 12;
  const newRoot = NOTES_SHARP[newRootIdx];
  let result = newRoot + chord.rest;
  if (chord.bass) {
    const newBassIdx = ((noteToSemitone(chord.bass) + semitones) % 12 + 12) % 12;
    result += '/' + NOTES_SHARP[newBassIdx];
  }
  return result;
}

function transposeLine(line, semitones) {
  if (!isChordLine(line)) return line;
  let result = '';
  let i = 0;
  while (i < line.length) {
    if (/\s/.test(line[i])) {
      result += line[i];
      i++;
    } else {
      let j = i;
      while (j < line.length && !/\s/.test(line[j])) j++;
      const token = line.substring(i, j);
      if (isChordToken(token)) {
        const newChord = transposeChord(token, semitones);
        result += newChord.padEnd(token.length);
      } else {
        result += token;
      }
      i = j;
    }
  }
  return result;
}

// CONVERSÃO EM GRAUS
function chordToGrade(chord, tonic, mode) {
  if (!chord) return null;
  const tonicSemi = noteToSemitone(tonic);
  const rootSemi = noteToSemitone(chord.root);
  const interval = ((rootSemi - tonicSemi) % 12 + 12) % 12;

  const intervals = mode === 'major' ? MAJOR_INTERVALS : MINOR_INTERVALS;
  const romans = mode === 'major' ? MAJOR_ROMAN : MINOR_ROMAN;
  const qualities = mode === 'major' ? MAJOR_QUALITY : MINOR_QUALITY;

  let degreeIndex = intervals.indexOf(interval);
  let roman, colorClass = 'unknown', isField = true;

  if (degreeIndex === -1) {
    const flatMap = { 1:'♭II', 3:'♭III', 6:'♭V', 8:'♭VI', 10:'♭VII' };
    roman = flatMap[interval] || '?';
    isField = false;
    colorClass = chord.quality === 'min' ? 'minor' : 'major';
  } else {
    roman = romans[degreeIndex];
    const expectedQuality = qualities[degreeIndex];

    if (chord.quality === 'min' && expectedQuality !== 'min' && expectedQuality !== 'dim') {
      roman = roman.toLowerCase();
      colorClass = 'minor';
    } else if (chord.quality === 'maj' && (expectedQuality === 'min' || expectedQuality === 'dim')) {
      roman = roman.toUpperCase();
      colorClass = 'major';
    } else {
      if (expectedQuality === 'min') colorClass = 'minor';
      else if (expectedQuality === 'dim') colorClass = 'dim';
      else colorClass = 'major';
    }
  }

  if (chord.quality === 'dim') { roman = roman.replace('°','') + '°'; colorClass = 'dim'; }
  if (chord.quality === 'aug') { roman = roman + '+'; }

  let suffix = '';
  if (chord.hasMaj7) suffix = 'M7';
  else if (chord.has7) { 
    suffix = '7'; 
    if (isField && degreeIndex === 4) colorClass = 'dom'; 
  }
  if (chord.hasSus) suffix += 'sus';

  let result = roman + suffix;

  if (chord.bass) {
    const bassSemi = noteToSemitone(chord.bass);
    const bassInterval = ((bassSemi - tonicSemi) % 12 + 12) % 12;
    const bassIdx = intervals.indexOf(bassInterval);
    const bassRoman = bassIdx !== -1 ? romans[bassIdx].replace(/[°]/g,'') : '?';
    result += '/' + bassRoman;
  }

  return { roman: result, colorClass };
}

function escapeHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function parseTom(tomStr) {
  const m = tomStr.match(/^([A-G][b#]?)(m)?/);
  if (!m) return { tonic: 'C', mode: 'major' };
  return {
    tonic: normalizeNote(m[1]),
    mode: m[2] ? 'minor' : 'major'
  };
}

function renderCifra(cifra, tonic, mode, showGraus, transposeSemitones) {
  const lines = cifra.split('\n');
  const out = [];
  for (let line of lines) {
    if (transposeSemitones !== 0) {
      line = transposeLine(line, transposeSemitones);
    }
    if (isChordLine(line)) {
      let result = '';
      let i = 0;
      while (i < line.length) {
        if (/\s/.test(line[i])) {
          result += line[i];
          i++;
        } else {
          let j = i;
          while (j < line.length && !/\s/.test(line[j])) j++;
          const token = line.substring(i, j);
          const chord = parseChord(token);
          if (chord) {
            if (showGraus) {
              const grade = chordToGrade(chord, tonic, mode);
              result += `<span class="grade ${grade.colorClass}">${grade.roman}</span>`;
            } else {
              result += `<span class="chord-text">${token}</span>`;
            }
          } else {
            result += token;
          }
          i = j;
        }
      }
      out.push(`<div class="cifra-line">${result}</div>`);
    } else {
      out.push(`<div class="cifra-line lyric">${escapeHtml(line) || '&nbsp;'}</div>`);
    }
  }
  return out.join('');
}

// ESTADO
const state = {
  hinos: (typeof HINOS !== 'undefined' ? HINOS : []),
  currentHino: null,
  transposeSemitones: 0,
  showGraus: true,
  fontSize: 16,
  theme: localStorage.getItem('harpa-theme') || 'dark'
};

// INICIALIZAÇÃO
document.documentElement.setAttribute('data-theme', state.theme);
document.getElementById('themeBtn').textContent = state.theme === 'dark' ? '🌙' : '☀️';

// RENDER DA LISTA
function renderList(filter = '') {
  const container = document.getElementById('hinoList');
  const stats = document.getElementById('stats');
  const f = filter.trim().toLowerCase();

  const filtered = state.hinos.filter(h => {
    if (!f) return true;
    return h.numero.toString().includes(f) ||
           h.titulo.toLowerCase().includes(f);
  });

  stats.textContent = `${filtered.length} de ${state.hinos.length} hinos disponíveis`;

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>🔍 Nenhum hino encontrado</h3>
        <p>Tente buscar por outro termo ou número.</p>
      </div>`;
    return;
  }

  container.innerHTML = filtered.map(h => `
    <div class="hino-item" data-numero="${h.numero}">
      <div class="hino-numero">${h.numero.toString().padStart(3, '0')}</div>
      <div class="hino-titulo">${h.titulo}</div>
      ${h.tom ? `<div class="hino-tom">${h.tom}</div>` : ''}
      ${!h.cifra ? `<div class="hino-badge">em breve</div>` : ''}
    </div>
  `).join('');

  container.querySelectorAll('.hino-item').forEach(el => {
    el.addEventListener('click', () => {
      const num = parseInt(el.dataset.numero);
      openHino(num);
    });
  });
}

// VISUALIZAÇÃO
function openHino(numero) {
  const hino = state.hinos.find(h => h.numero === numero);
  if (!hino) return;
  if (!hino.cifra) {
    alert('Este hino ainda não tem cifra disponível. Estamos adicionando aos poucos! 🙏');
    return;
  }
  state.currentHino = hino;
  state.transposeSemitones = 0;
  document.getElementById('hinoTitle').textContent = `${hino.numero}. ${hino.titulo}`;
  document.getElementById('hinoSubtitle').textContent = `Tom original: ${hino.tom}`;
  document.getElementById('tomDisplay').textContent = hino.tom;
  updateModeBtn();
  renderView();
  document.getElementById('viewList').classList.remove('active');
  document.getElementById('viewHino').classList.add('active');
  window.scrollTo(0, 0);
}

function renderView() {
  if (!state.currentHino) return;
  const { tonic, mode } = parseTom(state.currentHino.tom);

  const newTonicIdx = ((noteToSemitone(tonic) + state.transposeSemitones) % 12 + 12) % 12;
  const newTonic = NOTES_SHARP[newTonicIdx];
  document.getElementById('tomDisplay').textContent = newTonic + (mode === 'minor' ? 'm' : '');

  const html = renderCifra(
    state.currentHino.cifra,
    newTonic, mode,
    state.showGraus,
    state.transposeSemitones
  );
  const container = document.getElementById('cifraContainer');
  container.innerHTML = html;
  container.style.setProperty('--chord-size', state.fontSize + 'px');
  document.documentElement.style.setProperty('--chord-size', state.fontSize + 'px');
}

function updateModeBtn() {
  document.getElementById('modeSwitch').textContent = state.showGraus ? '🎼 Modo: Graus' : '🎵 Modo: Cifra';
  document.getElementById('modeGraus').classList.toggle('active', state.showGraus);
}

// EVENTOS DE INTERFACE
document.getElementById('searchInput').addEventListener('input', e => {
  renderList(e.target.value);
});

document.getElementById('backBtn').addEventListener('click', () => {
  document.getElementById('viewHino').classList.remove('active');
  document.getElementById('viewList').classList.add('active');
  state.currentHino = null;
});

document.getElementById('transposeDown').addEventListener('click', () => {
  state.transposeSemitones--;
  renderView();
});
document.getElementById('transposeUp').addEventListener('click', () => {
  state.transposeSemitones++;
  renderView();
});

document.getElementById('modeSwitch').addEventListener('click', () => {
  state.showGraus = !state.showGraus;
  updateModeBtn();
  renderView();
});

document.getElementById('modeGraus').addEventListener('click', () => {
  state.showGraus = !state.showGraus;
  updateModeBtn();
  if (state.currentHino) renderView();
});

document.getElementById('fontDown').addEventListener('click', () => {
  state.fontSize = Math.max(11, state.fontSize - 1);
  renderView();
});
document.getElementById('fontUp').addEventListener('click', () => {
  state.fontSize = Math.min(28, state.fontSize + 1);
  renderView();
});

document.getElementById('themeBtn').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  document.getElementById('themeBtn').textContent = state.theme === 'dark' ? '🌙' : '☀️';
  localStorage.setItem('harpa-theme', state.theme);
});

document.getElementById('aboutBtn').addEventListener('click', () => {
  document.getElementById('aboutModal').classList.add('active');
});
document.getElementById('closeAbout').addEventListener('click', () => {
  document.getElementById('aboutModal').classList.remove('active');
});

// PWA INSTALL
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  if (!localStorage.getItem('harpa-install-dismissed')) {
    document.getElementById('installBanner').classList.add('show');
  }
});
document.getElementById('installBtn').addEventListener('click', async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    document.getElementById('installBanner').classList.remove('show');
  }
});
document.getElementById('closeBanner').addEventListener('click', () => {
  document.getElementById('installBanner').classList.remove('show');
  localStorage.setItem('harpa-install-dismissed', '1');
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}

// INICIALIZA ORDENADO
state.hinos.sort((a, b) => a.numero - b.numero);
renderList();

/* OUR CHRISTMAS DANAYD V10 — SUPABASE CLOUD */

const SUPABASE_URL = 'https://jwexmyyxlkfmfgzxwpvr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_O81D2Ee4NSJ6OZ1fgn4IGg_PYfjlNav';
const  DANAYD_ADMIN_UID = 'aa4d14a5-b444-496d-8a5f-a94e7a978e8c';
const DANAYD_BUCKET = 'Meryychistmas1';

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const defaults = {
  name: 'Danayd',
  welcome: 'For you, Danayd.',
  welcomeText: 'Hay universos que se sienten como un hogar. Este pequeño universo es para ti.',
  hubTitle: 'Hola, Danayd.',
  hubText: 'Hay pequeñas sorpresas esperando por ti. Explora cada portal.',
  letterTitle: 'Un mensaje para ti.',
  letterBody: 'Esta Navidad, mi regalo favorito sigue siendo tenerte a mi lado. ❤️\n\nEntre tantas luces, regalos y momentos, quiero que sepas que compartir la vida contigo hace que los días tengan algo especial. Gracias por cada sonrisa, cada aventura y cada recuerdo que vamos construyendo.\n\nDeseo que esta Navidad nos regale nuevas razones para abrazarnos, reír y seguir eligiéndonos.',
  finalText: 'Esta Navidad, mi regalo favorito sigue siendo tenerte a mi lado. ❤️',
  wishes: [
    'Que nunca nos falten motivos para sonreír.',
    'Que sigamos creando recuerdos que nos hagan felices.',
    'Que cada nuevo comienzo nos encuentre juntos.',
    'Que siempre encontremos luz incluso en los días difíciles.',
    'Y que nunca olvides lo especial que eres para mí.'
  ]
};

const defaultTheme = {
  accent: '#ffd88a',
  base: '#071522',
  primary: '#ffffff',
  secondary: '#e5edf7'
};

let siteData = {
  content: { ...defaults },
  theme: { ...defaultTheme },
  media: []
};

let admin = false;
let adminPanel = null;
let currentUser = null;
let musicElement = null;
let musicVolume = 0.32;
let ambience = false;
let audioCtx = null;
let master = null;
let urls = [];

const screens = $$('.screen');
const completed = new Set();
let qi = 0;
let chosen = false;

function show(id) {
  screens.forEach(s => s.classList.toggle('active', s.id === id));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  }[c]));
}

/* SUPABASE DATABASE */

async function loadSite() {
  const { data, error } = await supabaseClient
    .from('danayd_site')
    .select('id, content, theme, media')
    .eq('id', 1)
    .single();

  if (error) {
    console.error('Error cargando el sitio:', error);
    alert('No se pudo conectar con el contenido de la página. Revisa tu conexión.');
    return false;
  }

  siteData = {
    content: { ...defaults, ...(data.content || {}) },
    theme: { ...defaultTheme, ...(data.theme || {}) },
    media: Array.isArray(data.media) ? data.media : []
  };

  applyContent();
  applyAdminColors(
    siteData.theme.accent,
    siteData.theme.base,
    siteData.theme.primary,
    siteData.theme.secondary
  );

  await drawMedia();
  await loadOwnerMusic();

  console.log('OUR CHRISTMAS DANAYD: contenido sincronizado.');
  return true;
}

async function saveSite() {
  const { error } = await supabaseClient
    .from('danayd_site')
    .update({
      content: siteData.content,
      theme: siteData.theme,
      media: siteData.media
    })
    .eq('id', 1);

  if (error) {
    console.error('Error guardando en Supabase:', error);
    throw error;
  }
}

/* CONTENT */

function applyContent() {
  const c = siteData.content;
  const name = c.name || 'Danayd';

  const intro = $('.intro h1');
  if (intro) {
    intro.innerHTML = esc(c.welcome)
      .replace(/,\s*/g, ',<br><em>')
      .replace(/\.$/, '</em>.');
  }

  if ($('.intro-copy')) $('.intro-copy').textContent = c.welcomeText;

  const hubHeading = $('#hub .section-head h2');
  if (hubHeading) {
    hubHeading.innerHTML = esc(c.hubTitle || 'Hola, ' + name + '.')
      .replace(/,\s*/, ',<br><em>')
      .replace(/\.$/, '</em>.');
  }

  const hubText = $('#hub .section-head .muted');
  if (hubText) hubText.textContent = c.hubText;

  const letterTitle = $('#letter .letter-wrap h2');
  if (letterTitle) letterTitle.textContent = c.letterTitle;

  const body = $('#letterText');
  if (body) {
    body.innerHTML =
      '<p>Para ' + esc(name) + ',</p>' +
      String(c.letterBody || '').split(/\n\s*\n/)
        .map(x => '<p>' + esc(x).replace(/\n/g, '<br>') + '</p>')
        .join('') +
      '<p class="signature">Con todo mi cariño, para ti. <span>♥</span></p>';
  }

  const finalText = $('.final-content>p:not(.eyebrow)');
  if (finalText) finalText.textContent = c.finalText;

  $$('[data-wish]').forEach((b, i) => {
    if (c.wishes && c.wishes[i]) b.dataset.wish = c.wishes[i];
  });

  const finalSign = $('.final-sign');
  if (finalSign) {
    finalSign.innerHTML = 'MERRY CHRISTMAS, ' +
      esc(name.toUpperCase()) + ' <span>✦</span>';
  }

  const tiny = $('.tiny-label');
  if (tiny) tiny.textContent = 'A PRIVATE UNIVERSE FOR ' + name.toUpperCase();
}

/* COLORS */

function applyAdminColors(
  accent,
  base,
  primary = '#ffffff',
  secondary = '#e5edf7'
) {
  const root = document.documentElement;

  root.style.setProperty('--gold', accent);
  root.style.setProperty('--pink', accent);
  root.style.setProperty('--cyan', accent);
  root.style.setProperty('--bg', base);
  root.style.setProperty('--type-primary', primary);
  root.style.setProperty('--type-secondary', secondary);

  document.body.style.backgroundImage =
    `radial-gradient(ellipse at 50% 0%, ${base} 0%, ${base} 45%, #050b16 100%)`;

  $('.world-scene')?.style.setProperty(
    'background',
    `linear-gradient(180deg,${base} 0%,#102d4b 48%,#091728 100%)`
  );
}

/* PROGRESS */

function updateProgress() {
  if ($('#progressText')) {
    $('#progressText').textContent =
      `${completed.size} DE 4 DESCUBIERTOS`;
  }

  if ($('#progressBar')) {
    $('#progressBar').style.width = `${completed.size / 4 * 100}%`;
  }

  if (completed.size === 4) {
    setTimeout(() => show('finale'), 1000);
  }
}

/* NAVIGATION */

$('#enterBtn')?.addEventListener('click', () => show('hub'));

$('#startExperience')?.addEventListener('click', () => {
  $('#guide')?.classList.add('guide-hidden');
  show('hub');
});

$$('[data-open]').forEach(b => {
  b.addEventListener('click', () => show(b.dataset.open));
});

$$('[data-back]').forEach(b => {
  b.addEventListener('click', () => show('hub'));
});

$$('[data-complete]').forEach(b => {
  b.addEventListener('click', () => {
    completed.add(b.dataset.complete);
    updateProgress();
    b.textContent = 'DESCUBIERTO ✓';
    b.disabled = true;
  });
});

$('#replayBtn')?.addEventListener('click', () => show('hub'));

/* SURPRISES */

const hubSecrets = [
  'Si pudiera guardar una sola luz de esta Navidad, elegiría la que aparece cuando sonríes. ❤️',
  'Entre todos los caminos, mi favorito siempre será el que me lleva a compartir momentos contigo. ✨',
  'Este pequeño universo tiene muchos rincones, pero ninguno tan bonito como los recuerdos que construimos. 🎄',
  'La sorpresa más especial no está escondida en un regalo: está en cada instante que todavía nos queda por vivir.'
];

let hubSecretIndex = 0;

$('#hubSurprise')?.addEventListener('click', () => {
  const out = $('#hubSurpriseText');
  if (!out) return;

  out.textContent = hubSecrets[hubSecretIndex % hubSecrets.length];
  hubSecretIndex++;

  $('#hubSurprise').textContent =
    hubSecretIndex >= hubSecrets.length
      ? 'DESCUBRIR OTRA VEZ ✨'
      : 'OTRA SORPRESA ✨';

  out.classList.remove('secret-pop');
  void out.offsetWidth;
  out.classList.add('secret-pop');

  soundEffect(740, .16);
});

/* MODAL */

function popup(msg) {
  if (!$('#modalText') || !$('#modal')) return;
  $('#modalText').textContent = msg;
  $('#modal').classList.add('show');
  $('#modal').setAttribute('aria-hidden', 'false');
}

function closeModal() {
  $('#modal')?.classList.remove('show');
  $('#modal')?.setAttribute('aria-hidden', 'true');
}

$('#closeModal')?.addEventListener('click', closeModal);

$('#modal')?.addEventListener('click', e => {
  if (e.target.id === 'modal') closeModal();
});

/* WISHES AND GIFTS */

$$('[data-wish]').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.classList.add('lit');
    $('#wishMessage').textContent = btn.dataset.wish;
    popup(btn.dataset.wish);
    soundEffect(660, .12);
  });
});

$$('[data-gift]').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.classList.add('opened');
    popup(btn.dataset.gift);
    soundEffect(880, .18);
    btn.textContent = 'REGALO DESCUBIERTO ✦';
  });
});

/* QUIZ */

const questions = [
  {
    q: '¿Qué hace especial un momento juntos?',
    a: [
      'El lugar donde estamos',
      'La compañía y lo que compartimos',
      'Que todo salga perfecto'
    ],
    correct: 1,
    feedback: 'Lo bonito es compartirlo contigo. ✨'
  },
  {
    q: 'Si pudiéramos pedir un deseo para los dos…',
    a: [
      'Más aventuras y recuerdos',
      'Más días de rutina',
      'Que el tiempo se detenga'
    ],
    correct: 0,
    feedback: 'Que nunca nos falten nuevas historias por vivir. 💫'
  },
  {
    q: '¿Cuál es el mejor regalo de esta Navidad?',
    a: [
      'Una caja enorme',
      'Algo brillante',
      'Seguir sumando momentos juntos'
    ],
    correct: 2,
    feedback: 'Esa era mi respuesta favorita. ❤️'
  }
];

function renderQuestion() {
  const q = questions[qi];

  $('#quizCount').textContent = `PREGUNTA 0${qi + 1} / 03`;
  $('#question').textContent = q.q;
  $('#answers').innerHTML = '';
  $('#quizFeedback').textContent = '';
  $('#nextQuestion').disabled = true;
  $('#nextQuestion').textContent =
    qi === 2 ? 'TERMINAR ✦' : 'CONTINUAR →';

  chosen = false;

  q.a.forEach((answer, i) => {
    const b = document.createElement('button');
    b.className = 'answer';
    b.textContent = answer;

    b.addEventListener('click', () => {
      if (chosen) return;

      chosen = true;
      b.classList.add('selected');
      $('#quizFeedback').textContent = q.feedback;
      $('#nextQuestion').disabled = false;
      soundEffect(520, .08);
    });

    $('#answers').append(b);
  });
}

renderQuestion();

$('#nextQuestion')?.addEventListener('click', () => {
  if (qi < 2) {
    qi++;
    renderQuestion();
  } else {
    completed.add('quiz');
    updateProgress();
    show('hub');
  }
});

/* LETTER */

$('#revealLetter')?.addEventListener('click', () => {
  $('#letterText').hidden = false;
  $('#revealLetter').textContent = 'CARTA ABIERTA ♥';
  startFinalMusic();
});

/* CLOUD MEDIA */

function getPublicUrl(path) {
  return supabaseClient.storage
    .from(DANAYD_BUCKET)
    .getPublicUrl(path).data.publicUrl;
}

async function drawMedia() {
  const wall = $('#mediaWall');
  if (!wall) return;

  urls.forEach(url => URL.revokeObjectURL(url));
  urls = [];

  wall.innerHTML = '';

  const items = siteData.media.filter(x => x.role !== 'music');

  if (!items.length) {
    wall.innerHTML =
      '<p class="media-empty">Los recuerdos aparecerán aquí. ✨</p>';
    return;
  }

  items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'media-item';

    const url = item.url || getPublicUrl(item.path);

    const el = item.type.startsWith('video/')
      ? document.createElement('video')
      : document.createElement('img');

    el.src = url;

    if (el.tagName === 'VIDEO') {
      el.controls = true;
      el.playsInline = true;
    } else {
      el.alt = item.name;
      el.addEventListener('click', () => openLightbox(url, 'image'));
    }

    const kind = document.createElement('span');
    kind.className = 'media-kind';
    kind.textContent =
      item.type.startsWith('video/') ? 'VIDEO' : 'FOTO';

    card.append(el, kind);

    if (admin) {
      const del = document.createElement('button');
      del.className = 'remove-media';
      del.textContent = '×';
      del.title = 'Eliminar';

      del.onclick = async () => {
        await deleteMedia(item);
      };

      card.append(del);
    }

    wall.append(card);
  });
}

function openLightbox(url, type) {
  const box = $('#lightboxContent');
  if (!box) return;

  box.innerHTML = '';

  const el = document.createElement(
    type === 'video' ? 'video' : 'img'
  );

  el.src = url;

  if (type === 'video') {
    el.controls = true;
    el.autoplay = true;
  }

  box.append(el);
  $('#lightbox').classList.add('show');
}

$('#lightboxClose')?.addEventListener('click', () => {
  $('#lightbox')?.classList.remove('show');
  $('#lightboxContent').innerHTML = '';
});

/* UPLOAD TO SUPABASE */

async function uploadMedia(file, role = 'gallery') {
  const extension = file.name.split('.').pop();
  const path = `${role}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

  const { error } = await supabaseClient.storage
    .from(DANAYD_BUCKET)
    .upload(path, file, {
      upsert: false,
      contentType: file.type
    });

  if (error) throw error;

  return {
    id: crypto.randomUUID(),
    name: file.name,
    type: file.type,
    path,
    url: getPublicUrl(path),
    role,
    added: Date.now()
  };
}

async function deleteMedia(item) {
  if (!confirm('¿Eliminar ' + item.name + ' de la galería?')) return;

  const { error } = await supabaseClient.storage
    .from(DANAYD_BUCKET)
    .remove([item.path]);

  if (error) {
    alert('No se pudo eliminar el archivo: ' + error.message);
    return;
  }

  siteData.media = siteData.media.filter(x => x.id !== item.id);

  try {
    await saveSite();
    await drawMedia();
    await drawAdminMediaList();
  } catch (e) {
    alert('El archivo se eliminó, pero hubo un error al actualizar la galería.');
  }
}

/* AUDIO */

let musicName = '';

async function loadOwnerMusic() {
  const track = siteData.media.find(x => x.role === 'music');

  if (musicElement) {
    musicElement.pause();
    musicElement.removeAttribute('src');
    musicElement.load();
    musicElement = null;
  }

  if (!track) {
    musicName = '';
    return false;
  }

  musicName = track.name;

  const musicUrl = getPublicUrl(track.path);

  musicElement = new Audio();
  musicElement.src = musicUrl;
  musicElement.loop = true;
  musicElement.preload = 'auto';
  musicElement.volume = musicVolume;

  musicElement.addEventListener('error', () => {
    console.error('Error cargando MP3:', musicElement.error, musicUrl);
  });

  const label = $('#aMusicStatus');
  if (label) label.textContent = 'Pista guardada: ' + musicName;

  return true;
}645


function setSoundButton(on) {
  const b = $('#soundToggle');
  if (!b) return;

  b.textContent = on ? '🔊' : '🔇';
  b.setAttribute('aria-label',
    on ? 'Desactivar sonido' : 'Activar sonido');
  b.setAttribute('aria-pressed', String(on));
}

async function audioStart() {
  const button = $('#soundToggle');

  try {
    if (musicElement) {
      musicElement.volume = musicVolume;
      musicElement.muted = false;
      await musicElement.play();

      ambience = true;
      button?.classList.add('sound-on');
      setSoundButton(true);
      return;
    }

    audioCtx = audioCtx ||
      new (window.AudioContext || window.webkitAudioContext)();

    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    if (!master) {
      master = audioCtx.createGain();
      master.gain.value = 0.12;
      master.connect(audioCtx.destination);

      [261.63, 329.63, 392, 493.88].forEach((f, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();

        o.type = 'sine';
        o.frequency.value = f;
        g.gain.value = 0.08 / (i + 1);

        o.connect(g);
        g.connect(master);
        o.start();
      });
    } else {
      master.gain.setTargetAtTime(
        0.12, audioCtx.currentTime, 0.1
      );
    }

    ambience = true;
    button?.classList.add('sound-on');
    setSoundButton(true);

  } catch (error) {
    console.error('Error activando música:', error);
    ambience = false;
    setSoundButton(false);
    alert('No se pudo reproducir el audio. Comprueba que hayas subido una canción.');
  }
}

function audioStop() {
  if (musicElement) musicElement.pause();

  if (master && audioCtx) {
    master.gain.setTargetAtTime(0, audioCtx.currentTime, .08);
    setTimeout(() => {
      try { audioCtx.close(); } catch {}
      audioCtx = null;
      master = null;
    }, 350);
  }

  ambience = false;
  $('#soundToggle')?.classList.remove('sound-on');
  setSoundButton(false);
}

function soundEffect(f = 700, d = .1) {
  if (!audioCtx || !ambience) return;

  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();

  o.frequency.value = f;
  g.gain.setValueAtTime(.08, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(
    .001, audioCtx.currentTime + d
  );

  o.connect(g);
  g.connect(audioCtx.destination);
  o.start();
  o.stop(audioCtx.currentTime + d);
}

function startFinalMusic() {
  if (!ambience) return;

  soundEffect(392, .35);
  setTimeout(() => soundEffect(523, .45), 240);
  setTimeout(() => soundEffect(659, .6), 520);
}

$('#soundToggle')?.addEventListener('click', () => {
  if (ambience) audioStop();
  else audioStart();
});

let firstAudioGesture = false;

function startMusicOnFirstGesture() {
  if (firstAudioGesture) return;
  firstAudioGesture = true;
  audioStart();
}

$('#enterBtn')?.addEventListener('click', startMusicOnFirstGesture);
$('#startExperience')?.addEventListener('click', startMusicOnFirstGesture);

/* ADMIN LOGIN — SUPABASE AUTH */

async function adminLogin() {
  const { data: sessionData } =
    await supabaseClient.auth.getSession();

  if (sessionData.session) {
    const { data } = await supabaseClient.auth.getUser();

    if (data.user && data.user.id === DANAYD_ADMIN_UID) {
      currentUser = data.user;
      admin = true;
      buildAdmin();
      return;
    }

    await supabaseClient.auth.signOut();
  }

  const email = prompt('Correo electrónico del administrador:');
  if (!email) return;

  const password = prompt('Contraseña de Supabase Auth:');
  if (!password) return;

  const { data, error } = await supabaseClient.auth
    .signInWithPassword({ email, password });

  if (error) {
    alert('No se pudo iniciar sesión: ' + error.message);
    return;
  }

  if (!data.user || data.user.id !== DANAYD_ADMIN_UID) {
    await supabaseClient.auth.signOut();
    alert('Acceso denegado. Este usuario no es el administrador autorizado.');
    return;
  }

  currentUser = data.user;
  admin = true;
  buildAdmin();

  alert('Panel de administrador activado correctamente.');
}

/* ADMIN PANEL */

function buildAdmin() {
  if (adminPanel) adminPanel.remove();

  const panel = document.createElement('aside');
  panel.id = 'v6Admin';
  panel.className = 'v6-admin';

  panel.innerHTML = `
    <div class="admin-head">
      <div>
        <small>OUR CHRISTMAS · V10</small>
        <h2>Panel privado</h2>
      </div>
      <button id="adminClose" aria-label="Cerrar panel">×</button>
    </div>

    <h3>Contenido y bienvenida</h3>

    <label>Nombre<input id="aName"></label>
    <label>Texto de portada<input id="aWelcome"></label>
    <label>Texto de bienvenida<textarea id="aWelcomeText"></textarea></label>
    <label>Título principal<input id="aHubTitle"></label>
    <label>Texto debajo del título<textarea id="aHubText"></textarea></label>
    <label>Título de carta<input id="aLetterTitle"></label>
    <label>Carta<textarea id="aLetterBody" rows="7"></textarea></label>
    <label>Mensaje final<textarea id="aFinalText"></textarea></label>
    <label>Deseos (uno por línea)<textarea id="aWishes" rows="5"></textarea></label>

    <h3>Colores y tipografía</h3>

    <label>Color de acento<input id="aAccent" type="color"></label>
    <label>Color de títulos<input id="aPrimary" type="color"></label>
    <label>Color de textos secundarios<input id="aSecondary" type="color"></label>
    <label>Color base del escenario<input id="aBase" type="color"></label>

    <p class="admin-note">Los colores se previsualizan al instante.</p>

    <h3>Galería multimedia</h3>

    <label>Agregar fotografías y videos
      <input id="aMedia" type="file" accept="image/*,video/*" multiple>
    </label>

    <div id="aMediaManager" class="admin-media-manager"></div>

    <h3>Música de la experiencia</h3>

    <p class="admin-note">La canción se guardará en Supabase para todos los visitantes.</p>

    <label>Elegir canción
      <input id="aMusic" type="file" accept="audio/*">
    </label>

    <p id="aMusicStatus" class="admin-note">Consultando pista guardada…</p>

    <label>Volumen de música:
      <strong id="aVolumeValue">32%</strong>
      <input id="aMusicVolume" type="range" min="0" max="100" value="32">
    </label>

    <div class="admin-actions">
      <button id="aSave">Guardar textos y colores</button>
      <button id="aReset">Restaurar textos</button>
      <button id="aExit">Cerrar sesión</button>
    </div>

    <p class="admin-note">
      Los cambios se guardan en Supabase y se sincronizan entre dispositivos.
    </p>
  `;

  document.body.append(panel);
  adminPanel = panel;

  const c = siteData.content;
  const t = siteData.theme;

  [
    ['aName', 'name'],
    ['aWelcome', 'welcome'],
    ['aWelcomeText', 'welcomeText'],
    ['aHubTitle', 'hubTitle'],
    ['aHubText', 'hubText'],
    ['aLetterTitle', 'letterTitle'],
    ['aLetterBody', 'letterBody'],
    ['aFinalText', 'finalText']
  ].forEach(([id, key]) => {
    $('#' + id).value = c[key] || '';
  });

  $('#aWishes').value = (c.wishes || []).join('\n');

  $('#aAccent').value = t.accent;
  $('#aBase').value = t.base;
  $('#aPrimary').value = t.primary;
  $('#aSecondary').value = t.secondary;

  const previewColors = () => {
    applyAdminColors(
      $('#aAccent').value,
      $('#aBase').value,
      $('#aPrimary').value,
      $('#aSecondary').value
    );
  };

  ['aAccent', 'aBase', 'aPrimary', 'aSecondary'].forEach(id => {
    $('#' + id).addEventListener('input', previewColors);
  });

  $('#aMusicVolume').value = Math.round(musicVolume * 100);
  $('#aVolumeValue').textContent = Math.round(musicVolume * 100) + '%';

  $('#aMusicVolume').oninput = e => {
    musicVolume = Number(e.target.value) / 100;
    $('#aVolumeValue').textContent = e.target.value + '%';

    if (musicElement) musicElement.volume = musicVolume;
  };

  drawAdminMediaList();

  $('#adminClose').onclick = () => {
    applyAdminColors(
      siteData.theme.accent,
      siteData.theme.base,
      siteData.theme.primary,
      siteData.theme.secondary
    );
    panel.remove();
    adminPanel = null;
  };

  $('#aExit').onclick = async () => {
    admin = false;
    await supabaseClient.auth.signOut();
    currentUser = null;
    panel.remove();
    adminPanel = null;
    await drawMedia();
    alert('Sesión cerrada correctamente.');
  };

  $('#aSave').onclick = async () => {
    const newContent = {
      name: $('#aName').value,
      welcome: $('#aWelcome').value,
      welcomeText: $('#aWelcomeText').value,
      hubTitle: $('#aHubTitle').value,
      hubText: $('#aHubText').value,
      letterTitle: $('#aLetterTitle').value,
      letterBody: $('#aLetterBody').value,
      finalText: $('#aFinalText').value,
      wishes: $('#aWishes').value.split('\n').slice(0, 5)
    };

    const newTheme = {
      accent: $('#aAccent').value,
      base: $('#aBase').value,
      primary: $('#aPrimary').value,
      secondary: $('#aSecondary').value
    };

    siteData.content = newContent;
    siteData.theme = newTheme;

    try {
      await saveSite();
      applyContent();
      applyAdminColors(
        newTheme.accent,
        newTheme.base,
        newTheme.primary,
        newTheme.secondary
      );

      alert('¡Contenido y colores guardados en Supabase!');
    } catch (e) {
      alert('No se pudo guardar: ' + e.message);
    }
  };

  $('#aReset').onclick = async () => {
    if (!confirm('¿Restaurar los textos originales?')) return;

    siteData.content = { ...defaults, wishes: [...defaults.wishes] };

    try {
      await saveSite();
      applyContent();
      panel.remove();
      adminPanel = null;
      buildAdmin();
      alert('Textos restaurados correctamente.');
    } catch (e) {
      alert('Error al restaurar: ' + e.message);
    }
  };

  $('#aMedia').onchange = async e => {
    const files = [...e.target.files];

    for (const file of files) {
      if (!file.type.startsWith('image/') &&
          !file.type.startsWith('video/')) continue;

      try {
        const item = await uploadMedia(file);
        siteData.media.push(item);
        await saveSite();
      } catch (err) {
        alert('No se pudo subir ' + file.name + ': ' + err.message);
      }
    }

    e.target.value = '';
    await drawMedia();
    await drawAdminMediaList();
  };

  $('#aMusic').onchange = async e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('audio/')) {
      alert('Selecciona un archivo de audio.');
      return;
    }

    try {
      const oldTracks = siteData.media.filter(x => x.role === 'music');

      for (const old of oldTracks) {
        const { error } = await supabaseClient.storage
          .from(DANAYD_BUCKET)
          .remove([old.path]);

        if (error) throw error;
      }

      siteData.media = siteData.media.filter(x => x.role !== 'music');

      const track = await uploadMedia(file, 'music');
      siteData.media.push(track);

      await saveSite();
      await loadOwnerMusic();

      $('#aMusicStatus').textContent = 'Canción guardada: ' + file.name;

      if (ambience && musicElement) {
        musicElement.volume = musicVolume;
        musicElement.play().catch(() => setSoundButton(false));
      }

      alert('¡Música guardada en Supabase!');
    } catch (err) {
      alert('No se pudo guardar la música: ' + err.message);
    }

    e.target.value = '';
  };
}

/* ADMIN MEDIA LIST */

async function drawAdminMediaList() {
  const host = $('#aMediaManager');
  if (!host) return;

  host.innerHTML = '';

  const items = siteData.media.filter(x => x.role !== 'music');

  if (!items.length) {
    host.innerHTML =
      '<p class="admin-note">Todavía no hay fotos ni videos cargados.</p>';
    return;
  }

  items.forEach(item => {
    const row = document.createElement('div');
    row.className = 'admin-media-row';

    const name = document.createElement('span');
    name.textContent =
      (item.type.startsWith('video/') ? 'VIDEO · ' : 'FOTO · ') +
      item.name;

    const del = document.createElement('button');
    del.type = 'button';
    del.textContent = 'Eliminar';

    del.onclick = () => deleteMedia(item);

    row.append(name, del);
    host.append(row);
  });
}

/* SNOW */

const canvas = $('#particles');

if (canvas) {
  const ctx = canvas.getContext('2d');
  let flakes = [];

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);

    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    flakes = Array.from({
      length: Math.min(150, Math.floor(innerWidth / 8))
    }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: Math.random() * 2.2 + .4,
      v: Math.random() * .8 + .25,
      drift: (Math.random() - .5) * .45,
      a: Math.random() * .65 + .2
    }));
  }

  function snow() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    flakes.forEach(f => {
      f.y += f.v;
      f.x += f.drift;

      if (f.y > innerHeight + 5) {
        f.y = -5;
        f.x = Math.random() * innerWidth;
      }

      if (f.x < 0) f.x = innerWidth;
      if (f.x > innerWidth) f.x = 0;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(235,245,255,${f.a})`;
      ctx.fill();
    });

    requestAnimationFrame(snow);
  }

  addEventListener('resize', resize);
  resize();
  snow();
}

/* INITIALIZATION */

async function initDanayd() {
  await loadSite();

  const params = new URLSearchParams(location.search);

  if (params.get('admin') === '1') {
    setTimeout(adminLogin, 500);
  }

  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      admin = false;
      currentUser = null;
    }
  });
}

initDanayd();

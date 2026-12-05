window.addEventListener('DOMContentLoaded', () => {
  loadProgress();
  setTimeout(() => {
    const w = document.getElementById('welcome-screen'), m = document.getElementById('main-menu');
    if (w) w.classList.add('hidden');
    if (m) m.classList.remove('hidden');
  }, 2000);
});

// --- GUARDAR Y CARGAR PROGRESO (Tierra descubierta por defecto) ---
function saveProgress() {
  const unlockedIds = spaceData.filter(i => i.unlocked).map(i => i.id);
  localStorage.setItem('cosmic_unlocked', JSON.stringify(unlockedIds));
  localStorage.setItem('cosmic_quest', currentQuestIndex);
}

function loadProgress() {
  spaceData.forEach(item => { item.unlocked = (item.id === 'earth'); });
  const saved = localStorage.getItem('cosmic_unlocked');
  if (saved) {
    try {
      const unlockedIds = JSON.parse(saved);
      spaceData.forEach(item => {
        if (unlockedIds.includes(item.id) || item.id === 'earth') item.unlocked = true;
      });
    } catch (e) { console.error(e); }
  }
  const savedQuest = localStorage.getItem('cosmic_quest');
  if (savedQuest !== null) currentQuestIndex = parseInt(savedQuest, 10);
}

class AudioSynth {
  constructor() { this.ctx = null; }
  init() { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }
  playTone(freq, type = 'square', duration = 0.1) {
    this.init();
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(); osc.stop(this.ctx.currentTime + duration);
  }
  playSuccess() {
    this.playTone(523, 'square', 0.1);
    setTimeout(() => this.playTone(659, 'square', 0.1), 100);
    setTimeout(() => this.playTone(783, 'square', 0.2), 200);
  }
  playClick() { this.playTone(300, 'triangle', 0.05); }
  playBump() { this.playTone(110, 'sawtooth', 0.15); }
  playExplosion() { this.playTone(85, 'sawtooth', 0.25); }
}

const synth = new AudioSynth();
const themeBtn = document.getElementById('btn-theme');
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    synth.playClick();
    document.body.classList.toggle('supernova');
    themeBtn.innerText = document.body.classList.contains('supernova') ? '🎨 TEMA: SUPERNOVA' : '🎨 TEMA: NEÓN';
  });
}

// --- SECRETO: ANIMACIÓN 8-BIT RETRO DE CREACIÓN ---
let secretAnimId = null;
document.getElementById('btn-secret').addEventListener('click', () => {
  synth.playClick();
  document.getElementById('secret-modal').classList.remove('hidden');
  runSecretAnimation();
});

document.getElementById('btn-close-secret').addEventListener('click', () => {
  synth.playClick();
  document.getElementById('secret-modal').classList.add('hidden');
  if (secretAnimId) cancelAnimationFrame(secretAnimId);
});

function runSecretAnimation() {
  const sc = document.getElementById('secret-canvas');
  const sctx = sc.getContext('2d');
  const stext = document.getElementById('secret-story-text');
  let frame = 0;

  const steps = [
    { f: 0, text: 'Fase 1: Inicializando matriz binaria y constantes del vacío...' },
    { f: 120, text: 'Fase 2: Compilando astros, órbitas y leyes físicas...' },
    { f: 240, text: 'Fase 3: Añadiendo meteoros y motor de colisiones en 8 bits...' },
    { f: 360, text: '¡Proyecto Cosmic Explorer 100% completado con éxito! 🚀' }
  ];

  function loop() {
    frame++;
    sctx.fillStyle = '#050010';
    sctx.fillRect(0, 0, sc.width, sc.height);

    // Dibujar estrellas parpadeantes en el canvas del modal
    for (let i = 0; i < 30; i++) {
      const sx = (i * 47 + frame * 0.5) % sc.width;
      const sy = (i * 73) % sc.height;
      sctx.fillStyle = (frame + i) % 20 < 10 ? '#ffffff' : '#444444';
      sctx.fillRect(sx, sy, 2, 2);
    }

    // Animación retro estilo ordenador
    const phase = Math.floor(frame / 120);
    const currentStep = steps[Math.min(phase, steps.length - 1)];
    stext.innerText = currentStep.text;

    if (phase === 0) {
      // Líneas de código cayendo estilo Matrix
      sctx.fillStyle = '#3fff3f';
      sctx.font = '8px "Press Start 2P"';
      for (let i = 0; i < 6; i++) {
        sctx.fillText('01011001 11001', 20 + i * 60, (frame * 2 + i * 35) % sc.height);
      }
    } else if (phase === 1) {
      // Planeta dibujándose píxel a píxel
      sctx.fillStyle = '#00ffff';
      sctx.beginPath();
      sctx.arc(sc.width / 2, sc.height / 2, 40, 0, Math.PI * 2);
      sctx.fill();
      sctx.fillStyle = '#000';
      sctx.fillRect(sc.width / 2 - 20, sc.height / 2 - 10, 50, 20);
    } else if (phase === 2) {
      // Nave espacial cruzando la pantalla
      const nx = (frame * 3) % (sc.width + 50) - 25;
      sctx.fillStyle = '#ffaa00';
      sctx.fillRect(nx, sc.height / 2 - 5, 20, 10);
      sctx.fillStyle = '#ff3300';
      sctx.fillRect(nx - 8, sc.height / 2 - 3, 8, 6);
    } else {
      // Cohete despegando hacia el triunfo
      const ny = sc.height - (frame - 360) * 2;
      sctx.fillStyle = '#ffffff';
      sctx.fillRect(sc.width / 2 - 4, ny, 8, 20);
      sctx.fillStyle = '#ffff00';
      sctx.fillRect(sc.width / 2 - 6, ny + 20, 12, 8);
    }

    secretAnimId = requestAnimationFrame(loop);
  }
  loop();
}

const EARTH_DIAMETER_KM = 12742;

const spaceData = [
  // --- SISTEMA SOLAR ---
  { id: 'sun', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'SOL', type: 'star', category: 'Estrella Principal (G2V)', diameterKm: 1392700, gravity: 27.9, earthDaysPerYear: 83950000000, location: 'Centro del Sistema Solar (0 AU)', sizeMass: 'Diámetro de 1.4M km.', dayYear: 'Rotación: ~27 días.', atmosphereTemp: 'Hidrógeno y Helio. ~5,500°C.', color: '#ffff00', unlocked: false, funFact: '¡Contiene el 99.8% de toda la masa del sistema solar!', desc: 'El Sol es la estrella en el centro de nuestro sistema solar.' },
  { id: 'mercury', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'MERCURIO', type: 'planet', category: 'Planeta Rocoso', diameterKm: 4880, gravity: 0.38, earthDaysPerYear: 88, location: '0.39 AU del Sol.', sizeMass: 'Diámetro: 4,880 km.', dayYear: 'Día: 58.6d. Año: 88d.', atmosphereTemp: 'Sin atmósfera. 430°C a -180°C.', color: '#aaaaaa', unlocked: false, funFact: '¡Un día dura 176 días terrestres!', desc: 'Mercurio es el planeta más cercano al Sol.' },
  { id: 'venus', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'VENUS', type: 'planet', category: 'Planeta Rocoso', diameterKm: 12104, gravity: 0.91, earthDaysPerYear: 225, location: '0.72 AU del Sol.', sizeMass: 'Diámetro: 12,104 km.', dayYear: 'Día: 243d. Año: 225d.', atmosphereTemp: 'CO2 y ácido sulfúrico. ~465°C.', color: '#ffcc66', unlocked: false, funFact: '¡Gira completamente al revés!', desc: 'Venus es el planeta más caliente.' },
  { id: 'earth', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'TIERRA', type: 'planet', category: 'Planeta Rocoso', diameterKm: 12742, gravity: 1.0, earthDaysPerYear: 365.25, location: '1.00 AU del Sol.', sizeMass: 'Diámetro: 12,742 km.', dayYear: 'Día: 24h. Año: 365.25d.', atmosphereTemp: 'Nitrógeno y Oxígeno. ~15°C.', color: '#00ffff', unlocked: true, funFact: '¡Hogar de la vida inteligente!', desc: 'Nuestro hogar y único mundo con océanos líquidos.' },
  { id: 'moon', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'LA LUNA', type: 'moon', category: 'Satélite Natural', diameterKm: 3474, gravity: 0.165, earthDaysPerYear: 27.3, location: 'Orbita la Tierra.', sizeMass: 'Diámetro: 3,474 km.', dayYear: '27.3 días.', atmosphereTemp: 'Sin atmósfera.', color: '#e0e0e0', unlocked: false, funFact: '¡Se aleja 3.8cm de la Tierra cada año!', desc: 'Único satélite natural de la Tierra.' },
  { id: 'mars', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'MARTE', type: 'planet', category: 'Planeta Rocoso', diameterKm: 6779, gravity: 0.38, earthDaysPerYear: 687, location: '1.52 AU del Sol.', sizeMass: 'Diámetro: 6,779 km.', dayYear: 'Día: 24h 39m. Año: 687d.', atmosphereTemp: 'Fina de CO2. -60°C.', color: '#ff4422', unlocked: false, funFact: '¡Tiene el monte Olimpo, el volcán más alto!', desc: 'El planeta rojo.' },
  { id: 'phobos', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'PHOBOS', type: 'moon', category: 'Satélite de Marte', diameterKm: 22, gravity: 0.00058, earthDaysPerYear: 0.32, location: 'Cerca de Marte.', sizeMass: '~22 km.', dayYear: '7h 39m.', atmosphereTemp: 'Sin atmósfera.', color: '#997766', unlocked: false, funFact: '¡Orbita más rápido de lo que Marte gira!', desc: 'Luna interna de Marte.' },
  { id: 'deimos', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'DEIMOS', type: 'moon', category: 'Satélite de Marte', diameterKm: 12, gravity: 0.0003, earthDaysPerYear: 1.26, location: 'Exterior de Marte.', sizeMass: '~12 km.', dayYear: '~30 horas.', atmosphereTemp: 'Sin atmósfera.', color: '#bbaaa0', unlocked: false, funFact: '¡Una de las lunas más pequeñas y rocosas!', desc: 'Luna externa de Marte.' },
  { id: 'asteroid-belt', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'CINTURÓN DE ASTEROIDES', type: 'belt', category: 'Región Orbital', diameterKm: 939, gravity: 0.05, earthDaysPerYear: 1600, location: 'Entre Marte y Júpiter (2.2 - 3.2 AU).', sizeMass: 'Cuerpos rocosos dispersos.', dayYear: 'Variable.', atmosphereTemp: 'Vacío espacial.', color: '#888888', unlocked: false, funFact: 'Millones de kilómetros separados en el vacío.', desc: 'Región orbital ubicada entre Marte y Júpiter.' },
  { id: 'jupiter', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'JÚPITER', type: 'planet', category: 'Gigante Gaseoso', diameterKm: 139820, gravity: 2.53, earthDaysPerYear: 4333, location: '5.20 AU del Sol.', sizeMass: 'Diámetro: 139,820 km.', dayYear: 'Día: 9h 56m. Año: 11.9a.', atmosphereTemp: 'Hidrógeno y Helio. -110°C.', color: '#ff9944', unlocked: false, funFact: '¡Tiene más de 95 lunas confirmadas!', desc: 'El planeta más grande.' },
  { id: 'saturn', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'SATURNO', type: 'planet', category: 'Gigante Gaseoso', diameterKm: 116460, gravity: 1.07, earthDaysPerYear: 10759, location: '9.58 AU del Sol.', sizeMass: 'Diámetro: 116,460 km.', dayYear: 'Día: 10.7h. Año: 29.4a.', atmosphereTemp: 'Hidrógeno y Helio. -140°C.', color: '#e6c280', unlocked: false, funFact: '¡Famoso por sus brillantes anillos de hielo!', desc: 'Gigante gaseoso con anillos espectaculares.' },
  { id: 'titan', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'TITÁN', type: 'moon', category: 'Satélite de Saturno', diameterKm: 5150, gravity: 0.14, earthDaysPerYear: 15.9, location: 'Orbita alrededor de Saturno.', sizeMass: 'Diámetro: 5,150 km.', dayYear: '15.9 días.', atmosphereTemp: 'Nitrógeno denso. -179°C.', color: '#ddaa44', unlocked: false, funFact: '¡Única luna con atmósfera densa y lagos de metano!', desc: 'Satélite natural más grande de Saturno.' },
  { id: 'uranus', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'URANO', type: 'planet', category: 'Gigante Helado', diameterKm: 50724, gravity: 0.89, earthDaysPerYear: 30687, location: '19.22 AU del Sol.', sizeMass: 'Diámetro: 50,724 km.', dayYear: 'Día: 17h 14m. Año: 84a.', atmosphereTemp: 'Agua y Metano. -224°C.', color: '#66ffff', unlocked: false, funFact: '¡Gira completamente de costado sobre su órbita!', desc: 'Gigante helado peculiar.' },
  { id: 'neptune', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'NEPTUNO', type: 'planet', category: 'Gigante Helado', diameterKm: 49244, gravity: 1.14, earthDaysPerYear: 60190, location: '30.05 AU del Sol.', sizeMass: 'Diámetro: 49,244 km.', dayYear: 'Día: 16h. Año: 165a.', atmosphereTemp: 'Metano profundo. -214°C.', color: '#3366ff', unlocked: false, funFact: '¡Vientos supersónicos extremos de 2,100 km/h!', desc: 'El planeta principal más distante.' },
  { id: 'pluto', system: 'solar', systemLabel: 'SISTEMA SOLAR', name: 'PLUTÓN', type: 'dwarf', category: 'Planeta Enano', diameterKm: 2376, gravity: 0.063, earthDaysPerYear: 90560, location: 'Cinturón de Kuiper.', sizeMass: 'Diámetro: 2,376 km.', dayYear: 'Día: 6.3d. Año: 248a.', atmosphereTemp: 'Nitrógeno tenue. -229°C.', color: '#cc9966', unlocked: false, funFact: '¡Su órbita elíptica cruza la de Neptuno!', desc: 'Fascinante mundo helado.' },

  // --- SECTOR ALFA CENTAURI ---
  { id: 'alpha-centauri-a', system: 'alpha-centauri', systemLabel: 'SECTOR ALFA CENTAURI', name: 'CENTAURI A', type: 'star', category: 'Estrella Tipo G', diameterKm: 1702000, gravity: 24.5, earthDaysPerYear: 29183, location: 'A ~4.37 años luz.', sizeMass: '1.1 M☉.', dayYear: 'Rotación: ~22d.', atmosphereTemp: '~5,790°C.', color: '#fff4cc', unlocked: false, funFact: '¡Estrella gemela cercana a nuestro Sol!', desc: 'Estrella principal del binario.' },
  { id: 'alpha-centauri-b', system: 'alpha-centauri', systemLabel: 'SECTOR ALFA CENTAURI', name: 'CENTAURI B', type: 'star', category: 'Estrella Tipo K', diameterKm: 1200000, gravity: 29.8, earthDaysPerYear: 29183, location: 'Sistema Alfa Centauri.', sizeMass: '0.9 M☉.', dayYear: 'Rotación: ~41d.', atmosphereTemp: '~5,260°C.', color: '#ffbb44', unlocked: false, funFact: '¡Baila en pareja junto a Centauri A!', desc: 'Segunda estrella del binario central.' },
  { id: 'proxima-centauri', system: 'alpha-centauri', systemLabel: 'SECTOR ALFA CENTAURI', name: 'PROXIMA CENTAURI', type: 'star', category: 'Enana Roja', diameterKm: 214550, gravity: 160.0, earthDaysPerYear: 182500000, location: 'Periferia del sistema.', sizeMass: '0.12 M☉.', dayYear: 'Rotación: ~83d.', atmosphereTemp: '~3,040°C.', color: '#ff2222', unlocked: false, funFact: '¡La estrella individual más cercana al Sol!', desc: 'Enana roja periférica.' },
  { id: 'proxima-b', system: 'alpha-centauri', systemLabel: 'SECTOR ALFA CENTAURI', name: 'PROXIMA B', type: 'planet', category: 'Exoplaneta Rocoso', diameterKm: 13600, gravity: 1.15, earthDaysPerYear: 11.2, location: 'Órbita de Próxima.', sizeMass: '1.17 M⊕.', dayYear: '11.2 días.', atmosphereTemp: 'Atmósfera tenue.', color: '#aa44ff', unlocked: false, funFact: '¡Exoplaneta potencialmente habitable más cercano!', desc: 'Mundo rocoso en órbita directa.' },

  // --- SECTOR ESTRELLA DE BARNARD ---
  { id: 'barnard-star', system: 'barnard', systemLabel: 'SECTOR ESTRELLA DE BARNARD', name: 'ESTRELLA BARNARD', type: 'star', category: 'Enana Roja', diameterKm: 273000, gravity: 95.0, earthDaysPerYear: 36500000, location: 'Constelación de Ofiuco.', sizeMass: '0.16 M☉.', dayYear: 'Rotación: ~114d.', atmosphereTemp: '~2,900°C.', color: '#ff5533', unlocked: false, funFact: '¡Movimiento propio más rápido registrado en el cielo!', desc: 'Enana roja principal.' },
  { id: 'barnard-b', system: 'barnard', systemLabel: 'SECTOR ESTRELLA DE BARNARD', name: 'BARNARD b', type: 'planet', category: 'Sub-Tierra', diameterKm: 8200, gravity: 0.45, earthDaysPerYear: 3.15, location: 'Órbita interna.', sizeMass: '~0.24 M⊕.', dayYear: '3.15 días.', atmosphereTemp: 'Cálido.', color: '#00ffcc', unlocked: false, funFact: '¡Órbita ultra rápida!', desc: 'Exoplaneta interior.' },
  { id: 'barnard-c', system: 'barnard', systemLabel: 'SECTOR ESTRELLA DE BARNARD', name: 'BARNARD c', type: 'planet', category: 'Sub-Tierra', diameterKm: 8500, gravity: 0.48, earthDaysPerYear: 4.10, location: 'Órbita cercana.', sizeMass: '~0.26 M⊕.', dayYear: '4.10 días.', atmosphereTemp: 'Moderado.', color: '#3399ff', unlocked: false, funFact: '¡Sistema estelar compacto!', desc: 'Segundo planeta.' },
  { id: 'barnard-d', system: 'barnard', systemLabel: 'SECTOR ESTRELLA DE BARNARD', name: 'BARNARD d', type: 'planet', category: 'Sub-Tierra', diameterKm: 8800, gravity: 0.50, earthDaysPerYear: 5.40, location: 'Órbita media.', sizeMass: '~0.28 M⊕.', dayYear: '5.40 días.', atmosphereTemp: 'Frío.', color: '#ff33cc', unlocked: false, funFact: '¡Confirmado por instrumentación avanzada!', desc: 'Tercer planeta.' },
  { id: 'barnard-e', system: 'barnard', systemLabel: 'SECTOR ESTRELLA DE BARNARD', name: 'BARNARD e', type: 'planet', category: 'Sub-Tierra', diameterKm: 9100, gravity: 0.52, earthDaysPerYear: 7.20, location: 'Órbita exterior.', sizeMass: '~0.30 M⊕.', dayYear: '7.20 días.', atmosphereTemp: 'Estable.', color: '#00ff88', unlocked: false, funFact: '¡El más exterior de Barnard!', desc: 'Cuarto planeta del sistema.' },

  // --- SECTOR LUHMAN 16 ---
  { id: 'luhman-16a', system: 'luhman16', systemLabel: 'SECTOR LUHMAN 16', name: 'LUHMAN 16 A', type: 'star', category: 'Enana Marrón (L8)', diameterKm: 90000, gravity: 400.0, earthDaysPerYear: 9000, location: 'A ~6.51 años luz (Vela).', sizeMass: '0.032 M☉.', dayYear: 'Rotación rápida.', atmosphereTemp: '~1,300°C.', color: '#cc44aa', unlocked: false, funFact: '¡Tercer sistema estelar más cercano al Sol!', desc: 'Enana marrón principal.' },
  { id: 'luhman-16b', system: 'luhman16', systemLabel: 'SECTOR LUHMAN 16', name: 'LUHMAN 16 B', type: 'star', category: 'Enana Marrón (T1)', diameterKm: 85000, gravity: 420.0, earthDaysPerYear: 9000, location: 'Sistema Luhman 16.', sizeMass: '0.027 M☉.', dayYear: 'Rotación rápida.', atmosphereTemp: '~1,000°C.', color: '#9933cc', unlocked: false, funFact: '¡Posee clima tempestuoso de nubes de hierro!', desc: 'Segunda enana marrón del binario.' },

  // --- SECTOR BETELGEUSE ---
  { id: 'betelgeuse', system: 'betelgeuse', systemLabel: 'SECTOR BETELGEUSE', name: 'BETELGEUSE', type: 'star', category: 'Supergigante Roja', diameterKm: 1060000000, gravity: 0.01, earthDaysPerYear: 200000, location: 'Constelación de Orión (~642 AL).', sizeMass: 'Gigantesco.', dayYear: 'Inmóvil.', atmosphereTemp: '~3,500°C.', color: '#ff6600', unlocked: false, funFact: '¡Si reemplazara al Sol, llegaría más allá de Júpiter!', desc: 'Estrella supergigante roja masiva y estática.' },

  // --- SECTOR KEPLER-186 ---
  { id: 'kepler-186-star', system: 'kepler186', systemLabel: 'SECTOR KEPLER-186', name: 'ESTRELLA KEPLER-186', type: 'star', category: 'Enana Roja', diameterKm: 724000, gravity: 80.0, earthDaysPerYear: 25000000, location: 'Constelación del Cisne.', sizeMass: '0.5 M☉.', dayYear: 'Rotación estable.', atmosphereTemp: '~3,750°C.', color: '#ff3366', unlocked: false, funFact: '¡Enana roja fría que alberga cinco mundos!', desc: 'Estrella anfitriona.' },
  { id: 'kepler-186b', system: 'kepler186', systemLabel: 'SECTOR KEPLER-186', name: 'KEPLER-186b', type: 'planet', category: 'Exoplaneta Rocoso', diameterKm: 13634, gravity: 0.9, earthDaysPerYear: 4, location: 'Órbita 1.', sizeMass: '1.0 M⊕.', dayYear: '4 días.', atmosphereTemp: 'Extremadamente caliente.', color: '#ffaa33', unlocked: false, funFact: '¡Año completado en solo 4 días!', desc: 'Primer planeta interior.' },
  { id: 'kepler-186c', system: 'kepler186', systemLabel: 'SECTOR KEPLER-186', name: 'KEPLER-186c', type: 'planet', category: 'Exoplaneta Rocoso', diameterKm: 15927, gravity: 0.95, earthDaysPerYear: 7, location: 'Órbita 2.', sizeMass: '1.05 M⊕.', dayYear: '7 días.', atmosphereTemp: 'Muy caliente.', color: '#ff8833', unlocked: false, funFact: '¡Órbita veloz y calurosa!', desc: 'Segundo planeta interior.' },
  { id: 'kepler-186d', system: 'kepler186', systemLabel: 'SECTOR KEPLER-186', name: 'KEPLER-186d', type: 'planet', category: 'Exoplaneta Rocoso', diameterKm: 17839, gravity: 1.0, earthDaysPerYear: 13, location: 'Órbita 3.', sizeMass: '1.1 M⊕.', dayYear: '13 días.', atmosphereTemp: 'Caliente.', color: '#ff5533', unlocked: false, funFact: '¡Tercer mundo rocoso!', desc: 'Tercer planeta interior.' },
  { id: 'kepler-186e', system: 'kepler186', systemLabel: 'SECTOR KEPLER-186', name: 'KEPLER-186e', type: 'planet', category: 'Exoplaneta Rocoso', diameterKm: 16182, gravity: 1.05, earthDaysPerYear: 22, location: 'Órbita 4.', sizeMass: '1.2 M⊕.', dayYear: '22 días.', atmosphereTemp: 'Cálido.', color: '#cc33ff', unlocked: false, funFact: '¡Cuarto mundo del sistema!', desc: 'Cuarto planeta interior.' },
  { id: 'kepler-186f', system: 'kepler186', systemLabel: 'SECTOR KEPLER-186', name: 'KEPLER-186f', type: 'planet', category: 'Exoplaneta Rocoso', diameterKm: 14908, gravity: 1.1, earthDaysPerYear: 130, location: 'Zona Habitable.', sizeMass: '~1.4 M⊕.', dayYear: '130 días.', atmosphereTemp: 'Templada.', color: '#44ff88', unlocked: false, funFact: '¡Primer exoplaneta del tamaño de la Tierra en zona habitable!', desc: 'Mundo rocoso exterior.' }
];

// --- SISTEMA DE MISIONES GUIADAS ---
const quests = [
  { title: 'MISIÓN 1: SISTEMA SOLAR', targetSystem: 'solar', desc: 'Descubre todos los planetas, lunas y el Sol del Sistema Solar.' },
  { title: 'MISIÓN 2: ALFA CENTAURI', targetSystem: 'alpha-centauri', desc: 'Sigue la flecha guía hacia el Sector Alfa Centauri y descubre sus astros.' },
  { title: 'MISIÓN 3: ESTRELLA DE BARNARD', targetSystem: 'barnard', desc: 'Viaja hacia el Sector de la Estrella de Barnard en el espacio profundo.' },
  { title: 'MISIÓN 4: LUHMAN 16', targetSystem: 'luhman16', desc: 'Explora el tercer sistema más cercano, el sistema binario Luhman 16.' },
  { title: 'MISIÓN 5: KEPLER-186', targetSystem: 'kepler186', desc: 'Pilota tu nave hacia el remoto Sector Kepler-186.' },
  { title: 'MISIÓN 6: BETELGEUSE', targetSystem: 'betelgeuse', desc: 'Acércate al borde del monstruo estelar Betelgeuse.' },
  { title: 'MISIÓN FINAL: ¡LOGRADO!', targetSystem: 'done', desc: '¡Lo has logrado... Has explorado y descubierto todo el universo conocido!' }
];
let currentQuestIndex = 0;

function updateQuestProgress() {
  const currentQ = quests[currentQuestIndex];
  if (!currentQ) return;

  if (currentQ.targetSystem !== 'done') {
    const sysItems = spaceData.filter(i => i.system === currentQ.targetSystem);
    const allUnlocked = sysItems.every(i => i.unlocked);
    if (allUnlocked && currentQuestIndex < quests.length - 1) {
      currentQuestIndex++;
      saveProgress();
      showToast(`🎯 ¡MISIÓN CUMPLIDA! NUEVO OBJETIVO DESBLOQUEADO 🎯`, true);
    }
  }

  const qTitle = document.getElementById('quest-title');
  const qDesc = document.getElementById('quest-desc');
  const btnQ = document.getElementById('btn-quest');

  const nextQ = quests[currentQuestIndex];
  qTitle.innerText = `🎯 ${nextQ.title}`;
  qDesc.innerText = nextQ.desc;
  btnQ.innerText = nextQ.title;
}

// --- ZONAS DE SISTEMAS (MUCHO MÁS AMPLIAS EN DISTANCIA) ---
const SOLAR_BOUNDARY = 1580; 
const ALPHA_SECTOR = { x: 2700, y: -2100, width: 1200, height: 1200 };
const BARNARD_SECTOR = { x: 2700, y: 2000, width: 1200, height: 1200 };
const LUHMAN_SECTOR  = { x: -3100, y: 600, width: 1200, height: 1200 };
const BETELGEUSE_SECTOR = { x: -3100, y: -2100, width: 1200, height: 1200 };
const KEPLER_SECTOR = { x: -3200, y: 2000, width: 1200, height: 1200 };

let selectedAstro = null, currentPediaAstro = null;
let canvas, ctx, camera = { x: 0, y: 0, zoom: 0.65 }, followShip = true, isDragging = false, hasDragged = false, previousMousePosition = { x: 0, y: 0 }, animationFrameId = null;

let isLaunching = false;
let launchTimer = 0;

const ship = { x: 230, y: 0, vx: 0, vy: 0, angle: -Math.PI / 2, speed: 0.32, friction: 0.94, radius: 12, thrusting: false };
const keys = { w: false, a: false, s: false, d: false };

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === ' ' && document.activeElement.tagName !== 'INPUT') e.preventDefault();
  if (k in keys) keys[k] = true;
});
window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k in keys) keys[k] = false;
});

// Cinturón de asteroides
let asteroids = [];
function generateAsteroids() {
  asteroids = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2;
    const dist = 500 + Math.random() * 60;
    return { baseDist: dist, angle: angle, speed: 0.002 + Math.random() * 0.0015, size: 3 + Math.random() * 3, rotAngle: Math.random() * Math.PI * 2 };
  });
}

// --- METEOROS EN EL ESPACIO PROFUNDO ---
let meteors = [];
let meteorExplosions = [];

function isPointInsideAnySystem(px, py, margin = 35) {
  if (Math.hypot(px, py) < SOLAR_BOUNDARY + margin) return 'solar';
  const sectors = [
    { name: 'alpha', rect: ALPHA_SECTOR },
    { name: 'barnard', rect: BARNARD_SECTOR },
    { name: 'luhman', rect: LUHMAN_SECTOR },
    { name: 'betelgeuse', rect: BETELGEUSE_SECTOR },
    { name: 'kepler', rect: KEPLER_SECTOR }
  ];
  for (const s of sectors) {
    if (px >= s.rect.x - margin && px <= s.rect.x + s.rect.width + margin && py >= s.rect.y - margin && py <= s.rect.y + s.rect.height + margin) {
      return s.name;
    }
  }
  return null;
}

function createSingleMeteor() {
  let mx = 0, my = 0, attempts = 0;
  do {
    mx = (Math.random() - 0.5) * 7800;
    my = (Math.random() - 0.5) * 6200;
    attempts++;
  } while (isPointInsideAnySystem(mx, my, 120) !== null && attempts < 60);

  const angle = Math.random() * Math.PI * 2;
  const speed = 1.5 + Math.random() * 2.0;
  return { x: mx, y: my, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, size: 4 + Math.random() * 5, rot: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.08, trail: [] };
}

function initMeteors() {
  meteors = Array.from({ length: 65 }, () => createSingleMeteor());
  meteorExplosions = [];
}

function spawnMeteorExplosion(x, y) {
  const particles = Array.from({ length: 14 }, () => {
    const a = Math.random() * Math.PI * 2;
    const spd = 1 + Math.random() * 3.5;
    return { x: x, y: y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 25 + Math.floor(Math.random() * 15), color: Math.random() > 0.4 ? '#ff6600' : '#ffff00' };
  });
  meteorExplosions.push(...particles);
}

function showScreen(screenId) {
  synth.playClick();
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  document.getElementById(screenId).classList.remove('hidden');

  if (screenId === 'game-screen') {
    initSpaceCanvas();
    startLaunchSequence();
  } else {
    isLaunching = false;
    closeScaleComparator();
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    if (screenId === 'pedia-screen') renderPedia();
  }
}

document.getElementById('btn-pedia').addEventListener('click', () => showScreen('pedia-screen'));
document.getElementById('btn-game').addEventListener('click', () => showScreen('game-screen'));
document.getElementById('btn-pedia-back').addEventListener('click', () => showScreen('main-menu'));
document.getElementById('btn-game-back').addEventListener('click', () => showScreen('main-menu'));

// --- TOASTS ---
let toastTimeout = null;
function hideToast() {
  const toast = document.getElementById('toast-notification');
  if (toastTimeout) { clearTimeout(toastTimeout); toastTimeout = null; }
  toast.classList.add('hidden');
}
function showToast(message, playSound = true) {
  const toast = document.getElementById('toast-notification'), toastMsg = document.getElementById('toast-message');
  if (toastTimeout) { clearTimeout(toastTimeout); toast.classList.add('hidden'); }
  toastMsg.innerText = message; toast.classList.remove('hidden');
  if (playSound) synth.playSuccess();
  toastTimeout = setTimeout(() => hideToast(), 2500);
}
document.getElementById('btn-close-toast').addEventListener('click', (e) => { e.stopPropagation(); synth.playClick(); hideToast(); });

// --- SPACE-PEDIA ---
function renderPedia() {
  const grid = document.getElementById('pedia-grid');
  grid.innerHTML = '';
  const searchInput = document.getElementById('pedia-search').value.toLowerCase();
  spaceData.forEach(item => {
    if (searchInput && !item.name.toLowerCase().includes(searchInput)) return;
    const card = document.createElement('div');
    if (item.unlocked) {
      card.className = `pedia-card`;
      card.innerHTML = `<div class="planet-avatar" style="background: ${item.color};"></div><span>${item.name}</span>`;
      card.addEventListener('click', () => selectAstroPedia(item));
    } else {
      card.className = 'pedia-card locked-card';
      card.innerHTML = `<div class="question-mark">?</div><span>¿???</span>`;
      card.addEventListener('click', () => { synth.playClick(); alert('¡Explora el espacio y acércate a este astro para descubrirlo!'); });
    }
    grid.appendChild(card);
  });
}

function updateCosmicCalculator() {
  if (!currentPediaAstro || currentPediaAstro.type === 'history' || currentPediaAstro.type === 'belt') return;
  const weightInput = parseFloat(document.getElementById('calc-weight').value);
  const ageInput = parseFloat(document.getElementById('calc-age').value);
  const resultDiv = document.getElementById('calc-result');
  let lines = [];
  if (!isNaN(weightInput) && weightInput > 0) lines.push(`⚖️ Tu peso en <strong>${currentPediaAstro.name}</strong> sería: <strong>${(weightInput * currentPediaAstro.gravity).toFixed(2)} kg</strong>`);
  if (!isNaN(ageInput) && ageInput > 0) {
    const astroYears = (ageInput * 365.25) / currentPediaAstro.earthDaysPerYear;
    lines.push(`🎂 Tendrías <strong>${astroYears >= 1 ? astroYears.toFixed(2) : astroYears.toFixed(4)} años</strong> de ${currentPediaAstro.name}`);
  }
  resultDiv.innerHTML = lines.length === 0 ? 'Ingresa tu peso o edad para calcular en este astro.' : lines.join('<br>');
}

document.getElementById('calc-weight').addEventListener('input', updateCosmicCalculator);
document.getElementById('calc-age').addEventListener('input', updateCosmicCalculator);

function selectAstroPedia(item) {
  synth.playClick();
  currentPediaAstro = item;
  const detail = document.getElementById('pedia-detail');
  detail.classList.remove('hidden'); detail.scrollTop = 0;
  document.getElementById('detail-title').innerText = item.name;
  document.getElementById('detail-type').innerText = `${item.systemLabel} • ${item.category}`;
  document.getElementById('detail-desc').innerText = item.desc;
  const statsBox = detail.querySelector('.stats-box'), calcBox = document.getElementById('cosmic-calc-box');
  if (item.type === 'history' || item.type === 'belt') {
    statsBox.innerHTML = `<p><strong>📍 Ubicación:</strong> ${item.location}</p><p><strong>💡 Información:</strong> ${item.funFact}</p>`;
    calcBox.style.display = 'none';
  } else {
    calcBox.style.display = 'block';
    statsBox.innerHTML = `<p><strong>📍 Ubicación:</strong> ${item.location}</p><p><strong>⚖️ Tamaño y Masa:</strong> ${item.sizeMass}</p><p><strong>⏳ El Día y el Año:</strong> ${item.dayYear}</p><p><strong>🌡️ Atmósfera y Temperatura:</strong> ${item.atmosphereTemp}</p>`;
    updateCosmicCalculator();
  }
  document.getElementById('detail-pixel-art').style.background = item.color;
}

document.getElementById('pedia-search').addEventListener('input', renderPedia);

function updateIdleHUD() {
  if (selectedAstro || isLaunching) return;
  document.getElementById('hud-name').innerText = 'PILOTA TU NAVE (W-A-S-D)';
  document.getElementById('hud-info').innerText = 'Acércate a los mundos desconocidos para descubrirlos.';
}

// --- COMPARADOR DE ESCALAS VISUAL ---
function drawPixelCircle(c, cx, cy, r, fillColor, borderColor = '#ffffff') {
  const step = r > 12 ? 3 : 2;
  c.fillStyle = fillColor;
  for (let y = -r; y <= r; y += step) {
    for (let x = -r; x <= r; x += step) {
      if (x * x + y * y <= r * r) {
        c.fillRect(Math.round(cx + x), Math.round(cy + y), step, step);
      }
    }
  }
  c.beginPath();
  c.arc(cx, cy, r, 0, Math.PI * 2);
  c.strokeStyle = borderColor;
  c.lineWidth = 1.5;
  c.stroke();
}

function openScaleComparator(item) {
  const card = document.getElementById('scale-comparator');
  const title = document.getElementById('scale-title');
  const ratioText = document.getElementById('scale-ratio-text');
  const sc = document.getElementById('scale-canvas');
  const sctx = sc.getContext('2d');

  title.innerText = `📏 ESCALA: TIERRA VS ${item.name}`;
  sctx.clearRect(0, 0, sc.width, sc.height);

  sctx.fillStyle = '#334455';
  for (let i = 0; i < 18; i++) {
    sctx.fillRect((i * 37) % sc.width, (i * 53) % sc.height, 2, 2);
  }

  const targetD = item.diameterKm || EARTH_DIAMETER_KM;
  const ratio = targetD / EARTH_DIAMETER_KM;
  const maxR = 38;
  let earthR, targetR;

  if (ratio >= 1) {
    targetR = maxR;
    earthR = Math.max(2, maxR / ratio);
  } else {
    earthR = maxR;
    targetR = Math.max(2, maxR * ratio);
  }

  drawPixelCircle(sctx, 68, 56, earthR, '#00ffff', '#ffffff');
  sctx.fillStyle = '#00ffff';
  sctx.font = '7px "Press Start 2P", cursive';
  sctx.textAlign = 'center';
  sctx.fillText('TIERRA', 68, 110);

  drawPixelCircle(sctx, 192, 56, targetR, item.color, '#ffff00');
  sctx.fillStyle = '#ffff00';
  sctx.fillText(item.name.slice(0, 12), 192, 110);

  if (item.id === 'earth') {
    ratioText.innerText = `Diámetro: 12,742 km (Referencia 1.0x)`;
  } else if (ratio > 1) {
    ratioText.innerText = `${item.name} es ~${ratio >= 100 ? Math.round(ratio).toLocaleString() : ratio.toFixed(2)}x más grande que la Tierra.`;
  } else {
    ratioText.innerText = `${item.name} es ${(ratio * 100).toFixed(2)}% del tamaño de la Tierra.`;
  }

  card.classList.remove('hidden');
}

function closeScaleComparator() {
  document.getElementById('scale-comparator').classList.add('hidden');
}
document.getElementById('btn-close-scale').addEventListener('click', () => {
  synth.playClick();
  closeScaleComparator();
});

// --- POSICIONES DE ASTROS Y MOVIMIENTO ORBITAL (EXCEPTO BETELGEUSE) ---
function updateAstroPositions(advanceAngle = true) {
  spaceData.forEach(item => {
    if (item.id === 'betelgeuse') {
      item.posX = BETELGEUSE_SECTOR.x + BETELGEUSE_SECTOR.width / 2;
      item.posY = BETELGEUSE_SECTOR.y + BETELGEUSE_SECTOR.height / 2;
      return;
    }

    if (item.system === 'solar') {
      if (item.id === 'pluto') {
        if (advanceAngle) item.angle += 0.00045;
        const semiMajor = 1450, semiMinor = 920, focusOffset = -350;
        item.posX = focusOffset + semiMajor * Math.cos(item.angle);
        item.posY = semiMinor * Math.sin(item.angle);
      } else {
        if (advanceAngle) item.angle += 0.0012 * (45 / (item.orbitRadius || 60));
        item.posX = Math.cos(item.angle) * item.orbitRadius;
        item.posY = Math.sin(item.angle) * item.orbitRadius;
      }
    } else if (item.system === 'alpha-centauri') {
      const cx = ALPHA_SECTOR.x + ALPHA_SECTOR.width / 2;
      const cy = ALPHA_SECTOR.y + ALPHA_SECTOR.height / 2;
      if (advanceAngle) item.angle += 0.001;
      if (item.id === 'alpha-centauri-a') {
        item.posX = cx + Math.cos(item.angle) * 75;
        item.posY = cy + Math.sin(item.angle) * 75;
      } else if (item.id === 'alpha-centauri-b') {
        item.posX = cx + Math.cos(item.angle + Math.PI) * 90;
        item.posY = cy + Math.sin(item.angle + Math.PI) * 90;
      } else if (item.id === 'proxima-centauri') {
        item.posX = cx + Math.cos(item.angle * 0.35) * 420;
        item.posY = cy + Math.sin(item.angle * 0.35) * 420;
      } else if (item.id === 'proxima-b') {
        const px = cx + Math.cos(item.angle * 0.35) * 420;
        const py = cy + Math.sin(item.angle * 0.35) * 420;
        item.posX = px + Math.cos(item.angle * 3.5) * 60;
        item.posY = py + Math.sin(item.angle * 3.5) * 60;
      }
    } else if (item.system === 'barnard') {
      const cx = BARNARD_SECTOR.x + BARNARD_SECTOR.width / 2;
      const cy = BARNARD_SECTOR.y + BARNARD_SECTOR.height / 2;
      if (item.id === 'barnard-star') { item.posX = cx; item.posY = cy; }
      else {
        const bIdx = ['barnard-b', 'barnard-c', 'barnard-d', 'barnard-e'].indexOf(item.id);
        const bDist = 120 + bIdx * 85;
        if (advanceAngle) item.angle += 0.002;
        item.posX = cx + Math.cos(item.angle + bIdx) * bDist;
        item.posY = cy + Math.sin(item.angle + bIdx) * bDist;
      }
    } else if (item.system === 'luhman16') {
      const cx = LUHMAN_SECTOR.x + LUHMAN_SECTOR.width / 2;
      const cy = LUHMAN_SECTOR.y + LUHMAN_SECTOR.height / 2;
      if (advanceAngle) item.angle += 0.0015;
      if (item.id === 'luhman-16a') {
        item.posX = cx + Math.cos(item.angle) * 80;
        item.posY = cy + Math.sin(item.angle) * 80;
      } else if (item.id === 'luhman-16b') {
        item.posX = cx + Math.cos(item.angle + Math.PI) * 80;
        item.posY = cy + Math.sin(item.angle + Math.PI) * 80;
      }
    } else if (item.system === 'kepler186') {
      const cx = KEPLER_SECTOR.x + KEPLER_SECTOR.width / 2;
      const cy = KEPLER_SECTOR.y + KEPLER_SECTOR.height / 2;
      if (item.id === 'kepler-186-star') { item.posX = cx; item.posY = cy; }
      else {
        const kIdx = ['kepler-186b', 'kepler-186c', 'kepler-186d', 'kepler-186e', 'kepler-186f'].indexOf(item.id);
        const kDist = 110 + kIdx * 80;
        if (advanceAngle) item.angle += 0.0015;
        item.posX = cx + Math.cos(item.angle + kIdx * 0.8) * kDist;
        item.posY = cy + Math.sin(item.angle + kIdx * 0.8) * kDist;
      }
    }
  });
}

// --- SALIDA DESDE LA TIERRA ---
function startLaunchSequence() {
  isLaunching = true;
  launchTimer = 24;
  followShip = true;
  camera.zoom = 1.3;
  selectedAstro = null;
  closeScaleComparator();

  const btn = document.getElementById('btn-follow-ship');
  btn.innerText = '🛸 SEGUIR NAVE: ON';
  btn.classList.add('active-toggle');

  const earth = spaceData.find(i => i.id === 'earth');
  if (earth && earth.posX !== undefined) {
    ship.x = earth.posX;
    ship.y = earth.posY;
  } else {
    ship.x = 230;
    ship.y = 0;
  }

  ship.vx = 0;
  ship.vy = -0.9;
  ship.angle = -Math.PI / 2;
  camera.x = -ship.x * camera.zoom;
  camera.y = -ship.y * camera.zoom;

  document.getElementById('hud-name').innerText = '🚀 [DESPEGUE] SALIENDO DE LA TIERRA';
  document.getElementById('hud-info').innerText = 'Iniciando navegación espacial...';
  showToast('🚀 ¡DESPEGANDO DESDE LA TIERRA! 🌍', false);
}

// --- CANVAS PRINCIPAL ---
function initSpaceCanvas() {
  canvas = document.getElementById('space-canvas'); ctx = canvas.getContext('2d');
  canvas.width = canvas.parentElement.clientWidth; canvas.height = canvas.parentElement.clientHeight;

  const orbits = [0, 95, 175, 245, 295, 370, 400, 425, 540, 720, 910, 990, 1120, 1310, 1450, 75, 90, 420, 60, 120, 1, 80, 80, 1, 1, 110, 190, 270, 350, 430, 1];
  const sizes = [38, 6, 9, 11, 3, 8, 2, 2, 3, 24, 20, 11, 14, 17, 14, 20, 16, 13, 6, 26, 24, 1, 52, 16, 12, 12, 13, 12, 1];

  spaceData.forEach((item, idx) => {
    if (item.orbitRadius === undefined) {
      item.orbitRadius = orbits[idx] || 40;
      item.size = sizes[idx] || 10;
      item.angle = Math.random() * Math.PI * 2;
    }
  });

  updateAstroPositions(false);
  if (asteroids.length === 0) generateAsteroids();
  if (meteors.length === 0) initMeteors();

  canvas.onmousedown = (e) => { isDragging = true; hasDragged = false; previousMousePosition = { x: e.clientX, y: e.clientY }; };
  canvas.onmousemove = (e) => {
    if (!isDragging || isLaunching) return;
    const deltaX = e.clientX - previousMousePosition.x, deltaY = e.clientY - previousMousePosition.y;
    if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
      hasDragged = true;
      if (followShip) { followShip = false; const btn = document.getElementById('btn-follow-ship'); btn.innerText = '🛸 SEGUIR NAVE: OFF'; btn.classList.remove('active-toggle'); }
    }
    camera.x += deltaX; camera.y += deltaY; previousMousePosition = { x: e.clientX, y: e.clientY };
  };
  canvas.onmouseup = () => isDragging = false;
  canvas.onmouseleave = () => isDragging = false;

  canvas.onclick = (e) => {
    if (hasDragged || isLaunching) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - canvas.width / 2 - camera.x) / camera.zoom;
    const mouseY = (e.clientY - rect.top - canvas.height / 2 - camera.y) / camera.zoom;
    let clickedItem = null;
    spaceData.forEach(item => {
      if (Math.hypot(mouseX - (item.posX || 0), mouseY - (item.posY || 0)) < item.size + 14) clickedItem = item;
    });

    if (clickedItem) {
      synth.playClick();
      if (clickedItem.unlocked) {
        selectedAstro = clickedItem;
        document.getElementById('hud-name').innerText = `✨ ${clickedItem.name} (${clickedItem.systemLabel})`;
        document.getElementById('hud-info').innerText = `DATO CURIOSO: ${clickedItem.funFact}`;
        openScaleComparator(clickedItem);
      } else {
        closeScaleComparator();
        document.getElementById('hud-name').innerText = `❓ OBJETO DESCONOCIDO`;
        document.getElementById('hud-info').innerText = `Pilota tu nave y acércate para descubrir este mundo.`;
      }
    } else {
      selectedAstro = null;
      closeScaleComparator();
      updateIdleHUD();
    }
  };

  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  gameLoop();
}

document.getElementById('btn-follow-ship').addEventListener('click', (e) => {
  synth.playClick(); followShip = !followShip;
  e.target.innerText = followShip ? '🛸 SEGUIR NAVE: ON' : '🛸 SEGUIR NAVE: OFF';
  e.target.classList.toggle('active-toggle', followShip);
});
document.getElementById('btn-zoom-in').addEventListener('click', () => { camera.zoom = Math.min(camera.zoom * 1.25, 4); });
document.getElementById('btn-zoom-out').addEventListener('click', () => { camera.zoom = Math.max(camera.zoom / 1.25, 0.22); });
document.getElementById('btn-reset-view').addEventListener('click', () => { startLaunchSequence(); });

// --- ACTUALIZACIÓN DE METEOROS ---
function updateMeteors() {
  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i];
    m.trail.push({ x: m.x, y: m.y });
    if (m.trail.length > 8) m.trail.shift();

    const nextX = m.x + m.vx;
    const nextY = m.y + m.vy;
    m.rot += m.rotSpeed;

    const hitSystem = isPointInsideAnySystem(nextX, nextY, m.size + 15);

    if (hitSystem === 'betelgeuse') {
      spawnMeteorExplosion(m.x, m.y);
      if (Math.hypot(ship.x - m.x, ship.y - m.y) < 900) synth.playExplosion();
      meteors[i] = createSingleMeteor();
      continue;
    } else if (hitSystem === 'solar') {
      const normAngle = Math.atan2(m.y, m.x);
      const speed = Math.hypot(m.vx, m.vy);
      m.vx = Math.cos(normAngle) * speed;
      m.vy = Math.sin(normAngle) * speed;
      m.x += m.vx * 2; m.y += m.vy * 2;
      continue;
    } else if (hitSystem !== null) {
      const rectMap = { alpha: ALPHA_SECTOR, barnard: BARNARD_SECTOR, luhman: LUHMAN_SECTOR, kepler: KEPLER_SECTOR };
      const r = rectMap[hitSystem];
      if (r) {
        if (m.x < r.x || m.x > r.x + r.width) m.vx *= -1;
        if (m.y < r.y || m.y > r.y + r.height) m.vy *= -1;
        m.x += m.vx * 2; m.y += m.vy * 2;
        continue;
      }
    }

    m.x = nextX; m.y = nextY;
    if (m.x < -3800 || m.x > 3800) m.vx *= -1;
    if (m.y < -3000 || m.y > 3000) m.vy *= -1;

    if (!isLaunching && Math.hypot(ship.x - m.x, ship.y - m.y) < ship.radius + m.size) {
      const pushAngle = Math.atan2(ship.y - m.y, ship.x - m.x);
      ship.vx = Math.cos(pushAngle) * 4.5;
      ship.vy = Math.sin(pushAngle) * 4.5;
      synth.playBump();
    }
  }

  for (let i = meteorExplosions.length - 1; i >= 0; i--) {
    const p = meteorExplosions[i];
    p.x += p.vx; p.y += p.vy; p.life--;
    if (p.life <= 0) meteorExplosions.splice(i, 1);
  }
}

// --- BUCLE DE JUEGO Y DESCUBRIMIENTO POR PROXIMIDAD ---
function updateShipAndAsteroids() {
  updateMeteors();

  if (isLaunching) {
    ship.thrusting = true;
    ship.vy -= 0.035;
    ship.y += ship.vy;
    camera.zoom += (0.65 - camera.zoom) * 0.05;
    camera.x += (-ship.x * camera.zoom - camera.x) * 0.16;
    camera.y += (-ship.y * camera.zoom - camera.y) * 0.16;
    launchTimer--;

    if (launchTimer <= 0) {
      isLaunching = false;
      ship.vy *= 0.25;
      showToast('🕹️ ¡DESPEGUE COMPLETADO! PILOTA CON [W-A-S-D] 🚀', true);
      updateIdleHUD();
    }
    return;
  }

  let moveX = 0, moveY = 0;
  if (keys.w) moveY -= 1; if (keys.s) moveY += 1; if (keys.a) moveX -= 1; if (keys.d) moveX += 1;
  ship.thrusting = (moveX !== 0 || moveY !== 0);
  if (ship.thrusting) {
    const length = Math.hypot(moveX, moveY);
    moveX /= length; moveY /= length;
    ship.vx += moveX * ship.speed; ship.vy += moveY * ship.speed;
    ship.angle = Math.atan2(moveY, moveX);
  }

  ship.x += ship.vx; ship.y += ship.vy; ship.vx *= ship.friction; ship.vy *= ship.friction;
  ship.x = Math.max(-3700, Math.min(3700, ship.x)); ship.y = Math.max(-2900, Math.min(2900, ship.y));

  if (followShip) {
    camera.x += (-ship.x * camera.zoom - camera.x) * 0.1;
    camera.y += (-ship.y * camera.zoom - camera.y) * 0.1;
  }

  asteroids.forEach(ast => {
    ast.angle += ast.speed;
    ast.rotAngle += 0.02;
    ast.x = Math.cos(ast.angle) * ast.baseDist;
    ast.y = Math.sin(ast.angle) * ast.baseDist;
    if (Math.hypot(ship.x - ast.x, ship.y - ast.y) < ship.radius + ast.size) {
      const pushAngle = Math.atan2(ship.y - ast.y, ship.x - ast.x);
      ship.vx = Math.cos(pushAngle) * 3.5; ship.vy = Math.sin(pushAngle) * 3.5;
      synth.playBump();
    }
  });

  // Verificar descubrimiento por proximidad de la nave
  spaceData.forEach(item => {
    const dist = Math.hypot(ship.x - (item.posX || 0), ship.y - (item.posY || 0));
    if (dist < item.size + 45) {
      if (!item.unlocked) {
        item.unlocked = true;
        saveProgress();
        showToast(`✨ ¡NUEVO MUNDO DESCUBIERTO: ${item.name}! ✨`, true);
        updateQuestProgress();
      }
    }
  });

  let nearAstro = null;
  spaceData.forEach(item => {
    if (Math.hypot(ship.x - (item.posX || 0), ship.y - (item.posY || 0)) < item.size + 45) {
      nearAstro = item;
    }
  });

  if (nearAstro && nearAstro.unlocked) {
    document.getElementById('hud-name').innerText = `✨ ${nearAstro.name} (${nearAstro.systemLabel})`;
    document.getElementById('hud-info').innerText = `DATO: ${nearAstro.funFact} | Haz clic para comparar escala.`;
  } else if (nearAstro && !nearAstro.unlocked) {
    document.getElementById('hud-name').innerText = `❓ OBJETO DESCONOCIDO`;
    document.getElementById('hud-info').innerText = `¡Estás muy cerca! Descubriendo coordenadas...`;
  } else {
    if (!selectedAstro) updateIdleHUD();
  }
}

// --- RENDERIZADO GRÁFICO ---
function drawShip() {
  ctx.save(); ctx.translate(ship.x, ship.y); ctx.rotate(ship.angle);

  if (ship.thrusting) {
    const flameLen = isLaunching ? 28 + Math.random() * 10 : 22 + Math.random() * 8;
    ctx.beginPath(); ctx.moveTo(-10, -5); ctx.lineTo(-flameLen, 0); ctx.lineTo(-10, 5);
    ctx.fillStyle = isLaunching ? '#ffaa00' : '#ffffff'; ctx.fill();
  }

  ctx.fillStyle = '#cccccc';
  ctx.fillRect(-10, -5, 20, 10);
  ctx.strokeStyle = '#000000';
  ctx.strokeRect(-10, -5, 20, 10);

  ctx.beginPath();
  ctx.moveTo(6, 0); ctx.lineTo(-6, -14); ctx.lineTo(-10, -14); ctx.lineTo(-4, 0);
  ctx.closePath(); ctx.fillStyle = '#555555'; ctx.fill();

  ctx.beginPath();
  ctx.moveTo(6, 0); ctx.lineTo(-6, 14); ctx.lineTo(-10, 14); ctx.lineTo(-4, 0);
  ctx.closePath(); ctx.fillStyle = '#555555'; ctx.fill();

  ctx.fillStyle = '#000000';
  ctx.fillRect(4, -2, 6, 4);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-10, -8, 4, 3);

  ctx.restore();
}

function drawAsteroids() {
  asteroids.forEach(ast => {
    ctx.save(); ctx.translate(ast.x, ast.y); ctx.rotate(ast.rotAngle);
    ctx.fillStyle = '#888888'; ctx.strokeStyle = '#333333'; ctx.lineWidth = 1;
    ctx.fillRect(-ast.size, -ast.size, ast.size * 2, ast.size * 2);
    ctx.strokeRect(-ast.size, -ast.size, ast.size * 2, ast.size * 2);
    ctx.restore();
  });
}

function drawMeteors() {
  meteors.forEach(m => {
    m.trail.forEach((t, idx) => {
      const alpha = (idx + 1) / m.trail.length;
      ctx.fillStyle = idx % 2 === 0 ? `rgba(255, 102, 0, ${alpha * 0.6})` : `rgba(255, 220, 0, ${alpha * 0.5})`;
      const s = m.size * alpha * 0.9;
      ctx.fillRect(t.x - s / 2, t.y - s / 2, s, s);
    });

    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.rot);
    ctx.fillStyle = '#aa5522';
    ctx.strokeStyle = '#ff9944';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-m.size, -m.size, m.size * 2, m.size * 2);
    ctx.strokeRect(-m.size, -m.size, m.size * 2, m.size * 2);
    ctx.restore();
  });

  meteorExplosions.forEach(p => {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  });
}

function drawOrbit(x, y, radius, color) {
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
}

function drawPlutoEllipse(x, y, a, b, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
  ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2 + camera.x, canvas.height / 2 + camera.y);
  ctx.scale(camera.zoom, camera.zoom);

  // Órbitas del Sistema Solar
  drawOrbit(0, 0, SOLAR_BOUNDARY, 'rgba(0, 255, 255, 0.06)');
  drawOrbit(0, 0, 95, 'rgba(255,255,255,0.15)');
  drawOrbit(0, 0, 175, 'rgba(255,255,255,0.15)');
  drawOrbit(0, 0, 245, 'rgba(0,255,255,0.25)');
  drawOrbit(0, 0, 295, 'rgba(0,255,255,0.2)');
  drawOrbit(0, 0, 370, 'rgba(255,68,34,0.2)');
  drawOrbit(0, 0, 400, 'rgba(255,68,34,0.15)');
  drawOrbit(0, 0, 425, 'rgba(255,68,34,0.15)');

  // Cinturón de asteroides
  ctx.beginPath(); ctx.arc(0, 0, 540, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(136,136,136,0.25)'; ctx.lineWidth = 22; ctx.setLineDash([2, 8]); ctx.stroke(); ctx.setLineDash([]);

  drawOrbit(0, 0, 720, 'rgba(255,153,68,0.25)');
  drawOrbit(0, 0, 910, 'rgba(230,194,128,0.25)');
  drawOrbit(0, 0, 990, 'rgba(221,170,68,0.2)');
  drawOrbit(0, 0, 1120, 'rgba(102,255,255,0.2)');
  drawOrbit(0, 0, 1310, 'rgba(51,102,255,0.2)');
  drawPlutoEllipse(-350, 0, 1450, 920, 'rgba(204,153,102,0.3)');

  // Órbitas de los sistemas estelares lejanos
  const acx = ALPHA_SECTOR.x + ALPHA_SECTOR.width / 2;
  const acy = ALPHA_SECTOR.y + ALPHA_SECTOR.height / 2;
  drawOrbit(acx, acy, 75, 'rgba(255,244,204,0.25)');
  drawOrbit(acx, acy, 90, 'rgba(255,187,68,0.25)');
  drawOrbit(acx, acy, 420, 'rgba(255,34,34,0.2)');

  const bcx = BARNARD_SECTOR.x + BARNARD_SECTOR.width / 2;
  const bcy = BARNARD_SECTOR.y + BARNARD_SECTOR.height / 2;
  [120, 205, 290, 375].forEach(r => drawOrbit(bcx, bcy, r, 'rgba(0,255,204,0.2)'));

  const lcx = LUHMAN_SECTOR.x + LUHMAN_SECTOR.width / 2;
  const lcy = LUHMAN_SECTOR.y + LUHMAN_SECTOR.height / 2;
  drawOrbit(lcx, lcy, 80, 'rgba(204,68,170,0.3)');

  const betcx = BETELGEUSE_SECTOR.x + BETELGEUSE_SECTOR.width / 2;
  const betcy = BETELGEUSE_SECTOR.y + BETELGEUSE_SECTOR.height / 2;
  drawOrbit(betcx, betcy, 130, 'rgba(255,102,0,0.25)');

  const kcx = KEPLER_SECTOR.x + KEPLER_SECTOR.width / 2;
  const kcy = KEPLER_SECTOR.y + KEPLER_SECTOR.height / 2;
  [110, 190, 270, 350, 430].forEach(r => drawOrbit(kcx, kcy, r, 'rgba(68,255,136,0.2)'));

  // --- FLECHA GUÍA HACIA EL SIGUIENTE SISTEMA DE LA MISIÓN ---
  const currentQ = quests[currentQuestIndex];
  if (currentQ && currentQ.targetSystem !== 'done') {
    let targetX = 0, targetY = 0;
    if (currentQ.targetSystem === 'solar') { targetX = 0; targetY = 0; }
    else if (currentQ.targetSystem === 'alpha-centauri') { targetX = acx; targetY = acy; }
    else if (currentQ.targetSystem === 'barnard') { targetX = bcx; targetY = bcy; }
    else if (currentQ.targetSystem === 'luhman16') { targetX = lcx; targetY = lcy; }
    else if (currentQ.targetSystem === 'kepler186') { targetX = kcx; targetY = kcy; }
    else if (currentQ.targetSystem === 'betelgeuse') { targetX = betcx; targetY = betcy; }

    const angleToTarget = Math.atan2(targetY - ship.y, targetX - ship.x);
    const arrowDist = 70;
    const ax = ship.x + Math.cos(angleToTarget) * arrowDist;
    const ay = ship.y + Math.sin(angleToTarget) * arrowDist;

    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(angleToTarget);
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-8, -7);
    ctx.lineTo(-8, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Actualizar y dibujar astros
  updateAstroPositions(true);

  spaceData.forEach(item => {
    ctx.beginPath(); ctx.arc(item.posX, item.posY, item.size, 0, Math.PI * 2);
    ctx.fillStyle = item.unlocked ? item.color : '#222233'; ctx.fill();
    ctx.lineWidth = selectedAstro === item ? 3 : 1;
    ctx.strokeStyle = selectedAstro === item ? '#ffffff' : (item.unlocked ? '#000000' : '#ff00ff');
    ctx.stroke();

    ctx.font = '8px "Press Start 2P", cursive';
    ctx.fillStyle = item.unlocked ? '#ffffff' : '#ff00ff';
    ctx.textAlign = 'center';
    ctx.fillText(item.unlocked ? item.name : '???', item.posX, item.posY + item.size + 12);
  });

  drawAsteroids();
  drawMeteors();
  drawShip();
  ctx.restore();
}

function gameLoop() {
  updateShipAndAsteroids();
  render();
  animationFrameId = requestAnimationFrame(gameLoop);
}
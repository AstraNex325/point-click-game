// The Last Light — a point and click adventure.
// Mara, keeper of the Gull Rock lighthouse, must relight the beacon before the
// ship out in the storm reaches the rocks. One room, one lamp, one small chain:
//   brass key (desk drawer) -> oil can (locked cabinet) -> oil the lamp
//   -> matches (mantel) -> light the beacon -> the ending.
// Everything is drawn procedurally on canvas (no images, no libraries) and every
// sound is a WebAudio oscillator beep made in code. ?shot=start|play|end with
// &seed=N stages a fixed scene for screenshots; the same seed paints the same frame.

export const FIELD = { width: 1280, height: 720 };

/** mulberry32: the same seed gives the same dabs, stars and rain. */
function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FONT = 'Georgia, "Times New Roman", serif';
const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

const PAL = {
  ink: '#20242e',
  paper: '#f2e7c9',
  paperDim: '#d9cba6',
  gold: '#e8b64c',
  goldSoft: '#f5d98a',
  brass: '#b98a2e',
  wood: '#6b4a2b',
  woodDark: '#4a3018',
  woodLight: '#8a5f36',
  wall: '#c9b18c',
  wallDark: '#a98f66',
  coat: '#e8a91c',
  coatDark: '#b57f0e',
  sea: '#1d3a4d',
  seaDark: '#122634',
  skyNight: '#0e1a2e',
  beam: '#ffe9a8',
  hud: '#171a22',
  slot: '#2b2f3a',
  slotEdge: '#4a5060',
};

/* ------------------------------------------------------------------ items */

const ITEMS = {
  key: {
    name: 'Brass Key',
    blurb: 'Heavy, warm from the drawer. It fits the cabinet lock.',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = '#8a6414';
      ctx.fillStyle = '#e8b64c';
      ctx.lineWidth = s * 0.07;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.2, 0);
      ctx.lineTo(s * 0.48, 0);
      ctx.moveTo(s * 0.36, 0);
      ctx.lineTo(s * 0.36, s * 0.16);
      ctx.moveTo(s * 0.48, 0);
      ctx.lineTo(s * 0.48, s * 0.16);
      ctx.stroke();
      ctx.restore();
    },
  },
  oil: {
    name: 'Oil Can',
    blurb: 'Lamp oil, sloshing. Enough for one long night.',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#5a6b7a';
      ctx.strokeStyle = '#2e3a44';
      ctx.lineWidth = s * 0.05;
      ctx.beginPath();
      ctx.moveTo(-s * 0.28, s * 0.3);
      ctx.lineTo(-s * 0.28, -s * 0.05);
      ctx.quadraticCurveTo(-s * 0.28, -s * 0.28, 0, -s * 0.28);
      ctx.quadraticCurveTo(s * 0.28, -s * 0.28, s * 0.28, -s * 0.05);
      ctx.lineTo(s * 0.28, s * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.1, -s * 0.28);
      ctx.quadraticCurveTo(s * 0.42, -s * 0.34, s * 0.44, -s * 0.05);
      ctx.lineTo(s * 0.3, -s * 0.02);
      ctx.quadraticCurveTo(s * 0.3, -s * 0.2, s * 0.08, -s * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e8b64c';
      ctx.fillRect(-s * 0.08, -s * 0.4, s * 0.16, s * 0.14);
      ctx.restore();
    },
  },
  matches: {
    name: 'Matches',
    blurb: 'A box of matches, dry as tinder.',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#a03d2d';
      ctx.strokeStyle = '#6e2418';
      ctx.lineWidth = s * 0.05;
      ctx.fillRect(-s * 0.34, -s * 0.2, s * 0.68, s * 0.4);
      ctx.strokeRect(-s * 0.34, -s * 0.2, s * 0.68, s * 0.4);
      ctx.fillStyle = '#f2e7c9';
      ctx.fillRect(-s * 0.34, -s * 0.2, s * 0.68, s * 0.12);
      ctx.strokeStyle = '#e8b64c';
      ctx.lineWidth = s * 0.06;
      for (let i = 0; i < 3; i += 1) {
        const mx = -s * 0.18 + i * s * 0.18;
        ctx.beginPath();
        ctx.moveTo(mx, s * 0.05);
        ctx.lineTo(mx + s * 0.05, s * 0.18);
        ctx.stroke();
      }
      ctx.restore();
    },
  },
};

/* --------------------------------------------------------------- hotspots */

const HOTSPOTS = [
  { id: 'drawer', label: 'Desk drawer', x: 108, y: 412, w: 184, h: 62 },
  { id: 'window', label: 'Storm window', x: 88, y: 78, w: 236, h: 256 },
  { id: 'mara', label: 'Mara, the keeper', x: 392, y: 292, w: 100, h: 212 },
  { id: 'matchbox', label: 'Matchbox', x: 632, y: 142, w: 68, h: 30 },
  { id: 'lamp', label: 'The great lamp', x: 556, y: 282, w: 238, h: 142 },
  { id: 'chart', label: "Father's chart", x: 858, y: 98, w: 152, h: 152 },
  { id: 'cabinet', label: 'Locked cabinet', x: 1028, y: 168, w: 174, h: 336 },
];

const MARA_LINES = [
  'Mara: Keep moving, keeper. The night will not wait.',
  'Mara: Oil, then flame. That is the whole job.',
  'Mara: Father kept this light for forty years. I can keep it one more night.',
];

const DIALOGUE = {
  intro: 'Mara: Storm is coming, and the lamp is dark. The ship out there needs my light.',
  key: 'Mara: The brass key — the cabinet lock should take this.',
  drawerAgain: 'Mara: Just bills and old charts in there now.',
  locked: 'Mara: Locked tight. The key must be somewhere in this room.',
  oil: 'Mara: Lamp oil! Now the old girl can drink again.',
  lampDry: 'Mara: The lamp is dry as bone. She needs oil first.',
  lampOiled: 'Mara: The wick drinks it up. Now I need a flame.',
  lampReady: 'Mara: Oiled and ready. I need a flame — the matches on the mantel.',
  matches: 'Mara: Matches, dry as tinder. Good.',
  window: 'Mara: The ship is out there in the dark. She will be on the rocks by midnight without my light.',
  chart: "Mara: Father's chart of the rocks. He marked every one that ever took a ship.",
  lit: 'Mara: Burn, old girl. Burn bright.',
};

/* ------------------------------------------------------------------ state */

function freshState() {
  return {
    screen: 'title',
    inventory: [],
    selected: null,
    drawerOpen: false,
    cabinetOpen: false,
    lampOiled: false,
    lit: false,
    won: false,
    dialogue: null,
    dialogueUntil: 0,
    hover: null,
    focus: 0,
    clicks: 0,
    startedAt: 0,
    wonAt: 0,
    maraLine: 0,
    time: 0,
  };
}

/* ------------------------------------------------------------------ audio */

// Every sound is an oscillator beep made in code; nothing is loaded from disk.
let audioCtx = null;
function audio() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = AC ? new AC() : null;
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}
function tone(freq, start, dur, type = 'sine', vol = 0.12) {
  const ctx = audio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + dur + 0.02);
  } catch {
    // Sound is garnish; a blocked AudioContext never stops the game.
  }
}
const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
  pickup() { tone(880, 0, 0.1, 'sine', 0.12); tone(1318, 0.09, 0.14, 'sine', 0.12); },
  unlock() { tone(523, 0, 0.09, 'triangle', 0.1); tone(659, 0.08, 0.09, 'triangle', 0.1); tone(784, 0.16, 0.16, 'triangle', 0.1); },
  locked() { tone(160, 0, 0.16, 'square', 0.05); },
  pour() { tone(392, 0, 0.12, 'sine', 0.1); tone(330, 0.1, 0.18, 'sine', 0.1); },
  fanfare() {
    [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.22, 'triangle', 0.12));
  },
};

/* -------------------------------------------------------------- game logic */

const state = freshState();
let announce = () => {};
let onWin = () => {};

function say(text, seconds = 6) {
  state.dialogue = text;
  state.dialogueUntil = state.time + seconds;
  announce(text);
}

function has(id) {
  return state.inventory.includes(id);
}

function give(id) {
  if (has(id)) return;
  state.inventory.push(id);
  state.selected = id;
  sfx.pickup();
}

/** The one verb: what happens when the player clicks a hotspot. */
function activateHotspot(id) {
  if (state.screen !== 'play' || state.won) return;
  state.clicks += 1;
  switch (id) {
    case 'drawer': {
      if (!state.drawerOpen) {
        state.drawerOpen = true;
        give('key');
        say(DIALOGUE.key);
      } else {
        say(DIALOGUE.drawerAgain);
        sfx.click();
      }
      break;
    }
    case 'cabinet': {
      if (state.cabinetOpen) {
        say('Mara: Empty now, save for the smell of oil.');
        sfx.click();
      } else if (has('key')) {
        state.cabinetOpen = true;
        give('oil');
        say(DIALOGUE.oil);
        sfx.unlock();
      } else {
        say(DIALOGUE.locked);
        sfx.locked();
      }
      break;
    }
    case 'lamp': {
      if (state.lit) {
        say('Mara: She burns steady now. Look at her go.');
        sfx.click();
      } else if (!state.lampOiled) {
        if (has('oil')) {
          state.lampOiled = true;
          say(DIALOGUE.lampOiled);
          sfx.pour();
        } else {
          say(DIALOGUE.lampDry);
          sfx.locked();
        }
      } else if (has('matches')) {
        state.lit = true;
        state.won = true;
        state.wonAt = state.time;
        say(DIALOGUE.lit, 4);
        sfx.fanfare();
        onWin();
      } else {
        say(DIALOGUE.lampReady);
        sfx.click();
      }
      break;
    }
    case 'matchbox': {
      if (has('matches')) {
        say('Mara: I have the matches already.');
        sfx.click();
      } else {
        give('matches');
        say(DIALOGUE.matches);
      }
      break;
    }
    case 'window': {
      say(DIALOGUE.window);
      sfx.click();
      break;
    }
    case 'chart': {
      say(DIALOGUE.chart);
      sfx.click();
      break;
    }
    case 'mara': {
      say(MARA_LINES[state.maraLine % MARA_LINES.length]);
      state.maraLine += 1;
      sfx.click();
      break;
    }
    default:
      break;
  }
}

function startGame() {
  Object.assign(state, freshState());
  state.screen = 'play';
  state.startedAt = state.time;
  state.dialogue = DIALOGUE.intro;
  state.dialogueUntil = state.time + 8;
  announce(DIALOGUE.intro);
  sfx.pickup();
}

function restart() {
  Object.assign(state, freshState());
  state.screen = 'title';
}

/* --------------------------------------------------------------- renderer */

// Seeded decoration: stars, brush dabs, rain — built once per seed so a shot
// always paints the same frame.
let decor = null;
function buildDecor(seed) {
  const rnd = createRandom(seed);
  const stars = [];
  for (let i = 0; i < 90; i += 1) stars.push({ x: rnd() * 1280, y: rnd() * 300, r: 0.6 + rnd() * 1.6, a: 0.4 + rnd() * 0.6 });
  const dabs = [];
  for (let i = 0; i < 260; i += 1) {
    dabs.push({ x: 40 + rnd() * 1200, y: 50 + rnd() * 350, r: 6 + rnd() * 26, a: 0.02 + rnd() * 0.05, warm: rnd() > 0.5 });
  }
  const rain = [];
  for (let i = 0; i < 70; i += 1) rain.push({ x: rnd() * 1280, y: rnd() * 540, l: 10 + rnd() * 18, s: 420 + rnd() * 260 });
  const waves = [];
  for (let i = 0; i < 26; i += 1) waves.push({ x: rnd() * 1280, y: rnd() * 120, l: 20 + rnd() * 46, p: rnd() * 6.28 });
  decor = { stars, dabs, rain, waves };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/* --------------------------------------------------------- the keeper */

function drawMara(ctx, x, feetY, t) {
  const bob = Math.sin(t * 1.4) * 1.5;
  ctx.save();
  ctx.translate(x, feetY + bob);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 52, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // boots
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(-34, -18, 26, 18);
  ctx.fillRect(8, -18, 26, 18);
  // oilskin coat: flared, yellow, darker on the lee side
  ctx.fillStyle = PAL.coat;
  ctx.beginPath();
  ctx.moveTo(-30, -168);
  ctx.quadraticCurveTo(0, -176, 30, -168);
  ctx.lineTo(46, -22);
  ctx.quadraticCurveTo(0, -10, -46, -22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.moveTo(8, -172);
  ctx.lineTo(30, -168);
  ctx.lineTo(46, -22);
  ctx.quadraticCurveTo(24, -14, 8, -16);
  ctx.closePath();
  ctx.fill();
  // belt and buttons
  ctx.fillStyle = '#5a3a16';
  ctx.fillRect(-40, -96, 80, 10);
  ctx.fillStyle = PAL.gold;
  ctx.fillRect(-5, -96, 10, 10);
  ctx.fillStyle = '#7a5210';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(0, -150 + i * 22, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // collar
  ctx.fillStyle = PAL.coatDark;
  ctx.beginPath();
  ctx.moveTo(-24, -168);
  ctx.lineTo(0, -152);
  ctx.lineTo(24, -168);
  ctx.lineTo(0, -178);
  ctx.closePath();
  ctx.fill();
  // right arm, reaching a little toward the lamp
  ctx.strokeStyle = PAL.coat;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(26, -156);
  ctx.quadraticCurveTo(52, -140, 62, -118);
  ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(63, -116, 8, 0, Math.PI * 2);
  ctx.fill();
  // left arm down
  ctx.strokeStyle = PAL.coatDark;
  ctx.beginPath();
  ctx.moveTo(-28, -156);
  ctx.quadraticCurveTo(-40, -120, -34, -92);
  ctx.stroke();
  // head
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -192, 21, 0, Math.PI * 2);
  ctx.fill();
  // hair: dark bun and cap
  ctx.fillStyle = '#4a2f1a';
  ctx.beginPath();
  ctx.arc(-4, -206, 20, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-20, -200, 9, 0, Math.PI * 2);
  ctx.fill();
  // face
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.arc(7, -192, 2.2, 0, Math.PI * 2);
  ctx.arc(17, -192, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a4a2a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(12, -184, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

/* ------------------------------------------------------------ the room */

function drawWindow(ctx, t) {
  const x = 88, y = 78, w = 236, h = 256;
  // storm sky and sea through the glass
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#2a3f55');
  sky.addColorStop(0.55, '#3d5a74');
  sky.addColorStop(0.56, PAL.sea);
  sky.addColorStop(1, PAL.seaDark);
  ctx.fillStyle = sky;
  ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
  // moon behind cloud
  ctx.fillStyle = 'rgba(240,230,190,0.85)';
  ctx.beginPath();
  ctx.arc(x + 178, y + 52, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(42,63,85,0.8)';
  ctx.beginPath();
  ctx.ellipse(x + 186, y + 46, 26, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // ship in the storm
  ctx.fillStyle = '#0c1620';
  ctx.beginPath();
  ctx.moveTo(x + 52, y + 196);
  ctx.lineTo(x + 150, y + 196);
  ctx.lineTo(x + 138, y + 212);
  ctx.lineTo(x + 66, y + 212);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x + 96, y + 158, 4, 40);
  ctx.fillRect(x + 118, y + 168, 3, 30);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(x + 98, y + 154, 3, 0, Math.PI * 2);
  ctx.fill();
  // waves
  ctx.strokeStyle = 'rgba(220,235,245,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const wy = y + 196 + i * 9;
    ctx.beginPath();
    for (let wx = x + 10; wx <= x + w - 10; wx += 8) {
      const yy = wy + Math.sin(wx * 0.09 + t * 2 + i * 1.7) * 3;
      if (wx === x + 10) ctx.moveTo(wx, yy);
      else ctx.lineTo(wx, yy);
    }
    ctx.stroke();
  }
  // rain on the glass
  ctx.strokeStyle = 'rgba(220,235,245,0.35)';
  ctx.lineWidth = 1.4;
  for (const drop of decor.rain) {
    const rx = x + 10 + ((drop.x + t * drop.s * 0.4) % (w - 20));
    const ry = y + 10 + ((drop.y + t * drop.s) % (h - 20));
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + drop.l);
    ctx.stroke();
  }
  // frame and crossbars
  ctx.fillStyle = PAL.wood;
  ctx.fillRect(x, y, w, 10);
  ctx.fillRect(x, y + h - 10, w, 10);
  ctx.fillRect(x, y, 10, h);
  ctx.fillRect(x + w - 10, y, 10, h);
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h / 2 - 4, w, 8);
  ctx.fillStyle = PAL.woodLight;
  ctx.fillRect(x, y + h, w, 12);
}

function drawDesk(ctx) {
  // desk under the window
  ctx.fillStyle = PAL.wood;
  ctx.fillRect(88, 396, 236, 12);
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(100, 408, 14, 96);
  ctx.fillRect(298, 408, 14, 96);
  // drawer front
  const open = state.drawerOpen;
  ctx.fillStyle = open ? PAL.woodLight : PAL.wood;
  ctx.fillRect(112, 416, 188, 54);
  ctx.strokeStyle = PAL.woodDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(112, 416, 188, 54);
  if (open) {
    ctx.fillStyle = '#241708';
    ctx.fillRect(112, 416, 188, 14);
    ctx.fillStyle = PAL.woodLight;
    ctx.fillRect(104, 430, 204, 10);
  }
  ctx.fillStyle = PAL.gold;
  ctx.beginPath();
  ctx.arc(206, 443, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6414';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // inkwell and papers on the desk
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.arc(296, 392, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#efe6cc';
  ctx.save();
  ctx.translate(140, 392);
  ctx.rotate(-0.08);
  ctx.fillRect(0, -8, 52, 12);
  ctx.restore();
}

function drawMantel(ctx) {
  ctx.fillStyle = PAL.wood;
  ctx.fillRect(470, 168, 330, 14);
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(470, 182, 330, 6);
  // candles
  for (const cx of [510, 760]) {
    ctx.fillStyle = '#efe6cc';
    ctx.fillRect(cx - 6, 138, 12, 30);
    ctx.fillStyle = PAL.gold;
    ctx.beginPath();
    ctx.ellipse(cx, 134, 3, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // matchbox
  if (!has('matches')) {
    ctx.fillStyle = '#a03d2d';
    ctx.fillRect(632, 142, 68, 26);
    ctx.strokeStyle = '#6e2418';
    ctx.lineWidth = 2;
    ctx.strokeRect(632, 142, 68, 26);
    ctx.fillStyle = '#f2e7c9';
    ctx.fillRect(632, 142, 68, 9);
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(648, 158);
    ctx.lineTo(652, 164);
    ctx.moveTo(664, 158);
    ctx.lineTo(668, 164);
    ctx.moveTo(680, 158);
    ctx.lineTo(684, 164);
    ctx.stroke();
  }
}

function drawChart(ctx) {
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(858, 98, 152, 152);
  ctx.fillStyle = '#e9dcb8';
  ctx.fillRect(866, 106, 136, 136);
  ctx.strokeStyle = '#8a7a52';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(880, 220);
  ctx.quadraticCurveTo(920, 160, 990, 130);
  ctx.stroke();
  ctx.fillStyle = '#5a4a2a';
  ctx.font = `italic 15px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('Gull Rock', 878, 128);
  ctx.fillStyle = '#a03d2d';
  for (const [rx, ry] of [[906, 196], [946, 168], [972, 148]]) {
    ctx.beginPath();
    ctx.moveTo(rx, ry - 5);
    ctx.lineTo(rx + 5, ry + 4);
    ctx.lineTo(rx - 5, ry + 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#5a4a2a';
  ctx.beginPath();
  ctx.moveTo(878, 232);
  ctx.lineTo(990, 232);
  ctx.moveTo(878, 232);
  ctx.lineTo(878, 118);
  ctx.stroke();
}

function drawCabinet(ctx) {
  const x = 1028, y = 168, w = 174, h = 336;
  ctx.fillStyle = PAL.wood;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(x, y, w, 10);
  ctx.fillRect(x, y + h - 8, w, 8);
  if (state.cabinetOpen) {
    // doors swung right open, flat against the inside of the frame
    ctx.fillStyle = '#1c1206';
    ctx.fillRect(x + 10, y + 12, w - 20, h - 24);
    ctx.fillStyle = PAL.woodLight;
    ctx.fillRect(x + 10, y + 170, w - 20, 8);
    ctx.fillStyle = PAL.woodLight;
    ctx.fillRect(x + 12, y + 12, 16, h - 24);
    ctx.fillRect(x + w - 28, y + 12, 16, h - 24);
    ctx.strokeStyle = PAL.woodDark;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 12, y + 12, 16, h - 24);
    ctx.strokeRect(x + w - 28, y + 12, 16, h - 24);
  } else {
    ctx.strokeStyle = PAL.woodDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 12, y + 16, (w - 28) / 2, h - 32);
    ctx.strokeRect(x + 14 + (w - 28) / 2, y + 16, (w - 28) / 2, h - 32);
    // brass lock
    ctx.fillStyle = PAL.gold;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 168, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6414';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#20242e';
    ctx.fillRect(x + w / 2 - 2, y + 164, 4, 10);
  }
}

function drawLamp(ctx, t) {
  const cx = 675;
  const lit = state.lit;
  const flick = lit ? Math.sin(t * 9) * 2 + Math.sin(t * 23) * 1.2 : 0;
  if (lit) {
    const glow = ctx.createRadialGradient(cx, 350, 10, cx, 350, 260);
    glow.addColorStop(0, 'rgba(255,233,168,0.55)');
    glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, 350, 260, 0, Math.PI * 2);
    ctx.fill();
  }
  // pedestal table
  ctx.fillStyle = PAL.wood;
  ctx.fillRect(556, 420, 238, 12);
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(576, 432, 14, 72);
  ctx.fillRect(760, 432, 14, 72);
  // brass base
  ctx.fillStyle = PAL.brass;
  ctx.beginPath();
  ctx.moveTo(cx - 52, 420);
  ctx.lineTo(cx - 34, 392);
  ctx.lineTo(cx + 34, 392);
  ctx.lineTo(cx + 52, 420);
  ctx.closePath();
  ctx.fill();
  // glass chamber
  const glass = ctx.createLinearGradient(cx - 46, 0, cx + 46, 0);
  if (lit) {
    glass.addColorStop(0, 'rgba(255,214,120,0.95)');
    glass.addColorStop(0.5, 'rgba(255,240,190,0.98)');
    glass.addColorStop(1, 'rgba(255,214,120,0.95)');
  } else if (state.lampOiled) {
    glass.addColorStop(0, 'rgba(214,178,110,0.9)');
    glass.addColorStop(0.5, 'rgba(232,205,150,0.92)');
    glass.addColorStop(1, 'rgba(214,178,110,0.9)');
  } else {
    glass.addColorStop(0, 'rgba(150,160,170,0.85)');
    glass.addColorStop(0.5, 'rgba(190,200,205,0.9)');
    glass.addColorStop(1, 'rgba(150,160,170,0.85)');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(cx - 46, 392);
  ctx.lineTo(cx - 38, 306);
  ctx.lineTo(cx + 38, 306);
  ctx.lineTo(cx + 46, 392);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  // brass ribs and a band across the glass, so it reads as a lamp, not a shade
  ctx.strokeStyle = 'rgba(185,138,46,0.9)';
  ctx.lineWidth = 2;
  for (const rx of [cx - 20, cx + 20]) {
    ctx.beginPath();
    ctx.moveTo(rx, 312);
    ctx.lineTo(rx - 3, 388);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - 44, 350);
  ctx.lineTo(cx + 44, 350);
  ctx.stroke();
  // wick and flame
  ctx.fillStyle = '#2a2018';
  ctx.fillRect(cx - 4, 372, 8, 22);
  if (lit) {
    ctx.fillStyle = '#ff9a2e';
    ctx.beginPath();
    ctx.moveTo(cx, 330 + flick);
    ctx.quadraticCurveTo(cx + 13, 352, cx, 372);
    ctx.quadraticCurveTo(cx - 13, 352, cx, 330 + flick);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(cx, 344 + flick);
    ctx.quadraticCurveTo(cx + 7, 358, cx, 372);
    ctx.quadraticCurveTo(cx - 7, 358, cx, 344 + flick);
    ctx.fill();
  } else if (state.lampOiled) {
    ctx.fillStyle = 'rgba(60,40,10,0.6)';
    ctx.beginPath();
    ctx.ellipse(cx, 366, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // brass cap and chimney
  ctx.fillStyle = PAL.brass;
  ctx.beginPath();
  ctx.moveTo(cx - 40, 306);
  ctx.quadraticCurveTo(cx, 282, cx + 40, 306);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 8, 278, 16, 10);
}

function drawRoom(ctx, t) {
  // wall with painted plaster and brush dabs
  const wall = ctx.createLinearGradient(0, 44, 0, 440);
  wall.addColorStop(0, '#d6bd93');
  wall.addColorStop(1, PAL.wall);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 44, 1280, 396);
  for (const dab of decor.dabs) {
    ctx.fillStyle = dab.warm ? `rgba(120,90,50,${dab.a})` : `rgba(240,225,190,${dab.a})`;
    ctx.beginPath();
    ctx.ellipse(dab.x, dab.y, dab.r, dab.r * 0.45, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // wainscot and floor
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(0, 400, 1280, 40);
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(0, 400, 1280, 6);
  const floor = ctx.createLinearGradient(0, 440, 0, 540);
  floor.addColorStop(0, '#8a6238');
  floor.addColorStop(1, '#5f4122');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 440, 1280, 100);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 462; y < 540; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // rug
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 522, 280, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 522, 240, 12, 0, 0, Math.PI * 2);
  ctx.stroke();

  drawWindow(ctx, t);
  drawDesk(ctx);
  drawMantel(ctx);
  drawChart(ctx);
  drawCabinet(ctx);
  drawLamp(ctx, t);
  drawMara(ctx, 442, 505, t);

  // hanging lantern above the cabinet
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1090, 44);
  ctx.lineTo(1090, 92);
  ctx.stroke();
  ctx.fillStyle = '#20242e';
  ctx.fillRect(1076, 92, 28, 8);
  ctx.fillStyle = 'rgba(255,233,168,0.85)';
  ctx.fillRect(1080, 100, 20, 26);
  ctx.fillStyle = '#20242e';
  ctx.fillRect(1078, 126, 24, 6);
}

/* ----------------------------------------------------- title and ending */

function drawExterior(ctx, t, beamOn) {
  // night sky
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#0a1424');
  sky.addColorStop(0.6, PAL.skyNight);
  sky.addColorStop(1, '#1d2f45');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 470);
  for (const s of decor.stars) {
    ctx.fillStyle = `rgba(255,255,240,${s.a})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // moon
  ctx.fillStyle = 'rgba(240,230,190,0.9)';
  ctx.beginPath();
  ctx.arc(210, 110, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(240,230,190,0.18)';
  ctx.beginPath();
  ctx.arc(210, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  // sea
  const sea = ctx.createLinearGradient(0, 470, 0, 720);
  sea.addColorStop(0, '#22465c');
  sea.addColorStop(1, '#0c1a26');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 470, 1280, 250);
  ctx.strokeStyle = 'rgba(220,235,245,0.35)';
  ctx.lineWidth = 2;
  for (const w of decor.waves) {
    const wy = 500 + ((w.y * 0.7 + t * 12) % 180);
    ctx.beginPath();
    for (let wx = w.x; wx <= w.x + w.l; wx += 6) {
      const yy = wy + Math.sin(wx * 0.12 + t * 1.6 + w.p) * 3;
      if (wx === w.x) ctx.moveTo(wx, yy);
      else ctx.lineTo(wx, yy);
    }
    ctx.stroke();
  }
  // ship, small against the sea
  ctx.fillStyle = '#0a141d';
  ctx.beginPath();
  ctx.moveTo(300, 560);
  ctx.lineTo(420, 560);
  ctx.lineTo(400, 580);
  ctx.lineTo(322, 580);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(352, 516, 5, 46);
  ctx.fillStyle = beamOn ? '#ffe9a8' : '#c8d4de';
  ctx.beginPath();
  ctx.arc(354, 512, 4, 0, Math.PI * 2);
  ctx.fill();
  // cliffs
  ctx.fillStyle = '#131c28';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 560);
  ctx.lineTo(120, 500);
  ctx.lineTo(260, 560);
  ctx.lineTo(330, 720);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1280, 720);
  ctx.lineTo(1280, 590);
  ctx.lineTo(1120, 520);
  ctx.lineTo(1020, 720);
  ctx.closePath();
  ctx.fill();
  // the lighthouse tower, on its rock
  const tx = 880;
  ctx.fillStyle = '#1a2531';
  ctx.beginPath();
  ctx.moveTo(tx - 112, 660);
  ctx.quadraticCurveTo(tx - 96, 542, tx - 42, 546);
  ctx.lineTo(tx + 42, 546);
  ctx.quadraticCurveTo(tx + 96, 542, tx + 112, 660);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8cfc0';
  ctx.beginPath();
  ctx.moveTo(tx - 52, 560);
  ctx.lineTo(tx - 34, 220);
  ctx.lineTo(tx + 34, 220);
  ctx.lineTo(tx + 52, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a03d2d';
  ctx.beginPath();
  ctx.moveTo(tx - 44, 420);
  ctx.lineTo(tx - 38, 340);
  ctx.lineTo(tx + 38, 340);
  ctx.lineTo(tx + 44, 420);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.moveTo(tx - 52, 560);
  ctx.lineTo(tx - 34, 220);
  ctx.lineTo(tx - 8, 220);
  ctx.lineTo(tx - 20, 560);
  ctx.closePath();
  ctx.fill();
  // gallery and lamp room
  ctx.fillStyle = '#20242e';
  ctx.fillRect(tx - 46, 206, 92, 16);
  ctx.fillStyle = beamOn ? '#ffe9a8' : '#1a2230';
  ctx.fillRect(tx - 30, 158, 60, 48);
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = 4;
  ctx.strokeRect(tx - 30, 158, 60, 48);
  ctx.beginPath();
  ctx.moveTo(tx - 34, 158);
  ctx.lineTo(tx, 132);
  ctx.lineTo(tx + 34, 158);
  ctx.closePath();
  ctx.fillStyle = '#20242e';
  ctx.fill();
  // the beam, sweeping when lit
  if (beamOn) {
    const ang = -0.5 + Math.sin(t * 0.5) * 0.35;
    ctx.save();
    ctx.translate(tx, 182);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, -700, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.85)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-700, -90);
    ctx.lineTo(-700, 60);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(tx, 182, 6, tx, 182, 120);
    glow.addColorStop(0, 'rgba(255,233,168,0.8)');
    glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(tx, 182, 120, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTitle(ctx, t) {
  drawExterior(ctx, t, false);
  ctx.fillStyle = 'rgba(10,16,28,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.goldSoft;
  ctx.font = `bold 92px ${FONT}`;
  ctx.fillText('THE LAST LIGHT', 640, 250);
  ctx.fillStyle = PAL.paper;
  ctx.font = `italic 30px ${FONT}`;
  ctx.fillText('A lighthouse keeper\u2019s tale', 640, 300);
  ctx.fillStyle = '#c8ccd4';
  ctx.font = `21px ${SANS}`;
  ctx.fillText('The storm is coming. The lamp is dark. The ship is out there.', 640, 360);
  const pulse = 0.6 + Math.sin(t * 2.4) * 0.4;
  ctx.fillStyle = `rgba(232,182,76,${pulse})`;
  ctx.font = `bold 26px ${SANS}`;
  ctx.fillText('Click or press Space to begin', 640, 470);
  ctx.fillStyle = '#9aa2b0';
  ctx.font = `18px ${SANS}`;
  ctx.fillText('Mouse: click to explore  ·  1\u20133: choose an item  ·  Tab: next hotspot  ·  Esc: put item away', 640, 512);
}

function drawEnding(ctx, t) {
  drawExterior(ctx, t, true);
  ctx.fillStyle = 'rgba(10,16,28,0.45)';
  ctx.fillRect(0, 470, 1280, 250);
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.goldSoft;
  ctx.font = `bold 64px ${FONT}`;
  ctx.fillText('THE LIGHT IS LIT', 640, 560);
  ctx.fillStyle = PAL.paper;
  ctx.font = `italic 26px ${FONT}`;
  ctx.fillText('The beam sweeps out over the black water, and the ship turns for safe harbour.', 640, 606);
  ctx.fillText('Gull Rock keeps its watch — because Mara did.', 640, 640);
  ctx.fillStyle = '#c8ccd4';
  ctx.font = `20px ${SANS}`;
  ctx.fillText(`You lit the beacon in ${state.clicks} clicks.  Press R to play again.`, 640, 684);
}

/* ------------------------------------------------------------- HUD + UI */

const SLOT = { x: 220, y: 632, w: 88, h: 72, gap: 12 };
const SLOTS = 6;

function drawHud(ctx) {
  ctx.fillStyle = PAL.hud;
  ctx.fillRect(0, 0, 1280, 44);
  ctx.fillStyle = PAL.gold;
  ctx.fillRect(0, 44, 1280, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = PAL.paper;
  ctx.font = `bold 20px ${SANS}`;
  ctx.fillText('Light the beacon before the ship reaches the rocks', 24, 29);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9aa2b0';
  ctx.font = `18px ${SANS}`;
  ctx.fillText('THE LAST LIGHT', 1256, 29);
}

function drawDialogue(ctx) {
  const text = state.dialogue;
  if (!text || state.time > state.dialogueUntil) return;
  ctx.fillStyle = 'rgba(24,20,12,0.92)';
  roundRect(ctx, 40, 544, 1200, 68, 10);
  ctx.fill();
  ctx.strokeStyle = PAL.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `21px ${FONT}`;
  const lines = wrapText(ctx, text, 1152).slice(0, 2);
  const firstY = lines.length > 1 ? 578 : 590;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const y = firstY + i * 26;
    const m = i === 0 ? line.match(/^([^:]+:)(.*)$/) : null;
    if (m) {
      ctx.font = `bold 21px ${SANS}`;
      ctx.fillStyle = PAL.goldSoft;
      ctx.fillText(m[1], 64, y);
      const w = ctx.measureText(m[1]).width;
      ctx.font = `21px ${FONT}`;
      ctx.fillStyle = PAL.paper;
      ctx.fillText(m[2], 64 + w, y);
    } else {
      ctx.font = `21px ${FONT}`;
      ctx.fillStyle = PAL.paper;
      ctx.fillText(line, 64, y);
    }
  }
}

function drawInventory(ctx, hoverSlot) {
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, 616, 1280, 104);
  ctx.fillStyle = PAL.gold;
  ctx.fillRect(0, 616, 1280, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = PAL.paperDim;
  ctx.font = `bold 17px ${SANS}`;
  ctx.fillText('I N V E N T O R Y', 24, 648);
  ctx.fillStyle = '#9aa2b0';
  ctx.font = `16px ${SANS}`;
  ctx.fillText('Click an object,', 24, 676);
  ctx.fillText('then click where', 24, 698);
  ctx.fillText('to use it.', 24, 720 - 4);
  for (let i = 0; i < SLOTS; i += 1) {
    const x = SLOT.x + i * (SLOT.w + SLOT.gap);
    const y = SLOT.y;
    ctx.fillStyle = PAL.slot;
    roundRect(ctx, x, y, SLOT.w, SLOT.h, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === state.inventory[i] && state.inventory[i] ? PAL.gold : PAL.slotEdge;
    ctx.lineWidth = state.selected === state.inventory[i] && state.inventory[i] ? 3 : 1.5;
    ctx.stroke();
    const item = state.inventory[i];
    if (item) {
      ITEMS[item].draw(ctx, x + SLOT.w / 2, y + SLOT.h / 2 - 4, 56);
      ctx.fillStyle = PAL.paper;
      ctx.font = `14px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[item].name, x + SLOT.w / 2, y + SLOT.h - 6);
      if (hoverSlot === i) {
        ctx.fillStyle = 'rgba(232,182,76,0.15)';
        roundRect(ctx, x, y, SLOT.w, SLOT.h, 8);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#565e6e';
      ctx.font = `13px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(`${i + 1}`, x + SLOT.w / 2, y + SLOT.h / 2 + 5);
    }
  }
  // selected item's story, at the right
  const sel = state.selected ? ITEMS[state.selected] : null;
  ctx.textAlign = 'left';
  if (sel) {
    ctx.fillStyle = PAL.goldSoft;
    ctx.font = `bold 19px ${SANS}`;
    ctx.fillText(sel.name, 900, 652);
    ctx.fillStyle = PAL.paper;
    ctx.font = `17px ${FONT}`;
    const lines = wrapText(ctx, sel.blurb, 340);
    for (let i = 0; i < lines.length; i += 1) ctx.fillText(lines[i], 900, 680 + i * 22);
  } else {
    ctx.fillStyle = '#9aa2b0';
    ctx.font = `17px ${FONT}`;
    ctx.fillText('Nothing in hand. The room holds what you need.', 900, 664);
  }
}

/** Golden sparkles over what can be clicked, and the hover ring + label. */
function drawHotspotMarks(ctx, t, mouse) {
  if (state.screen !== 'play') return;
  for (const hs of HOTSPOTS) {
    const cx = hs.x + hs.w / 2;
    const cy = hs.y + 14;
    const pulse = 0.55 + Math.sin(t * 3 + hs.x) * 0.3;
    ctx.fillStyle = `rgba(232,182,76,${pulse})`;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.quadraticCurveTo(cx + 2, cy - 2, cx + 8, cy);
    ctx.quadraticCurveTo(cx + 2, cy + 2, cx, cy + 8);
    ctx.quadraticCurveTo(cx - 2, cy + 2, cx - 8, cy);
    ctx.quadraticCurveTo(cx - 2, cy - 2, cx, cy - 8);
    ctx.fill();
    if (state.hover === hs.id || state.focus === HOTSPOTS.indexOf(hs)) {
      ctx.strokeStyle = 'rgba(232,182,76,0.9)';
      ctx.lineWidth = 2.5;
      roundRect(ctx, hs.x - 4, hs.y - 4, hs.w + 8, hs.h + 8, 10);
      ctx.stroke();
      ctx.fillStyle = 'rgba(232,182,76,0.12)';
      roundRect(ctx, hs.x - 4, hs.y - 4, hs.w + 8, hs.h + 8, 10);
      ctx.fill();
    }
  }
  if (mouse && state.hover) {
    const hs = HOTSPOTS.find((h) => h.id === state.hover);
    if (hs) {
      ctx.font = `bold 17px ${SANS}`;
      const w = ctx.measureText(hs.label).width + 24;
      const lx = Math.min(Math.max(mouse.x + 14, 8), 1280 - w - 8);
      const ly = Math.min(mouse.y + 16, 700);
      ctx.fillStyle = 'rgba(24,20,12,0.95)';
      roundRect(ctx, lx, ly, w, 30, 6);
      ctx.fill();
      ctx.strokeStyle = PAL.gold;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = PAL.goldSoft;
      ctx.textAlign = 'left';
      ctx.fillText(hs.label, lx + 12, ly + 21);
    }
  }
}

/* ------------------------------------------------------------ canvas + loop */

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
const view = { scale: 1, x: 0, y: 0 };
const mouse = { x: -100, y: -100 };

function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  view.x = (canvas.width - FIELD.width * view.scale) / 2;
  view.y = (canvas.height - FIELD.height * view.scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toField(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const px = (clientX - rect.left) * (canvas.width / rect.width);
  const py = (clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
}

function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#10141d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
  if (state.screen === 'title') {
    drawTitle(ctx, t);
  } else if (state.screen === 'end' || state.won) {
    drawEnding(ctx, t);
  } else {
    drawRoom(ctx, t);
    drawHud(ctx);
    drawDialogue(ctx);
    drawInventory(ctx, hoverSlot);
    drawHotspotMarks(ctx, t, mouse);
  }
}

let hoverSlot = -1;

function hotspotAt(p) {
  for (const hs of HOTSPOTS) {
    if (p.x >= hs.x && p.x <= hs.x + hs.w && p.y >= hs.y && p.y <= hs.y + hs.h) return hs;
  }
  return null;
}

function slotAt(p) {
  if (p.y < SLOT.y || p.y > SLOT.y + SLOT.h) return -1;
  for (let i = 0; i < SLOTS; i += 1) {
    const x = SLOT.x + i * (SLOT.w + SLOT.gap);
    if (p.x >= x && p.x <= x + SLOT.w) return i;
  }
  return -1;
}

function clickAt(p) {
  if (state.screen === 'title') {
    startGame();
    return;
  }
  if (state.screen === 'end' || state.won) return;
  const slot = slotAt(p);
  if (slot >= 0) {
    const item = state.inventory[slot];
    if (item) {
      state.selected = state.selected === item ? null : item;
      sfx.click();
      announce(`${ITEMS[item].name} ${state.selected ? 'in hand' : 'put away'}.`);
    }
    return;
  }
  const hs = hotspotAt(p);
  if (hs) activateHotspot(hs.id);
}

/* ---------------------------------------------------------------- input */

canvas.addEventListener('pointermove', (event) => {
  const p = toField(event.clientX, event.clientY);
  mouse.x = p.x;
  mouse.y = p.y;
  if (state.screen === 'play') {
    const hs = hotspotAt(p);
    state.hover = hs ? hs.id : null;
    hoverSlot = slotAt(p);
    canvas.style.cursor = hs || hoverSlot >= 0 ? 'pointer' : 'default';
  }
});
canvas.addEventListener('pointerdown', (event) => {
  audio();
  clickAt(toField(event.clientX, event.clientY));
});
window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' || event.code === 'Enter') {
    event.preventDefault();
    audio();
    if (state.screen === 'title') startGame();
    else if (state.screen === 'end' || state.won) restart();
    else if (state.screen === 'play') activateHotspot(HOTSPOTS[state.focus].id);
  } else if (event.code === 'Tab') {
    event.preventDefault();
    if (state.screen === 'play') {
      state.focus = (state.focus + (event.shiftKey ? HOTSPOTS.length - 1 : 1)) % HOTSPOTS.length;
      state.hover = HOTSPOTS[state.focus].id;
    }
  } else if (event.code === 'Escape') {
    state.selected = null;
    state.hover = null;
  } else if (event.code === 'KeyR') {
    if (state.screen === 'end' || state.won) restart();
  } else if (/^Digit[1-6]$/.test(event.code)) {
    const i = Number(event.code.slice(5)) - 1;
    const item = state.inventory[i];
    if (item && state.screen === 'play') {
      state.selected = state.selected === item ? null : item;
      sfx.click();
    }
  }
});
document.addEventListener('visibilitychange', () => {
  // Nothing runs while hidden; the clock simply resumes.
});

/* ------------------------------------------------------- shots + boot */

announce = (message) => {
  statusEl.textContent = message;
};
onWin = () => {
  state.screen = 'end';
  announce('The light is lit. The ship is safe.');
};

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;
buildDecor(seed);

/** Stage a fixed scene for a screenshot: same seed, same frame, every load. */
function stageShot(name) {
  if (name === 'play') {
    Object.assign(state, freshState());
    state.screen = 'play';
    state.drawerOpen = true;
    state.cabinetOpen = true;
    state.lampOiled = true;
    state.inventory = ['key', 'oil'];
    state.selected = 'oil';
    state.dialogue = 'Mara: The lamp is oiled. Now I need a flame — the matches on the mantel, quick.';
    state.dialogueUntil = 60;
    state.time = 2;
    state.hover = 'lamp';
    state.focus = 4;
    mouse.x = 675;
    mouse.y = 350;
  } else if (name === 'end') {
    Object.assign(state, freshState());
    state.screen = 'end';
    state.won = true;
    state.lit = true;
    state.clicks = 9;
    state.time = 3;
  } else {
    Object.assign(state, freshState());
    state.screen = 'title';
    state.time = 1;
  }
}

if (shot) {
  stageShot(shot);
  // Paint twice, synchronously and on the next frame, so a headless
  // screenshot taken right after load still catches the finished frame.
  draw(state.time);
  requestAnimationFrame(() => {
    draw(state.time);
    window.__shotReady = true;
  });
} else {
  let last = performance.now();
  announce('The Last Light. Press Space or click to start.');
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    state.time += dt;
    if (state.screen === 'play' && state.dialogue && state.time > state.dialogueUntil) {
      state.dialogue = null;
    }
    draw(state.time);
  }
  requestAnimationFrame(frame);
}

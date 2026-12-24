// src/sim/walk.js
const DEG = Math.PI / 180;

export const CFG = {
  dt: 1 / 60, width: 3.2,
  liftMax: 1.0, liftStart: 0.5, liftTau: 0.12,       // metres, seconds
  swayFreq: 5, swayDamp: 0.32,                       // how the heavy house sways
  speed: 1.25, speedTau: 0.35,                       // m/s, seconds
  noticeFrom: 4, noticeRate: 3.2, calmBelow: 3, calmRate: 4,
  knockNotice: 5, bonkNotice: 25, bonkKick: 0.25,
  lowMax: 0.3, highMin: 0.65,                        // branch and rock limits, metres
  windowWarn: 1.5, windowLook: 2.0, windowRate: 45, windowSpeed: 0.15,
  tipDeg: 17, tipHold: 0.4,
};

export const LEVEL_1 = {
  length: 90,
  bumps: [ // side, from, to, height
    ['R', 10, 15, 0.35], ['L', 18, 23, 0.45], ['R', 34, 39, -0.45],
    ['L', 46, 51, 0.50], ['R', 46, 51, -0.30],
    ['R', 69, 72, 0.45], ['L', 71.5, 74.5, 0.45], ['R', 74, 77, 0.45],
  ],
  low: [[27, 29.5]], high: [[60, 63]],               // from, to
  wind: [[54, 3, 6], [80, 3, -6]],                   // at, seconds, degrees
  windows: [[42, 'Grandma'], [85, 'Dad']],           // at, who
};

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function ground(level, side, s) {
  let h = 0;
  for (const [k, a, b, top] of level.bumps) {
    if (k === side && s > a && s < b) h += top * 0.5 * (1 - Math.cos((2 * Math.PI * (s - a)) / (b - a)));
  }
  return h;
}

export function createWalk(level = LEVEL_1) {
  return {
    level, phase: 'walk', reason: null, t: 0, s: 0, v: 0,
    L: CFG.liftStart, R: CFG.liftStart, tilt: 0, spin: 0, gust: 0,
    notice: 0, peakNotice: 0, maxTilt: 0, tipTime: 0,
    window: null, nextWindow: 0, wind: null, nextWind: 0, hit: new Set(),
    events: [],                                      // what happened in this step
  };
}

// input: { heldL, heldR, targetL, targetR, knocks }   targets are lift heights in metres
export function stepWalk(w, input) {
  const { dt } = CFG, lv = w.level;
  w.events = [];
  if (w.phase !== 'walk') return w;
  w.t += dt;

  w.L += ((clamp(input.targetL, 0, CFG.liftMax) - w.L) * dt) / CFG.liftTau;
  w.R += ((clamp(input.targetR, 0, CFG.liftMax) - w.R) * dt) / CFG.liftTau;
  const go = input.heldL && input.heldR;
  w.v += (((go ? CFG.speed : 0) - w.v) * dt) / CFG.speedTau;
  w.s += w.v * dt;

  if (!w.window && w.nextWindow < lv.windows.length && w.s >= lv.windows[w.nextWindow][0]) {
    w.window = { t: 0, who: lv.windows[w.nextWindow++][1], looking: false };
    w.events.push('window-warn');
  }
  if (w.window) {
    w.window.t += dt;
    if (!w.window.looking && w.window.t > CFG.windowWarn) { w.window.looking = true; w.events.push('window-look'); }
    if (w.window.looking && w.v > CFG.windowSpeed) w.notice += CFG.windowRate * dt;
    if (w.window.t > CFG.windowWarn + CFG.windowLook) { w.window = null; w.events.push('window-clear'); }
  }

  if (!w.wind && w.nextWind < lv.wind.length && w.s >= lv.wind[w.nextWind][0]) {
    const [, secs, deg] = lv.wind[w.nextWind++];
    w.wind = { t: 0, secs, deg };
    w.events.push('wind');
  }
  w.gust = 0;
  if (w.wind) {
    w.wind.t += dt;
    if (w.wind.t >= w.wind.secs) w.wind = null;
    else w.gust = w.wind.deg * DEG * Math.sin((Math.PI * w.wind.t) / w.wind.secs);
  }

  const left = ground(lv, 'L', w.s) + w.L, right = ground(lv, 'R', w.s) + w.R;
  const rest = Math.atan((right - left) / CFG.width) + w.gust;
  w.spin += (CFG.swayFreq ** 2 * (rest - w.tilt) - 2 * CFG.swayDamp * CFG.swayFreq * w.spin) * dt;
  w.tilt += w.spin * dt;
  const deg = Math.abs(w.tilt) / DEG;
  w.maxTilt = Math.max(w.maxTilt, deg);

  const bonk = (id, bad, kick) => {
    if (!bad || w.hit.has(id)) return;
    w.hit.add(id); w.notice += CFG.bonkNotice; w.spin += kick; w.events.push('bonk');
  };
  lv.low.forEach(([a, b], i) => bonk('low' + i, w.s > a && w.s < b && Math.max(w.L, w.R) > CFG.lowMax, CFG.bonkKick));
  lv.high.forEach(([a, b], i) => bonk('high' + i, w.s > a && w.s < b && Math.min(w.L, w.R) < CFG.highMin, -CFG.bonkKick));

  if (deg > CFG.noticeFrom) w.notice += CFG.noticeRate * (deg - CFG.noticeFrom) * dt;
  else if (deg < CFG.calmBelow) w.notice -= CFG.calmRate * dt;
  w.notice = Math.max(0, w.notice + (input.knocks || 0) * CFG.knockNotice);
  w.peakNotice = Math.max(w.peakNotice, w.notice);

  w.tipTime = deg > CFG.tipDeg ? w.tipTime + dt : 0;
  if (w.notice >= 100) { w.phase = 'crash'; w.reason = 'noticed'; }
  else if (w.tipTime > CFG.tipHold) { w.phase = 'crash'; w.reason = 'tipped'; }
  else if (w.s >= lv.length) w.phase = 'win';
  return w;
}

// ---------- bots: used for tests, ?auto= and the Solo robot ----------

export function makeRandom(seed) { // small repeatable random generator (mulberry32)
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// lag: seconds late. gain: how much of a bump is corrected. noise: shaky hands, metres.
// freeze: seconds until letting go at a window. level: how strongly it reacts to seeing tilt.
export const SKILL = {
  good: { lag: 0.12, gain: 0.9, noise: 0.035, freeze: 0.9 },
  average: { lag: 0.35, gain: 0.75, noise: 0.07, freeze: 1.5 },
  careless: { lag: 0.6, gain: 0.55, noise: 0.12, freeze: 2.2 },
  none: { lag: 0, gain: 0, noise: 0.01, freeze: 99, blind: true },
  robot: { lag: 0.4, gain: 0.3, noise: 0.09, freeze: 1.0 },
  soloGood: { lag: 0.12, gain: 0.9, noise: 0.035, freeze: 0.9, level: 0.5, levelLag: 0.35 },
  soloAverage: { lag: 0.35, gain: 0.75, noise: 0.07, freeze: 1.5, level: 0.25, levelLag: 0.6 },
};

export function makeBot(side, skill, random) {
  let wobble = 0;
  const seen = [];
  const gauss = () => Math.sqrt(-2 * Math.log(random() + 1e-9)) * Math.cos(2 * Math.PI * random());
  return function bot(w) { // returns { held, target }
    const { dt } = CFG, at = w.s - w.v * skill.lag, ahead = at + 1.6;
    wobble += (-1.2 * wobble + gauss() * skill.noise * Math.sqrt(2.4 / dt)) * dt;
    let base = CFG.liftStart;
    if (!skill.blind) {
      if (w.level.low.some(([a, b]) => ahead > a && at < b)) base = 0.12;
      if (w.level.high.some(([a, b]) => ahead > a && at < b)) base = 0.85;
    }
    let target = base - skill.gain * ground(w.level, side, at) + wobble;
    if (skill.level) {
      seen.push(w.tilt);
      const old = seen[Math.max(0, seen.length - 1 - Math.round(skill.levelLag / dt))];
      target += (side === 'L' ? 1 : -1) * skill.level * Math.tan(old) * CFG.width;
    }
    return { held: !(w.window && w.window.t > skill.freeze), target };
  };
}

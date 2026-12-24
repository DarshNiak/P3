// Start-up, screens and the main loop.
import * as THREE from 'three';
import { BUILD } from './build.js';
import { CFG, LEVEL_1, SKILL, ground, makeBot, makeRandom } from './sim/walk.js';
import { createRound, CRASH } from './sim/round.js';
import { createInput } from './input.js';
import { createHud } from './hud.js';
import { createHouse, createFamilyCamera, houseHeight } from './view/family.js';
import { createRoad, createGhostHouse, createRoadCamera } from './view/road.js';
import { createCarriers } from './view/people.js';

const query = new URLSearchParams(location.search);
const auto = SKILL[query.get('auto')] ? query.get('auto') : null, debug = query.get('debug') === '1';
const $ = (id) => document.getElementById(id);
$('build').textContent = `Build ${BUILD}`;

// ---------- what is saved on the device ----------
const best = {
  get() { try { return Number(localStorage.getItem('shh.best')) || 0; } catch { return 0; } },
  set(m) { try { localStorage.setItem('shh.best', String(m)); } catch { /* private mode */ } },
};

// ---------- the world: one scene, two cameras ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('stage'), antialias: true });
renderer.setScissorTest(true);
renderer.info.autoReset = false;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#E7A9A0');
scene.fog = new THREE.Fog('#E7A9A0', 30, 75);
scene.add(new THREE.HemisphereLight('#FFF1DC', '#5A5F7A', 2.6));
const sun = new THREE.DirectionalLight('#FFD9B0', 1.4);
sun.position.set(4, 7, 9);
scene.add(sun);

const road = createRoad(LEVEL_1), house = createHouse(), ghost = createGhostHouse(), carriers = new THREE.Group();
const updateCarriers = createCarriers(carriers, CFG.width);
scene.add(road.group, house.group, ghost, carriers);
const familyCamera = createFamilyCamera(), roadCamera = createRoadCamera();

// ---------- layout ----------
const size = { w: 1, h: 1, wide: false };
let maxRatio = Math.min(devicePixelRatio || 1, 2);
function resize() {
  size.w = innerWidth; size.h = $('stage').clientHeight || innerHeight;
  size.wide = size.w > size.h;
  renderer.setPixelRatio(maxRatio);
  renderer.setSize(size.w, size.h, false);
  document.body.classList.toggle('wide', size.wide);
  document.body.style.setProperty('--split-x', size.wide ? '45%' : '50%');
  document.body.style.setProperty('--split-y', '62%');
}
addEventListener('resize', resize);
resize();

function drawView(camera, x, y, w, h) { // y counts from the bottom, as WebGL does
  renderer.setViewport(x, y, w, h);
  renderer.setScissor(x, y, w, h);
  renderer.render(scene, camera);
}

// ---------- rounds ----------
const hud = createHud();
const input = createInput($('stage'), () => { if (canRestart()) startRound(); });
let RAPIER = null, round = null, playing = false, resultShown = false, shake = 0, bots = null, runs = 0;
let held = { heldL: false, heldR: false, targetL: CFG.liftStart, targetR: CFG.liftStart };
const last = { s: 0, L: CFG.liftStart, R: CFG.liftStart, tilt: 0 }, pose = { ...last };

const canRestart = () => playing && round.walk.phase !== 'walk' && round.endTime >= CRASH.skipAfter;

function newRound() {
  round?.free();
  round = createRound(RAPIER);
  const w = round.walk;
  Object.assign(last, { s: w.s, L: w.L, R: w.R, tilt: w.tilt });
  if (auto) {
    const seed = (Number(query.get('seed')) || 1) + runs++;
    bots = [makeBot('L', SKILL[auto], makeRandom(seed * 2 + 1)), makeBot('R', SKILL[auto], makeRandom(seed * 2 + 2))];
  }
}

function startRound() {
  newRound();
  playing = true; resultShown = false; shake = 0; pileUp = 0;
  input.reset();
  hud.reset(); hud.result(null); hud.show(true);
  $('title').hidden = true;
}

function showResult() {
  resultShown = true;
  const w = round.walk, metres = Math.min(LEVEL_1.length, Math.floor(w.s)), record = Math.max(best.get(), metres);
  best.set(record);
  const distance = `${metres} m of ${LEVEL_1.length} m. Best: ${record} m.`;
  if (w.phase === 'win') hud.result('Delivered!', `Grandma: “Have we always had a sea view?” ${distance}`);
  else hud.result(w.reason === 'tipped' ? 'The house noticed gravity.' : 'The house noticed everything.', distance);
}

const buzz = (ms) => { try { navigator.vibrate?.(ms); } catch { /* not supported */ } };
let pileUp = 0;
function react(events, walk) {
  for (const e of events) {
    if (e === 'window-warn') hud.say(`${walk.window.who} is going to the window…`, CFG.windowWarn);
    if (e === 'window-look') hud.say('Don’t move!', CFG.windowLook, true);
    if (e === 'window-clear') hud.say('All clear.', 1);
    if (e === 'wind') hud.say('Wind!', 1.5);
    if (e === 'bonk') { hud.say('Bonk!', 1); shake = 0.35; buzz(60); }
    if (e === 'crash') { hud.say('Uh-oh.', 1.2); pileUp = 1; }
  }
  if (pileUp && Math.abs(walk.tilt) >= CRASH.tip) { pileUp = 0; shake = 0.6; buzz(150); } // the thud when it lands
}

function step() {
  const w = round.walk;
  Object.assign(last, { s: w.s, L: w.L, R: w.R, tilt: w.tilt });
  held = input.step();
  if (bots) { const [a, b] = bots.map((bot) => bot(w)); held = { heldL: a.held, heldR: b.held, targetL: a.target, targetR: b.target }; }
  round.step(held);
  react(round.events, w);
  if (w.phase !== 'walk' && !resultShown && round.endTime >= CRASH.showAfter) showResult();
}

// ---------- main loop: fixed steps, smooth drawing ----------
let before = performance.now(), spare = 0, slow = 0, average = 16;
function frame(now) {
  const dt = Math.min(0.25, (now - before) / 1000), time = now / 1000;
  before = now;
  if (playing) {
    spare = Math.min(spare + dt, CFG.dt * 5.99);     // at most 5 catch-up steps per frame
    while (spare >= CFG.dt) { step(); spare -= CFG.dt; }
  }
  const alpha = playing ? spare / CFG.dt : 1;
  if (round) {
    const w = round.walk;
    for (const k of ['s', 'L', 'R', 'tilt']) pose[k] = last[k] + (w[k] - last[k]) * alpha;
    const y = houseHeight(w, pose, ground), z = -pose.s;
    for (const g of [house.group, ghost]) { g.position.set(0, y, z); g.rotation.z = pose.tilt; }
    carriers.position.z = z;
    house.update(round, pose, alpha, time, dt);
    updateCarriers(w, pose, y);
    road.update(w, pose, time);
    if (playing) hud.update(w, pose, held, input.keyboard);
    shake *= Math.exp(-dt * 6);
    draw(y, z, Math.sin(time * 70) * shake);
  } else draw(CFG.liftStart, 0, 0);
  watchSpeed(dt * 1000);
  requestAnimationFrame(frame);
}

const calls = [0, 0];
function draw(y, z, wobble) {
  const { w, h, wide } = size, cut = Math.round(wide ? w * 0.45 : h * 0.62);
  const family = wide ? [0, 0, cut, h] : [0, h - cut, w, cut], ahead = wide ? [cut, 0, w - cut, h] : [0, 0, w, h - cut];
  familyCamera.follow(family[2] / family[3], pose.tilt, y, z, wobble);
  roadCamera.follow(ahead[2] / ahead[3], z, wobble * 0.4);
  renderer.info.reset();
  drawView(familyCamera, ...family);
  calls[0] = renderer.info.render.calls;
  drawView(roadCamera, ...ahead);
  calls[1] = renderer.info.render.calls - calls[0];
}

function watchSpeed(ms) {
  if (ms > 200) return;                              // the page was away
  average += (ms - average) * 0.05;
  slow = average > 20 ? slow + ms : 0;
  if (slow > 2000 && maxRatio > 1.25) { maxRatio = Math.max(1.25, maxRatio - 0.25); slow = 0; resize(); }
  if (debug && round) {
    const w = round.walk;
    $('debug').textContent = `fps ${(1000 / average).toFixed(0)}\ntilt ${(w.tilt * 180 / Math.PI).toFixed(1)}°\nnotice ${w.notice.toFixed(0)}\n`
      + `distance ${w.s.toFixed(1)} m\ndraws ${calls.join(' + ')}\nratio ${maxRatio}`;
  }
}

addEventListener('keydown', (e) => {
  if (!playing || e.repeat || (e.code !== 'Space' && e.code !== 'Enter')) return;
  if (canRestart()) startRound();
});
$('together').addEventListener('click', () => { $('together').blur(); keepAwake(); startRound(); });

let lock = null;
async function keepAwake() { try { lock = await navigator.wakeLock.request('screen'); } catch { lock = null; } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && playing && (!lock || lock.released)) keepAwake(); });

$('debug').hidden = !debug;
if (debug) window.__game = { get round() { return round; }, get held() { return held; }, calls, startRound,
  skipTo(metres) { while (round.walk.phase === 'walk' && round.walk.s < metres) step(); } };
requestAnimationFrame(frame);

// The title is already on screen. Physics is the big download, so it comes last.
try {
  RAPIER = (await import('../lib/rapier.mjs')).default;
  await RAPIER.init();
  newRound();
  $('together').disabled = false;
  $('together').textContent = 'Together';
  if (auto) startRound();
} catch (error) {
  console.error(error);
  $('together').textContent = 'Could not load. Refresh to try again.';
}

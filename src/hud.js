// Everything drawn on top of the two views.
import { CFG } from './sim/walk.js';

const $ = (id) => document.getElementById(id);
const DEG = Math.PI / 180;

export function createHud() {
  const house = $('progress').firstElementChild, notice = $('notice'), curtains = notice.querySelectorAll('span');
  const level = $('level'), bubble = level.firstElementChild, banner = $('banner'), hint = $('hint');
  const hands = { L: $('handL'), R: $('handR') };
  let bannerUntil = 0, lifted = { L: false, R: false };

  const hud = {
    show: (on) => { $('hud').hidden = !on; },
    reset() { lifted = { L: false, R: false }; banner.className = ''; bannerUntil = 0; },

    say(text, seconds, stop = false) {
      banner.textContent = text;
      banner.className = stop ? 'on stop' : 'on';
      bannerUntil = performance.now() + seconds * 1000;
    },

    result(title, text) {
      $('result').hidden = !title;
      if (!title) return;
      $('result').querySelector('h2').textContent = title;
      $('result').querySelector('p').textContent = text;
    },

    update(walk, pose, input, keyboard) {
      house.style.left = `${Math.min(100, (pose.s / walk.level.length) * 100)}%`;
      const open = Math.min(1, walk.notice / 100);
      for (const c of curtains) c.style.transform = `scaleX(${1 - open * 0.88})`;
      notice.classList.toggle('eye', walk.notice > 75);

      const deg = pose.tilt / DEG, reach = level.clientWidth / 2 - 16;
      bubble.style.transform = `translateX(${Math.max(-1, Math.min(1, deg / CFG.tipDeg)) * reach}px)`;
      level.classList.toggle('bad', Math.abs(deg) > 8);

      for (const side of ['L', 'R']) {
        hands[side].firstElementChild.style.bottom = `${(pose[side] / CFG.liftMax) * 100}%`;
        hands[side].classList.toggle('held', input['held' + side]);
        if (Math.abs(input['target' + side] - CFG.liftStart) > 0.08) lifted[side] = true;
      }
      if (bannerUntil && performance.now() > bannerUntil) { banner.className = ''; bannerUntil = 0; }

      let text = '';
      if (walk.phase === 'walk' && walk.s < 10) {
        if (walk.s < 0.5 && !keyboard) text = 'Hold to walk';
        else if (!lifted.L || !lifted.R) text = keyboard ? 'W S  and  ↑ ↓  to lift' : 'Slide to lift';
      }
      if (hint.textContent !== text) hint.textContent = text;
    },
  };
  return hud;
}

// Grey-box people and trolls. They are animated, not physics bodies.
import * as THREE from 'three';
import { ground } from '../sim/walk.js';
import { box, clamp, mix } from './kit.js';

export const WINDOW_SPOT = { x: 0.75, z: -0.72 };     // where someone stands to look out
const WALK_BACK = 1.2;                               // seconds

function person(parent, shirt, tall) {
  const group = new THREE.Group();
  parent.add(group);
  box(group, shirt, [0.42, tall * 0.62, 0.3], [0, tall * 0.31, 0]);
  const head = new THREE.Group();
  head.position.y = tall * 0.62 + 0.19;
  group.add(head);
  box(head, '#E8B48C', [0.38, 0.38, 0.34]);
  const eyes = [-0.09, 0.09].map((x) => box(head, '#1d1d28', [0.06, 0.06, 0.04], [x, 0.03, 0.17]));
  const arms = [-1, 1].map((side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.22, tall * 0.55, 0);
    group.add(arm);
    box(arm, shirt, [0.12, 0.5, 0.14], [side * 0.05, -0.22, 0]);
    return arm;
  });
  return { group, head, eyes, arms };
}

export function createFamily(rooms, meshes) {
  const dad = person(rooms.bathroom, '#E8B48C', 1.3);
  const grandma = person(rooms.kitchen, '#8D5A97', 1.35);
  box(grandma.head, '#DAD7E0', [0.42, 0.14, 0.38], [0, 0.2, 0]);
  box(dad.head, '#5A3B2E', [0.4, 0.1, 0.36], [0, 0.2, 0]);
  // The kid sleeps on the sofa through almost anything.
  const kid = new THREE.Group();
  meshes.sofa.add(kid);
  box(kid, '#5B8DEF', [0.62, 0.2, 0.3], [0.1, 0.45, 0.05]);
  box(kid, '#E8B48C', [0.26, 0.26, 0.26], [-0.34, 0.48, 0.05]);

  // home: where each person belongs, next to the thing they hold.
  const cast = {
    Dad: { ...dad, home: () => [meshes.tub.position.x + 0.2, 0.12, meshes.tub.position.z] },
    Grandma: { ...grandma, home: () => [clamp(meshes.table.position.x + 0.1, -1.2, 1.2), 0, clamp(meshes.table.position.z - 0.55, -0.85, 0.6)] },
  };
  const away = { Dad: 0, Grandma: 0 };               // 0 at home, 1 at the window

  return function update(walk, tiltDeg, time, dt) {
    const crash = walk.phase === 'crash';
    for (const [who, p] of Object.entries(cast)) {
      const up = walk.window?.who === who;
      away[who] = up ? Math.min(1, Math.max(away[who], walk.window.t / 1.5)) : Math.max(0, away[who] - dt / WALK_BACK);
      const k = away[who], [x, y, z] = p.home(), moving = k > 0 && k < 1;
      p.group.position.set(mix(x, WINDOW_SPOT.x, k), mix(y, 0, Math.min(1, k * 4)) + (moving ? Math.abs(Math.sin(time * 11)) * 0.06 : 0), mix(z, WINDOW_SPOT.z, k));
      p.group.rotation.y = up && walk.window.looking && !crash ? Math.PI : 0;
      const panic = crash ? 1 : clamp((tiltDeg - 4) / 5, 0, 1);
      p.arms.forEach((arm, i) => { arm.rotation.z = (i ? 1 : -1) * (0.1 + panic * 2 + Math.sin(time * 14) * 0.25 * panic); });
      p.eyes.forEach((eye) => eye.scale.set(0.06 + panic * 0.05, 0.06 + panic * 0.07, 0.04));
      p.head.rotation.z = Math.sin(time * 1.7) * 0.05;
    }
  };
}

// The two carriers. Each stands on its own side of the road and stretches as it lifts.
export function createCarriers(parent, width) {
  const trolls = ['L', 'R'].map((side) => {
    const sign = side === 'L' ? -1 : 1, group = new THREE.Group();
    group.position.x = sign * (width / 2 + 0.55);
    parent.add(group);
    const body = box(group, '#6C8F4E', [0.8, 1, 0.65]);
    const head = new THREE.Group();
    group.add(head);
    box(head, '#7DA35B', [0.62, 0.45, 0.55]);
    box(head, '#C8443C', [0.68, 0.16, 0.6], [0, 0.28, 0]);
    box(head, '#C8443C', [0.5, 0.06, 0.3], [0, 0.22, -0.4]); // the cap points the way they walk
    const arm = box(group, '#7DA35B', [0.7, 0.2, 0.25]);
    const feet = [-0.2, 0.2].map((x) => box(group, '#4E6B38', [0.28, 0.16, 0.42], [x, 0.08, 0]));
    return { side, sign, group, body, head, arm, feet };
  });

  // houseY and tilt place the hands on the ends of the base beam.
  return function update(walk, pose, houseY) {
    for (const t of trolls) {
      const floor = ground(walk.level, t.side, pose.s), lift = pose[t.side];
      const step = pose.s * 5 + (t.sign > 0 ? Math.PI : 0), bob = Math.abs(Math.sin(step)) * 0.05;
      const tall = 0.55 + lift * 0.55;
      t.group.position.y = floor;
      t.body.scale.y = tall;
      t.body.position.y = 0.12 + tall / 2 + bob;
      t.head.position.y = 0.12 + tall + 0.24 + bob;
      t.head.rotation.z = walk.phase === 'crash' ? t.sign * 0.25 : 0;
      const hand = houseY + t.sign * Math.sin(pose.tilt) * (width / 2) - floor - 0.05;
      t.arm.position.set(-t.sign * 0.45, clamp(hand, 0.15, tall + 0.1), 0); // it can't reach a house that has gone over
      t.feet.forEach((foot, i) => { foot.position.z = Math.sin(step + i * Math.PI) * 0.22; });
    }
  };
}

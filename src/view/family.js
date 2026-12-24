// The house with its open side towards the camera, and the camera that watches the family.
import * as THREE from 'three';
import { CFG } from '../sim/walk.js';
import { OBJECTS, ROOM, ROOMS } from '../sim/furniture.js';
import { box, clamp, DEG, LAYER, onLayer, paint } from './kit.js';
import { createFamily, WINDOW_SPOT } from './people.js';

const FLOOR = 2.4, BASE = 0.1, WALLS_TOP = BASE + 3 * FLOOR, TOP = 8.9, DEPTH = 2.4;
const WALL = { living: '#3E7C8A', kitchen: '#F3E3B3', bathroom: '#9AD1C9' };
const THING = {
  sofa: '#B5525C', lamp: '#F6D77A', chair: '#8A5A3B', cat: '#F08A3C', books: '#5B4B8A',
  table: '#A8713F', pot: '#C8443C', cup: '#FFFFFF', dresser: '#7A4B2E', plates: '#DDE8F0', stoolchair: '#8A5A3B',
  tub: '#F7F7FA', duck: '#FFD23F', shelf: '#6F8FA3', goldfish: '#FF7A2F', stool: '#C99A6B',
};

export function createHouse() {
  const house = new THREE.Group(), rooms = {}, meshes = {}, windows = {};
  const w = CFG.width;
  ROOMS.forEach((name, i) => {
    const room = rooms[name] = new THREE.Group();
    room.position.y = BASE + i * FLOOR;
    house.add(room);
    box(room, '#B98A5A', [w, 0.1, DEPTH], [0, -0.05, 0]);
    box(room, WALL[name], [w, FLOOR - 0.1, 0.1], [0, (FLOOR - 0.1) / 2, -ROOM.halfD - 0.05]);
    for (const side of [-1, 1]) box(room, '#F2C14E', [0.1, FLOOR - 0.1, DEPTH], [side * (ROOM.halfW + 0.05), (FLOOR - 0.1) / 2, 0]);
    if (name !== 'living') {
      const who = name === 'kitchen' ? 'Grandma' : 'Dad';
      windows[who] = box(room, new THREE.MeshBasicMaterial(), [0.8, 0.85, 0.04], [WINDOW_SPOT.x, 1.45, -ROOM.halfD + 0.02]);
      box(room, '#FFFFFF', [0.05, 0.85, 0.05], [WINDOW_SPOT.x, 1.45, -ROOM.halfD + 0.03]);
    }
  });
  box(house, '#F2C14E', [w, 0.1, DEPTH], [0, WALLS_TOP - 0.05, 0]);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4), paint('#C8443C'));
  roof.scale.set(w + 0.6, TOP - WALLS_TOP, DEPTH + 0.6);
  roof.position.y = (WALLS_TOP + TOP) / 2;
  house.add(roof);

  for (const [room, name, [x, y, z]] of OBJECTS) {
    const mesh = meshes[name] = new THREE.Group();
    box(mesh, THING[name], [x * 2, y * 2, z * 2]);
    rooms[room].add(mesh);
  }
  // Just enough shape to tell the important things apart.
  box(meshes.cat, THING.cat, [0.2, 0.2, 0.2], [-0.2, 0.12, 0]);
  box(meshes.cat, THING.cat, [0.06, 0.3, 0.06], [0.18, 0.2, 0]);
  box(meshes.duck, '#FFD23F', [0.09, 0.09, 0.09], [0, 0.1, 0]);
  box(meshes.tub, '#6EC1E4', [1.14, 0.02, 0.54], [0, 0.295, 0]);
  box(meshes.sofa, '#9C424C', [1.1, 0.35, 0.14], [0, 0.45, -0.28]);
  const updatePeople = createFamily(rooms, meshes);
  onLayer(house, LAYER.family);

  const from = new THREE.Quaternion(), to = new THREE.Quaternion();
  function update(round, pose, alpha, time, dt) {
    for (const it of round.furniture.items) {
      const a = it.prev, b = it.now, mesh = meshes[it.name];
      mesh.position.set(a[0] + (b[0] - a[0]) * alpha, a[1] + (b[1] - a[1]) * alpha, a[2] + (b[2] - a[2]) * alpha);
      mesh.quaternion.slerpQuaternions(from.set(a[3], a[4], a[5], a[6]), to.set(b[3], b[4], b[5], b[6]), alpha);
    }
    const look = round.walk.window;
    for (const [who, pane] of Object.entries(windows)) {
      const on = look?.who === who;
      pane.material.color.set(!on ? '#4A5A8C' : look.looking ? '#FF5A4E' : Math.sin(time * 14) > 0 ? '#FFC94A' : '#4A5A8C');
    }
    updatePeople(round.walk, Math.abs(pose.tilt) / DEG, time, dt);
  }
  return { group: house, update };
}

// Points that must stay in the picture, in house space: both carriers, the walls and the roof.
const FRAME = [[-2.65, 0], [2.65, 0], [-1.95, WALLS_TOP], [1.95, WALLS_TOP], [0, TOP]];

export function createFamilyCamera() {
  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 120);
  camera.layers.enable(LAYER.family);
  // Follows 30% of the tilt and backs away just enough to keep the whole house in the frame.
  camera.follow = (aspect, tilt, houseY, z, shake) => {
    const roll = tilt * 0.3, seen = tilt - roll, sin = Math.sin(seen), cos = Math.cos(seen);
    let left = -2.65, right = 2.65, bottom = -0.35, top = TOP + 0.9;
    for (const [x, y] of FRAME) {
      const px = x * cos - y * sin, py = x * sin + y * cos + houseY;
      left = Math.min(left, px); right = Math.max(right, px);
      bottom = Math.min(bottom, py); top = Math.max(top, py);
    }
    top += (top - bottom) * 0.13;                    // room for the notice meter
    const cx = (left + right) / 2, cy = (top + bottom) / 2, tan = Math.tan((camera.fov / 2) * DEG);
    const halfW = (right - left) / 2 + 0.15, halfH = (top - bottom) / 2 + 0.1;
    const away = Math.max(halfH / tan, halfW / (tan * aspect)) + DEPTH / 2;
    // cx, cy are measured in the rolled picture, so turn them back into the world.
    const x = cx * Math.cos(roll) - cy * Math.sin(roll), y = cx * Math.sin(roll) + cy * Math.cos(roll);
    camera.position.set(x + shake, y + away * 0.07, z + away);
    camera.lookAt(x, y, z);
    camera.rotateZ(roll);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  };
  return camera;
}

// Height of the middle of the house base. It never sinks through the road when it tips.
export function houseHeight(walk, pose, ground) {
  const l = ground(walk.level, 'L', pose.s), r = ground(walk.level, 'R', pose.s);
  const low = (CFG.width / 2) * Math.abs(Math.sin(pose.tilt));
  return Math.max((l + pose.L + r + pose.R) / 2, (l + r) / 2 + clamp(low - 0.1, 0, 2));
}

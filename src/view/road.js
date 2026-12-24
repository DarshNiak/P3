// The road, the obstacles, the scenery and the camera that looks ahead.
import * as THREE from 'three';
import { CFG, ground, makeRandom } from '../sim/walk.js';
import { box, DEG, LAYER, onLayer, paint } from './kit.js';

const START = -14, END = 104, STEP = 0.25;

function roadMesh(level) {
  // Two halves with their own bumps, joined in the middle and flattened at the edges.
  const cols = [[-3.3, null], [-2.7, 'L'], [-0.35, 'L'], [0.35, 'R'], [2.7, 'R'], [3.3, null]];
  const pos = [], col = [], index = [], n = cols.length;
  const flat = new THREE.Color('#8A7F8D'), high = new THREE.Color('#FFD08A'), low = new THREE.Color('#38305C'), c = new THREE.Color();
  const rows = Math.round((END - START) / STEP);
  for (let i = 0; i <= rows; i++) {
    const s = START + i * STEP;
    for (const [x, side] of cols) {
      const h = side ? ground(level, side, s) : 0;
      pos.push(x, h, -s);
      c.copy(flat).lerp(h > 0 ? high : low, Math.min(1, Math.abs(h) / 0.45));
      if (Math.floor(s / 1.5) % 2) c.multiplyScalar(0.86); // stripes, so walking is easy to see
      col.push(c.r, c.g, c.b);
    }
    if (i < rows) for (let k = 0; k < n - 1; k++) {
      const a = i * n + k;
      index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
}

// A striped bar across the road with arrows: point = 1 for "go high", -1 for "go low".
function arrows(parent, s, y, point) {
  const color = point > 0 ? '#7CF0B4' : '#FF7A5C';
  for (const x of [-1.3, 1.3]) {
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.7, 3), new THREE.MeshBasicMaterial({ color }));
    arrow.scale.z = 0.2;
    arrow.rotation.z = point > 0 ? 0 : Math.PI;
    arrow.position.set(x, y, -s);
    onLayer(arrow, LAYER.road);
    parent.add(arrow);
  }
}

export function createRoad(level) {
  const group = new THREE.Group();
  group.add(roadMesh(level));
  const length = END - START, middle = -(START + END) / 2;
  for (const side of [-1, 1]) box(group, '#3F6B5C', [40, 0.2, length], [side * 23.2, -0.12, middle]);
  box(group, '#4F86A8', [120, 0.2, 60], [0, -0.2, -END - 30]); // the sea

  for (const [a, b] of level.low) {
    // The real branch is up at roof height. The road view gets a low barrier instead, because it can't see the roof.
    for (let s = a + 0.2; s < b; s += 0.7) onLayer(box(group, '#5A4032', [9, 0.3, 0.3], [1, 9.4, -s]), LAYER.family);
    box(group, '#5A4032', [0.6, 9.8, 0.6], [5.4, 4.9, -(a + b) / 2]);
    onLayer(box(group, '#5A4032', [7.4, 0.28, 0.28], [0, 2.1, -a]), LAYER.road);
    onLayer(box(group, '#5A4032', [0.25, 2.1, 0.25], [-3.6, 1.05, -a]), LAYER.road);
    arrows(group, a - 0.2, 1.55, -1);
  }
  for (const [a, b] of level.high) {
    const random = makeRandom(7);
    for (let s = a + 0.4; s < b; s += 0.85) for (const x of [-0.95, 0, 0.95]) {
      const tall = 0.42 + random() * 0.16;
      box(group, '#6D6A78', [0.75, tall, 0.6], [x + random() * 0.2, tall / 2, -s]).rotation.y = random();
    }
    arrows(group, a - 0.2, 1.5, 1);
  }
  box(group, '#FFFFFF', [6.6, 0.04, 0.4], [0, 0.02, -level.length]); // the finish

  // Trees, far enough out never to hide the house.
  const random = makeRandom(3), count = 90, at = new THREE.Object3D();
  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 2.6, 5).translate(0, 1.6, 0), paint('#2F5A4D'), count);
  for (let i = 0; i < count; i++) {
    at.position.set((i % 2 ? 1 : -1) * (6.2 + random() * 11), 0, -(START + (length * i) / count));
    at.scale.setScalar(0.7 + random() * 0.9);
    at.updateMatrix();
    trees.setMatrixAt(i, at.matrix);
  }
  trees.frustumCulled = false;
  group.add(trees);

  // Wind: streaks that fly the way it blows.
  const gusts = 40, wind = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 0.04, 0.04),
    new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.55 }), gusts);
  wind.frustumCulled = false;
  wind.visible = false;
  group.add(wind);
  const seeds = Array.from({ length: gusts }, () => [random(), random(), random()]);

  function update(walk, pose, time) {
    wind.visible = !!walk.wind;
    if (!walk.wind) return;
    const way = -Math.sign(walk.wind.deg);           // wind that lifts the right side blows to the left
    seeds.forEach(([a, b, c], i) => {
      at.position.set((((a + time * (0.9 + c * 0.6)) % 1) * 16 - 8) * way, 0.4 + b * 9 * (i % 2 ? 1 : 0.35), -pose.s - 7 + c * 9);
      at.scale.setScalar(1);
      at.updateMatrix();
      wind.setMatrixAt(i, at.matrix);
    });
    wind.instanceMatrix.needsUpdate = true;
  }
  return { group, update };
}

// All the road view shows of the house: its base beams and a faint outline.
export function createGhostHouse() {
  const ghost = new THREE.Group(), w = CFG.width;
  for (const z of [-1.1, 1.1]) box(ghost, '#F2C14E', [w, 0.14, 0.14], [0, 0.07, z]);
  for (const x of [-1, 1]) box(ghost, '#F2C14E', [0.14, 0.14, 2.3], [x * (w / 2 - 0.07), 0.07, 0]);
  const outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 8.9, 2.4).translate(0, 4.45, 0)),
    new THREE.LineBasicMaterial({ color: '#F2C14E', transparent: true, opacity: 0.16 }));
  ghost.add(outline);
  return onLayer(ghost, LAYER.road);
}

export function createRoadCamera() {
  const camera = new THREE.PerspectiveCamera(52, 1, 0.3, 120);
  camera.layers.enable(LAYER.road);
  camera.follow = (aspect, z, shake) => {
    // On a narrow picture, open the lens until both carriers fit.
    camera.fov = Math.max(52, 2 * Math.atan(0.56 / aspect) / DEG);
    camera.position.set(shake, 4.5, z + 4.8);
    camera.lookAt(shake, 0.2, z - 5.5);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  };
  return camera;
}

// Small helpers shared by the views.
import * as THREE from 'three';

export const DEG = Math.PI / 180;
export const LAYER = { both: 0, family: 1, road: 2 }; // which camera sees an object

const materials = new Map();
export function paint(color) {
  if (!materials.has(color)) materials.set(color, new THREE.MeshLambertMaterial({ color }));
  return materials.get(color);
}

const unit = new THREE.BoxGeometry(1, 1, 1);
// A box w wide, h high, d deep, centred on x, y, z.
export function box(parent, color, [w, h, d], [x, y, z] = [0, 0, 0]) {
  const mesh = new THREE.Mesh(unit, typeof color === 'string' ? paint(color) : color);
  mesh.scale.set(w, h, d);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export const onLayer = (object, layer) => { object.traverse((o) => o.layers.set(layer)); return object; };
export const mix = (a, b, k) => a + (b - a) * k;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

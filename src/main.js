import * as THREE from 'three';
import { BUILD } from './build.js';

const label = document.getElementById('build');
label.textContent = `Build ${BUILD}. Loading physics…`;

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true });
const scene = new THREE.Scene();
scene.background = new THREE.Color('#27335C');
scene.add(new THREE.HemisphereLight('#ffffff', '#3F6B5C', 3));
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 50);
camera.position.z = 4;
const box = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial({ color: '#F2C14E' }));
scene.add(box);

function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();
renderer.setAnimationLoop((t) => {
  box.rotation.set(t / 1500, t / 1000, 0);
  renderer.render(scene, camera);
});

const RAPIER = (await import('../lib/rapier.mjs')).default;
await RAPIER.init();
label.textContent = `Build ${BUILD}. Physics ${RAPIER.version()} ready.`;

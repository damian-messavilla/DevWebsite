import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. Setup Scene, Camera, and Renderer
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45, 
  window.innerWidth / window.innerHeight, 
  0.1, 
  1000
);
// Move camera slightly back and up
camera.position.set(0, 0, 4);

const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('#bg'),
  antialias: true,
  alpha: true
});

renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);

// 2. Texture Loader
const textureLoader = new THREE.TextureLoader();

// 3. Materials & Geometries
// Earth
const earthGeometry = new THREE.SphereGeometry(1.5, 256, 256);
const earthMaterial = new THREE.MeshPhongMaterial({
  map: textureLoader.load('assets/textures/8k_earth_daymap.jpg'),
  normalMap: textureLoader.load('assets/textures/earth_normal_2048.jpg'),
  normalScale: new THREE.Vector2(2.5, 2.5),
  specularMap: textureLoader.load('assets/textures/earth_specular_2048.jpg'),
  specular: new THREE.Color('grey'),
  shininess: 35
});
const earth = new THREE.Mesh(earthGeometry, earthMaterial);
scene.add(earth);

// Clouds
const cloudGeometry = new THREE.SphereGeometry(1.51, 256, 256);
const cloudMaterial = new THREE.MeshPhongMaterial({
  map: textureLoader.load('assets/textures/earth_clouds_1024.png'),
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
  depthWrite: false
});
const clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
scene.add(clouds);

// 4. Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2); // Soft white light
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
directionalLight.position.set(5, 3, 5);
scene.add(directionalLight);

// Add a slight blue light from the opposite side to simulate space/scatter
const backLight = new THREE.DirectionalLight(0x333366, 0.3);
backLight.position.set(-5, -3, -5);
scene.add(backLight);

// 5. Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enablePan = false;
controls.minDistance = 1.55; // Allow zooming very close to the surface
controls.maxDistance = 10;

// 6. Starry Background
function addStar() {
  const geometry = new THREE.SphereGeometry(0.015, 24, 24);
  const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const star = new THREE.Mesh(geometry, material);

  const [x, y, z] = Array(3).fill().map(() => THREE.MathUtils.randFloatSpread(100));
  
  star.position.set(x, y, z);
  scene.add(star);
}

Array(1000).fill().forEach(addStar);

// 7. Handle Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 8. Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();

  // Rotate Earth and Clouds
  if (earth) earth.rotation.y += 0.05 * delta;
  if (clouds) {
    clouds.rotation.y += 0.07 * delta;
    clouds.rotation.x += 0.01 * delta;
  }

  controls.update();

  renderer.render(scene, camera);
}

animate();

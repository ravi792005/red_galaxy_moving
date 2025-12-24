/* ==============================
   BASIC SCENE SETUP
============================== */
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.z = 90;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

/* ==============================
   MOUSE INTERACTION
============================== */
let mouseX = 0;
let mouseY = 0;

document.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
});

/* ==============================
   RED SNOW NEBULA PARTICLES
============================== */
const COUNT = 50000;

const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(COUNT * 3);
const colors = new Float32Array(COUNT * 3);

const innerColor = new THREE.Color(0xff3333); // bright red
const outerColor = new THREE.Color(0x440000); // dark red

for (let i = 0; i < COUNT; i++) {
    const i3 = i * 3;

    // Random spherical distribution (NO linearity)
    const r = Math.random() * 80;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);

    positions[i3]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i3 + 2] = r * Math.cos(phi);

    // Color gradient
    const mixed = innerColor.clone();
    mixed.lerp(outerColor, r / 80);

    colors[i3]     = mixed.r;
    colors[i3 + 1] = mixed.g;
    colors[i3 + 2] = mixed.b;
}

geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

/* ==============================
   MATERIAL (OPTIMIZED + GLOW)
============================== */
const material = new THREE.PointsMaterial({
    size: 0.35,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true
});

const points = new THREE.Points(geometry, material);
scene.add(points);

/* ==============================
   RED CORE LIGHT
============================== */
const coreLight = new THREE.PointLight(0xff0000, 3.5, 300);
coreLight.position.set(0, 0, 0);
scene.add(coreLight);

/* ==============================
   CINEMATIC ZOOM CONTROL
============================== */
let zoomDirection = -1;

/* ==============================
   CLOCK FOR PULSING
============================== */
const clock = new THREE.Clock();

/* ==============================
   ANIMATION LOOP
============================== */
function animate() {
    requestAnimationFrame(animate);

    const t = clock.getElapsedTime();

    // 🔴 Pulsing glow (cheap)
    material.size = 0.35 + Math.sin(t * 2.5) * 0.08;
    material.opacity = 0.75 + Math.sin(t * 1.8) * 0.1;

    // Slow organic motion
    points.rotation.y += 0.0006;
    points.rotation.x += 0.0004;

    // Mouse parallax
    camera.position.x += mouseX * 0.03;
    camera.position.y += mouseY * 0.03;
    camera.lookAt(scene.position);

    // Cinematic slow zoom
    camera.position.z += zoomDirection * 0.02;
    if (camera.position.z < 65 || camera.position.z > 95) {
        zoomDirection *= -1;
    }

    renderer.render(scene, camera);
}

animate();

/* ==============================
   RESIZE HANDLER
============================== */
window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

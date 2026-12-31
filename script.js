import * as THREE from "three";

const canvas = document.querySelector("#room");
const welcome = document.querySelector("#welcome");
const enterButton = document.querySelector("#enter");
const scene = new THREE.Scene();
scene.background = new THREE.Color("#c9b99e");
scene.fog = new THREE.Fog("#c9b99e", 10, 21);

const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 40);
camera.position.set(0, 1.62, 2.18);
camera.rotation.order = "YXZ";

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const wood = new THREE.MeshStandardMaterial({ color: "#6d4328", roughness: 0.82 });
const darkWood = new THREE.MeshStandardMaterial({ color: "#38271c", roughness: 0.8 });
const wallMaterial = new THREE.MeshStandardMaterial({ color: "#ded4bf", roughness: 1 });
const paper = new THREE.MeshStandardMaterial({
    color: "#eee6d5",
    emissive: "#3a3020",
    emissiveIntensity: 0.18,
    roughness: 1
});
const tableMaterial = new THREE.MeshStandardMaterial({ color: "#68442c", roughness: 0.56 });

function addBox(parent, material, position, size, castShadow = false) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
}

function makeTatamiTexture() {
    const textureCanvas = document.createElement("canvas");
    textureCanvas.width = 256;
    textureCanvas.height = 256;
    const context = textureCanvas.getContext("2d");
    context.fillStyle = "#c3b892";
    context.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
    context.fillStyle = y % 8 === 0 ? "rgba(93, 82, 56, .17)" : "rgba(255, 248, 218, .2)";
    context.fillRect(0, y, 256, 1);
    }
    for (let x = 0; x < 256; x += 8) {
    context.fillStyle = "rgba(100, 88, 60, .09)";
    context.fillRect(x, 0, 1, 256);
    }
    const texture = new THREE.CanvasTexture(textureCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
}

const tatami = new THREE.MeshStandardMaterial({
    map: makeTatamiTexture(),
    roughness: 1
});
const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 6),
    new THREE.MeshStandardMaterial({ color: "#30271e", roughness: 1 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.025;
floor.receiveShadow = true;
scene.add(floor);

for (let row = 0; row < 6; row += 1) {
    for (let column = 0; column < 4; column += 1) {
    const x = -3 + column * 2;
    const z = -2.5 + row;
    addBox(scene, darkWood, [x, 0.006, z], [1.98, 0.028, 0.98]);
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 0.92), tatami);
    mat.rotation.x = -Math.PI / 2;
    mat.position.set(x, 0.022, z);
    mat.receiveShadow = true;
    scene.add(mat);
    }
}

const wallHeight = 3.25;
addBox(scene, wallMaterial, [0, wallHeight / 2, -3.08], [8, wallHeight, 0.16]);
addBox(scene, wallMaterial, [-4.08, wallHeight / 2, 0], [0.16, wallHeight, 6]);
addBox(scene, wallMaterial, [4.08, wallHeight / 2, 0], [0.16, wallHeight, 6]);
addBox(scene, wallMaterial, [0, wallHeight / 2, 3.08], [8, wallHeight, 0.16]);

function addShojiWall(parent, panelCount, panelWidth, panelHeight) {
    const totalWidth = panelCount * panelWidth;
    const frameSize = 0.065;
    const group = new THREE.Group();
    const firstX = -totalWidth / 2 + panelWidth / 2;
    for (let index = 0; index < panelCount; index += 1) {
    const panel = new THREE.Group();
    panel.position.x = firstX + index * panelWidth;
    const paperPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(panelWidth - frameSize * 2, panelHeight - frameSize * 2),
        paper
    );
    paperPanel.position.z = -0.012;
    panel.add(paperPanel);
    addBox(panel, wood, [0, panelHeight / 2 - frameSize / 2, 0], [panelWidth, frameSize, 0.09]);
    addBox(panel, wood, [0, -panelHeight / 2 + frameSize / 2, 0], [panelWidth, frameSize, 0.09]);
    addBox(panel, wood, [-panelWidth / 2 + frameSize / 2, 0, 0], [frameSize, panelHeight, 0.09]);
    addBox(panel, wood, [panelWidth / 2 - frameSize / 2, 0, 0], [frameSize, panelHeight, 0.09]);
    for (let bar = 1; bar <= 3; bar += 1) {
        const x = -panelWidth / 2 + (panelWidth * bar) / 4;
        addBox(panel, wood, [x, 0, 0.005], [0.026, panelHeight - frameSize * 2, 0.065]);
    }
    for (let bar = 1; bar <= 4; bar += 1) {
        const y = -panelHeight / 2 + (panelHeight * bar) / 5;
        addBox(panel, wood, [0, y, 0.01], [panelWidth - frameSize * 2, 0.025, 0.065]);
    }
    group.add(panel);
    }
    addBox(group, darkWood, [0, panelHeight / 2 + 0.08, 0], [totalWidth + 0.12, 0.16, 0.18]);
    addBox(group, darkWood, [0, -panelHeight / 2 - 0.07, 0], [totalWidth + 0.12, 0.14, 0.18]);
    group.position.y = 0.18 + panelHeight / 2;
    parent.add(group);
    return group;
}

const rearShoji = addShojiWall(scene, 5, 1.24, 2.48);
rearShoji.position.z = -2.94;
const rightShoji = addShojiWall(scene, 4, 1.28, 2.48);
rightShoji.rotation.y = -Math.PI / 2;
rightShoji.position.set(3.94, 1.42, 0);

addBox(scene, darkWood, [0, 3.18, 0], [8, 0.22, 6]);
for (let beam = 0; beam < 7; beam += 1) {
    addBox(scene, wood, [0, 3.02, -2.7 + beam * 0.9], [8, 0.16, 0.12], true);
}
addBox(scene, darkWood, [0, 0.13, -2.91], [8, 0.22, 0.14]);
addBox(scene, darkWood, [-3.91, 0.13, 0], [0.14, 0.22, 6]);
addBox(scene, darkWood, [3.91, 0.13, 0], [0.14, 0.22, 6]);
addBox(scene, darkWood, [0, 0.13, 2.91], [8, 0.22, 0.14]);

const tableX = 0;
const tableZ = -0.35;
addBox(scene, tableMaterial, [tableX, 0.58, tableZ], [2.25, 0.12, 1.25], true);
for (const x of [-0.94, 0.94]) {
    for (const z of [-0.46, 0.46]) {
    addBox(scene, darkWood, [tableX + x, 0.3, tableZ + z], [0.12, 0.52, 0.12], true);
    }
}

scene.add(new THREE.HemisphereLight("#fff0d7", "#594331", 1.65));
const sunlight = new THREE.DirectionalLight("#ffe2b5", 2.1);
sunlight.position.set(-2.5, 6, 3);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(1024, 1024);
sunlight.shadow.camera.left = -6;
sunlight.shadow.camera.right = 6;
sunlight.shadow.camera.top = 6;
sunlight.shadow.camera.bottom = -6;
scene.add(sunlight);

let yaw = 0;
let pitch = 0;
let active = false;
let hadPointerLock = false;
let dragging = false;
const pressed = new Set();
const clock = new THREE.Clock();
const playerRadius = 0.24;

function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
}

function isBlocked(x, z) {
    if (x < -3.65 || x > 3.65 || z < -2.65 || z > 2.65) return true;
    const nearestX = THREE.MathUtils.clamp(x, -1.19, 1.19);
    const nearestZ = THREE.MathUtils.clamp(z, tableZ - 0.67, tableZ + 0.67);
    return (x - nearestX) ** 2 + (z - nearestZ) ** 2 < playerRadius ** 2;
}

function updateMovement(delta) {
    const forward = Number(pressed.has("KeyW") || pressed.has("ArrowUp"))
    - Number(pressed.has("KeyS") || pressed.has("ArrowDown"));
    const side = Number(pressed.has("KeyD") || pressed.has("ArrowRight"))
    - Number(pressed.has("KeyA") || pressed.has("ArrowLeft"));
    if (!forward && !side) return;

    const length = Math.hypot(forward, side);
    const speed = pressed.has("ShiftLeft") || pressed.has("ShiftRight") ? 3.7 : 2.35;
    const distance = (speed * delta) / length;
    const dx = (-Math.sin(yaw) * forward + Math.cos(yaw) * side) * distance;
    const dz = (-Math.cos(yaw) * forward - Math.sin(yaw) * side) * distance;
    const x = camera.position.x;
    const z = camera.position.z;

    if (!isBlocked(x + dx, z + dz)) {
    camera.position.x += dx;
    camera.position.z += dz;
    } else if (!isBlocked(x + dx, z)) {
    camera.position.x += dx;
    } else if (!isBlocked(x, z + dz)) {
    camera.position.z += dz;
    }
}

function animate() {
    requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    if (active) updateMovement(delta);
    camera.rotation.set(pitch, yaw, 0, "YXZ");
    renderer.render(scene, camera);
}

window.addEventListener("resize", resize);
window.addEventListener("keydown", (event) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
    event.preventDefault();
    }
    if (event.code === "Escape" && active && document.pointerLockElement !== canvas) {
    active = false;
    welcome.classList.remove("is-hidden");
    }
    pressed.add(event.code);
});
window.addEventListener("keyup", (event) => pressed.delete(event.code));
window.addEventListener("blur", () => pressed.clear());
document.addEventListener("mousemove", (event) => {
    if (document.pointerLockElement !== canvas && !dragging) return;
    yaw -= event.movementX * 0.002;
    pitch = THREE.MathUtils.clamp(pitch - event.movementY * 0.002, -1.35, 1.35);
});
canvas.addEventListener("pointerdown", () => {
    if (active && document.pointerLockElement !== canvas) dragging = true;
});
window.addEventListener("pointerup", () => { dragging = false; });
window.addEventListener("pointercancel", () => { dragging = false; });
document.addEventListener("pointerlockchange", () => {
    const locked = document.pointerLockElement === canvas;
    if (locked) {
    active = true;
    hadPointerLock = true;
    } else if (hadPointerLock) {
    active = false;
    hadPointerLock = false;
    pressed.clear();
    }
    welcome.classList.toggle("is-hidden", active);
    if (!active) enterButton.textContent = "クリックして再開";
});
enterButton.addEventListener("click", () => {
    active = true;
    welcome.classList.add("is-hidden");
    canvas.requestPointerLock();
});

resize();
animate();
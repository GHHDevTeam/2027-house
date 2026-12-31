import { Scene, PerspectiveCamera, WebGLRenderer, BoxGeometry, MeshBasicMaterial, Mesh } from "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js";

const scene = new Scene();
const camera = new PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new WebGLRenderer({ antialias: true });

renderer.setSize(innerWidth, innerHeight);

document.body.appendChild(renderer.domElement);

const geometry = new BoxGeometry(1, 1, 1);
const material = new MeshBasicMaterial({ color: 0x00ff00 });
const cube = new Mesh(geometry, material);

scene.add(cube);

camera.position.z = 5;

function draw() {
    requestAnimationFrame(draw);
    cube.rotation.x += 0.01;

    renderer.render(scene, camera);
}

draw();
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const year = document.querySelector('#year');

year.textContent = new Date().getFullYear();

window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 24);
}, { passive: true });

menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    menuToggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
    navLinks.classList.toggle('is-open', !expanded);
});

navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open navigation');
        navLinks.classList.remove('is-open');
    });
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealTargets = document.querySelectorAll('.section-index, .about-layout, .section-heading, .strength-tile, .capability-layout, .tool-category, .experience-entry, .research-card, .project-card, .education-layout, .contact');
const heroLetters = document.querySelectorAll('#hero-title .name-line');
const roleRotator = document.querySelector('.role-rotator');

if (reducedMotion) {
    revealTargets.forEach((element) => element.classList.add('is-visible'));
    heroLetters.forEach((letter) => letter.classList.add('is-visible'));
} else {
    gsap.fromTo('.hero-eyebrow, .hero-role, .hero-intro, .hero-actions, .hero-meta',
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: 'power3.out', delay: 0.5 });
    gsap.fromTo(heroLetters,
        { yPercent: 115, rotateX: -45, opacity: 0 },
        { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.05, stagger: 0.12, ease: 'power4.out', delay: 0.1 });

    revealTargets.forEach((element) => {
        gsap.fromTo(element,
            { y: 22, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out',
                scrollTrigger: { trigger: element, start: 'top 88%', once: true } });
    });

    const roles = ['BS-IT Student', 'Web Developer', 'Content Writer'];
    let activeRole = 0;
    gsap.delayedCall(2.6, function rotateRole() {
        if (!roleRotator.isConnected) return;
        activeRole = (activeRole + 1) % roles.length;
        gsap.timeline({ onComplete: () => gsap.delayedCall(2.8, rotateRole) })
            .to(roleRotator, { y: -8, opacity: 0, duration: 0.18, ease: 'power2.in' })
            .call(() => { roleRotator.textContent = roles[activeRole]; })
            .fromTo(roleRotator, { y: 8 }, { y: 0, opacity: 1, duration: 0.32, ease: 'power3.out' });
    });

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const interactiveHeadings = document.querySelectorAll('.hero h1, .section-heading h2, .contact h2');
        interactiveHeadings.forEach((heading) => {
            heading.addEventListener('pointermove', (event) => {
                const bounds = heading.getBoundingClientRect();
                const x = (event.clientX - bounds.left) / bounds.width - 0.5;
                const y = (event.clientY - bounds.top) / bounds.height - 0.5;
                gsap.to(heading, { x: x * 5, y: y * 3, duration: 0.45, ease: 'power2.out', overwrite: true });
            });
            heading.addEventListener('pointerleave', () => gsap.to(heading, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.55)' }));
        });
    }
}

document.querySelectorAll('.tool-mark img').forEach((image) => {
    image.addEventListener('error', () => image.closest('.tool-mark').classList.add('icon-fallback'));
});

const canTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (canTilt) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
        card.addEventListener('pointermove', (event) => {
            const bounds = card.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            card.style.setProperty('--pointer-x', `${(x + 0.5) * 100}%`);
            card.style.setProperty('--pointer-y', `${(y + 0.5) * 100}%`);
            card.style.transform = `perspective(900px) rotateY(${x * 3}deg) rotateX(${y * -3}deg) translateY(-2px)`;
        });
        card.addEventListener('pointerleave', () => {
            card.style.transform = '';
            card.style.removeProperty('--pointer-x');
            card.style.removeProperty('--pointer-y');
        });
    });
}

const canvas = document.querySelector('#hero-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.set(0, 0, 8.6);

const sculpture = new THREE.Group();
scene.add(sculpture);

const coreGeometry = new THREE.IcosahedronGeometry(1.05, 2);
const core = new THREE.Mesh(coreGeometry, new THREE.MeshPhysicalMaterial({
    color: 0x315cff,
    metalness: 0.72,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
    flatShading: true
}));
sculpture.add(core);

const innerCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.52, 1),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: 0.65 })
);
sculpture.add(innerCore);

const orbitMaterial = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.72 });
const orbitA = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.009, 8, 160), orbitMaterial);
orbitA.rotation.set(0.9, 0.24, 0.25);
sculpture.add(orbitA);
const orbitB = new THREE.Mesh(new THREE.TorusGeometry(1.83, 0.006, 8, 160), new THREE.MeshBasicMaterial({ color: 0x718cff, transparent: true, opacity: 0.56 }));
orbitB.rotation.set(1.7, 0.48, -0.5);
sculpture.add(orbitB);

const nodes = new THREE.Group();
const nodeGeometry = new THREE.SphereGeometry(0.055, 12, 12);
for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2;
    const node = new THREE.Mesh(nodeGeometry, new THREE.MeshBasicMaterial({ color: index % 3 === 0 ? 0x22d3ee : 0xe7f0ff }));
    node.position.set(Math.cos(angle) * 1.58, Math.sin(angle) * 0.62, Math.sin(angle) * 1.35);
    nodes.add(node);
}
sculpture.add(nodes);

const starPositions = new Float32Array(240 * 3);
for (let index = 0; index < starPositions.length; index += 3) {
    starPositions[index] = (Math.random() - 0.5) * 6.6;
    starPositions[index + 1] = (Math.random() - 0.5) * 5.6;
    starPositions[index + 2] = (Math.random() - 0.5) * 3;
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0x91a9eb, size: 0.018, transparent: true, opacity: 0.6 }));
scene.add(stars);

scene.add(new THREE.AmbientLight(0x9db7ff, 1.5));
const keyLight = new THREE.PointLight(0x22d3ee, 25, 12);
keyLight.position.set(2, 2, 3);
scene.add(keyLight);
const blueLight = new THREE.PointLight(0x315cff, 32, 12);
blueLight.position.set(-2, -1, 2);
scene.add(blueLight);

let pointerX = 0;
let pointerY = 0;
canvas.addEventListener('pointermove', (event) => {
    const bounds = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.7;
    pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.5;
});
canvas.addEventListener('pointerleave', () => {
    pointerX = 0;
    pointerY = 0;
});

const resizeObserver = new ResizeObserver(() => {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.updateProjectionMatrix();
});
resizeObserver.observe(canvas.parentElement);

const clock = new THREE.Clock();
function render() {
    const elapsed = clock.getElapsedTime();
    if (!reducedMotion) {
        sculpture.rotation.y += ((pointerX + elapsed * 0.11) - sculpture.rotation.y) * 0.025;
        sculpture.rotation.x += ((-pointerY + Math.sin(elapsed * 0.24) * 0.07) - sculpture.rotation.x) * 0.025;
        innerCore.rotation.y = -elapsed * 0.12;
        innerCore.rotation.x = elapsed * 0.08;
        stars.rotation.z = Math.sin(elapsed * 0.08) * 0.025;
    }
    renderer.render(scene, camera);
    if (!reducedMotion) requestAnimationFrame(render);
}
render();
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createSoftGoldSprite(isLight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    if (isLight) {
      grad.addColorStop(0, 'rgba(212, 160, 40, 0.85)');
      grad.addColorStop(0.4, 'rgba(184, 139, 35, 0.38)');
      grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
    } else {
      grad.addColorStop(0, 'rgba(255, 243, 196, 1)');
      grad.addColorStop(0.35, 'rgba(232, 185, 72, 0.85)');
      grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const RoyalThreeBackground: React.FC<{ variant?: 'light' | 'dark' }> = ({
  variant = 'light',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isLight = variant === 'light';
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0, 12.5);

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Warm Sunlit Lighting
    const ambient = new THREE.AmbientLight(isLight ? 0xfff5dc : 0xffe6b3, isLight ? 1.8 : 1.1);
    scene.add(ambient);

    const goldLight = new THREE.PointLight(0xffd27d, isLight ? 45 : 38, 42);
    goldLight.position.set(6, 6, 9);
    scene.add(goldLight);

    const roseLight = new THREE.PointLight(isLight ? 0xf5b5a8 : 0xd9385a, isLight ? 24 : 24, 36);
    roseLight.position.set(-6, -4, 7);
    scene.add(roseLight);

    // Metallic Champagne Gold Material
    const goldMaterial = new THREE.MeshStandardMaterial({
      color: isLight ? 0xd4a437 : 0xe8b948,
      metalness: 0.78,
      roughness: 0.25,
      emissive: isLight ? 0x8a6116 : 0x3b2204,
      emissiveIntensity: isLight ? 0.18 : 0.35,
      transparent: true,
      opacity: isLight ? 0.42 : 0.9,
    });

    const softGoldWire = new THREE.MeshStandardMaterial({
      color: isLight ? 0xc28e2b : 0xf6e3a8,
      metalness: 0.55,
      roughness: 0.35,
      wireframe: true,
      transparent: true,
      opacity: isLight ? 0.16 : 0.28,
    });

    // 3D Mandala Group
    const mandalaGroup = new THREE.Group();
    scene.add(mandalaGroup);

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.048, 16, 96), goldMaterial);
    mandalaGroup.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.032, 14, 72), goldMaterial);
    mandalaGroup.add(innerRing);

    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.5, 0.038, 120, 14, 3, 5),
      goldMaterial,
    );
    mandalaGroup.add(knot);

    const aura = new THREE.Mesh(new THREE.IcosahedronGeometry(4.45, 1), softGoldWire);
    mandalaGroup.add(aura);

    const petalGeo = new THREE.OctahedronGeometry(0.15, 0);
    const petals: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, goldMaterial);
      petal.position.set(Math.cos(angle) * 3.8, Math.sin(angle) * 3.8, 0);
      petal.rotation.z = angle;
      mandalaGroup.add(petal);
      petals.push(petal);
    }

    // Floating Marigold / Golden Dust Particles
    const particleCount = isLight ? 240 : 380;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
      speeds[i] = 0.0035 + Math.random() * 0.009;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const glowTex = createSoftGoldSprite(isLight);
    const particleMat = new THREE.PointsMaterial({
      size: isLight ? 0.3 : 0.24,
      map: glowTex,
      transparent: true,
      opacity: isLight ? 0.55 : 0.85,
      depthWrite: false,
      blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Scroll & Mouse Parallax State
    let scrollProgress = 0;
    let smoothScroll = 0;
    let mouseX = 0;
    let mouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = window.scrollY / maxScroll;
    };

    const onPointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);
    onScroll();

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      smoothScroll += (scrollProgress - smoothScroll) * 0.06;
      smoothMouseX += (mouseX - smoothMouseX) * 0.05;
      smoothMouseY += (mouseY - smoothMouseY) * 0.05;

      mandalaGroup.rotation.z = t * 0.07 + smoothScroll * Math.PI * 2;
      mandalaGroup.rotation.x = Math.sin(smoothScroll * Math.PI) * 0.5 + smoothMouseY * 0.16;
      mandalaGroup.rotation.y = smoothScroll * Math.PI * 1.3 + smoothMouseX * 0.22;

      mandalaGroup.position.x = Math.sin(smoothScroll * Math.PI * 2) * 2.4;
      mandalaGroup.position.y = Math.cos(smoothScroll * Math.PI * 1.5) * 0.7;
      // Gentle zoom-on-scroll depth wave
      const zoomWave = 1 + Math.sin(smoothScroll * Math.PI * 2) * 0.12 + Math.sin(t * 0.7) * 0.025;
      mandalaGroup.scale.setScalar(zoomWave);

      knot.rotation.z = -t * 0.12;
      aura.rotation.y = -t * 0.04;

      for (let i = 0; i < petals.length; i++) {
        petals[i].rotation.x = t * 0.7 + i;
      }

      const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let y = posAttr.getY(i) + speeds[i];
        if (y > 9) y = -9;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;

      camera.position.x = smoothMouseX * 0.45;
      camera.position.y = -smoothMouseY * 0.3;
      camera.position.z = 12.5 - smoothScroll * 2.4;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      glowTex.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      goldMaterial.dispose();
      softGoldWire.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
};

'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function ThreeLogo() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const currentMount = mountRef.current;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
    camera.position.z = 5;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    currentMount.appendChild(renderer.domElement);
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    // Bone Geometry
    const boneGroup = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ 
      color: '#F9C784', 
      metalness: 0.3,
      roughness: 0.6,
    });
    
    const shaftGeometry = new THREE.CylinderGeometry(0.3, 0.3, 2, 16);
    const shaft = new THREE.Mesh(shaftGeometry, material);
    
    const endGeometry = new THREE.SphereGeometry(0.5, 16, 16);
    const end1 = new THREE.Mesh(endGeometry, material);
    end1.position.y = 1;
    
    const end2 = new THREE.Mesh(endGeometry, material);
    end2.position.y = -1;

    boneGroup.add(shaft, end1, end2);
    boneGroup.rotation.z = Math.PI / 4;

    scene.add(boneGroup);

    // Animation
    const animate = () => {
      requestAnimationFrame(animate);
      boneGroup.rotation.x += 0.005;
      boneGroup.rotation.y += 0.005;
      renderer.render(scene, camera);
    };

    animate();
    
    // Handle resize
    const handleResize = () => {
        if (!currentMount) return;
        camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    }
    window.addEventListener('resize', handleResize);


    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (currentMount) {
        currentMount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full" />;
}

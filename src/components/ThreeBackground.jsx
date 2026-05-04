import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, mount.clientWidth / mount.clientHeight, 0.1, 1000);
    camera.position.z = 7;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const geometry = new THREE.IcosahedronGeometry(1, 1);
    const material = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      roughness: 0.35,
      metalness: 0.55,
      transparent: true,
      opacity: 0.78,
    });

    const group = new THREE.Group();
    const meshes = Array.from({ length: 14 }, (_, index) => {
      const mesh = new THREE.Mesh(geometry, material.clone());
      mesh.material.color.set(index % 3 === 0 ? 0x36d399 : index % 3 === 1 ? 0xfb7185 : 0x22d3ee);
      mesh.scale.setScalar(0.16 + Math.random() * 0.38);
      mesh.position.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5);
      group.add(mesh);
      return mesh;
    });
    scene.add(group);

    const light = new THREE.PointLight(0xffffff, 2.8);
    light.position.set(4, 5, 7);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));

    let frameId;
    const animate = () => {
      group.rotation.y += 0.0025;
      group.rotation.x += 0.001;
      meshes.forEach((mesh, index) => {
        mesh.position.y += Math.sin(Date.now() * 0.001 + index) * 0.0015;
        mesh.rotation.x += 0.01;
        mesh.rotation.y += 0.007;
      });
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };

    const resize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };

    animate();
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      renderer.dispose();
      geometry.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="pointer-events-none absolute inset-0 -z-10 opacity-80" />;
}

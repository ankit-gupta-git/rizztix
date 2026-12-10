import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function FloatingTicketSculpture() {
  const groupRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();

  const particlePositions = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    return positions;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.45) * 0.35 + state.pointer.x * 0.25;
      groupRef.current.rotation.x = Math.cos(t * 0.35) * 0.12 - state.pointer.y * 0.15;
      groupRef.current.position.y = Math.sin(t * 0.9) * 0.16;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.25;
      ring1Ref.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.4) * 0.1;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.18;
      ring2Ref.current.rotation.y = Math.cos(t * 0.3) * 0.25;
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[4, 3, 4]} intensity={2.4} color="#8b5cf6" />
      <pointLight position={[-4, -2, 3]} intensity={1.8} color="#ff6b4a" />
      <directionalLight position={[0, 5, 2]} intensity={0.8} color="#e0e7ff" />

      <group ref={groupRef} position={[0, 0, 0]}>
        {/* Sculpted Luxury Pass Body */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.5, 1.45, 0.12]} />
          <meshPhysicalMaterial
            color="#151728"
            metalness={0.85}
            roughness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.1}
            iridescence={0.85}
            iridescenceIOR={1.4}
          />
        </mesh>

        {/* Glowing Electric Violet Accent Strip */}
        <mesh position={[-0.78, 0, 0.07]}>
          <boxGeometry args={[0.14, 1.15, 0.02]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#7c3aed"
            emissiveIntensity={2.2}
            roughness={0.2}
          />
        </mesh>

        {/* Warm Coral Holographic Crest */}
        <mesh position={[0.55, 0.18, 0.075]}>
          <octahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial
            color="#ff6b4a"
            emissive="#ff6b4a"
            emissiveIntensity={1.6}
            metalness={0.6}
            roughness={0.15}
          />
        </mesh>

        {/* Metallic Stub Divider */}
        <mesh position={[0.1, -0.34, 0.07]}>
          <boxGeometry args={[1.35, 0.035, 0.015]} />
          <meshStandardMaterial color="#a5b4fc" metalness={0.9} roughness={0.15} />
        </mesh>

        {/* Orbital Dimensional Rings */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[2.05, 0.018, 16, 120]} />
          <meshStandardMaterial
            color="#818cf8"
            emissive="#6366f1"
            emissiveIntensity={1.5}
            transparent
            opacity={0.75}
          />
        </mesh>

        <mesh ref={ring2Ref} rotation={[Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[2.35, 0.014, 16, 120]} />
          <meshStandardMaterial
            color="#ff8a6b"
            emissive="#ff6b4a"
            emissiveIntensity={1.3}
            transparent
            opacity={0.55}
          />
        </mesh>
      </group>

      {/* Atmospheric Stage Particles */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particlePositions.length / 3}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.038}
          color="#c7d2fe"
          transparent
          opacity={0.55}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}

export default function HeroCanvas3D() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isSmallScreen = typeof window !== 'undefined' && window.innerWidth < 768;

    if (!prefersReducedMotion && !isSmallScreen) {
      setEnabled(true);
    }
  }, []);

  if (!enabled) {
    return null;
  }

  return (
    <div
      className="pointer-events-none relative h-[340px] lg:h-[430px] w-full"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.4], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <FloatingTicketSculpture />
      </Canvas>
    </div>
  );
}

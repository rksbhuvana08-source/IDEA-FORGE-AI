import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function CoreMesh() {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((_state, delta) => {
    if (outerRef.current) {
      outerRef.current.rotation.y += delta * 0.25;
      outerRef.current.rotation.x += delta * 0.1;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= delta * 0.4;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.35;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x -= delta * 0.28;
    }
  });

  return (
    <group>
      {/* Inner Plasma Core */}
      <mesh ref={innerRef}>
        <icosahedronGeometry args={[1.05, 2]} />
        <meshStandardMaterial
          color="#0ea5e9"
          emissive="#22d3ee"
          emissiveIntensity={0.65}
          roughness={0.25}
          metalness={0.8}
        />
      </mesh>

      {/* Outer Holographic Wireframe */}
      <mesh ref={outerRef}>
        <icosahedronGeometry args={[1.55, 1]} />
        <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.45} />
      </mesh>

      {/* Orbital Ring 1 */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.3, 0]}>
        <torusGeometry args={[2.05, 0.02, 12, 72]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.75} />
      </mesh>

      {/* Orbital Ring 2 */}
      <mesh ref={ring2Ref} rotation={[-Math.PI / 4, -0.4, 0]}>
        <torusGeometry args={[2.35, 0.015, 12, 72]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

export const InnovationCore3D: React.FC<{ className?: string }> = ({ className = 'h-[340px] w-full' }) => {
  return (
    <div className={`relative ${className}`}>
      <div className="pointer-events-none absolute inset-0 rounded-full bg-cyan-500/15 blur-3xl" />
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 5.4], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[5, 5, 5]} intensity={1.8} color="#22d3ee" />
        <pointLight position={[-5, -4, 3]} intensity={1.4} color="#8b5cf6" />
        <CoreMesh />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
      </Canvas>
    </div>
  );
};

import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, OrbitControls, ContactShadows, Environment } from '@react-three/drei';

function Model({ mousePos }) {
  const { scene } = useGLTF('/kadex-dancer.glb');
  const groupRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (!groupRef.current) return;

    // Smooth subtle floating & rhythmic breathing motion
    groupRef.current.position.y = -0.1 + Math.sin(t * 2) * 0.05;
    
    // Slow elegant rotation with gentle mouse tracking
    groupRef.current.rotation.y = Math.sin(t * 0.8) * 0.4 + (mousePos.x * 0.35);
    groupRef.current.rotation.x = Math.cos(t * 1.1) * 0.05 + (mousePos.y * 0.15);
  });

  return (
    <group ref={groupRef} position={[0, -0.1, 0]}>
      {/* Centered with calibrated scale so the whole dancer is completely visible */}
      <primitive object={scene} scale={1.25} position={[0, -0.4, 0]} />
    </group>
  );
}

export default function KadexDancerCanvas({ mousePos }) {
  return (
    <Canvas
      camera={{ position: [0, 0.4, 3.8], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      className="dancer-3d-canvas"
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[4, 6, 4]} intensity={2.2} />
      <directionalLight position={[-4, 3, -2]} intensity={1.2} color="#f1f5f9" />
      <pointLight position={[0, -1, 2]} intensity={0.6} />

      <Suspense fallback={null}>
        <Model mousePos={mousePos} />
        
        {/* Soft realistic ground shadow */}
        <ContactShadows 
          position={[0, -1.2, 0]} 
          opacity={0.45} 
          scale={4.5} 
          blur={2.5} 
          far={3} 
        />
        <Environment preset="city" />
      </Suspense>

      <OrbitControls 
        enableZoom={false} 
        enablePan={false}
        maxPolarAngle={Math.PI / 1.8} 
        minPolarAngle={Math.PI / 2.5}
        rotateSpeed={0.6}
      />
    </Canvas>
  );
}

useGLTF.preload('/kadex-dancer.glb');

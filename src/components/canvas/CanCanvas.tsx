'use client';

import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import CanScene from './CanScene';

interface CanCanvasProps {
  visible?: boolean;
}

export default function CanCanvas({ visible = true }: CanCanvasProps) {
  return (
    <div
      className={`fixed inset-0 z-10 pointer-events-none transition-opacity duration-500 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 6.85], fov: 30, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.98,
        }}
      >
        <CanScene />
      </Canvas>
    </div>
  );
}

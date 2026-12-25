'use client';

import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import MojoCan from './MojoCan';

export default function CanScene() {
  return (
    <>
      {/* Studio Environment with balanced neutral-gray cyclorama + key/negative-fill/rim contrast */}
      <Environment resolution={512} frames={1}>
        {/* Neutral medium-gray cyclorama sphere for authentic silver-gray metal base reflection */}
        <mesh scale={50}>
          <sphereGeometry args={[1, 64, 32]} />
          <meshBasicMaterial color="#6B7280" side={THREE.BackSide} />
        </mesh>

        {/* Bright front-left vertical studio softbox for crisp elongated highlight along rim & cylinder */}
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#FFFFFF"
          scale={[3.6, 14, 1]}
          position={[-5.2, 0.5, 5.4]}
          target={[0, 0, 0]}
        />

        {/* Adjacent vertical dark negative-fill panel for authentic metallic silver contrast */}
        <Lightformer
          form="rect"
          color="#1F242D"
          intensity={1}
          scale={[2.6, 14, 1]}
          position={[2.6, 0.4, 5.6]}
          target={[0, 0, 0]}
        />

        {/* Soft back-right vertical rim strip to cleanly separate the aluminum edge from the backdrop */}
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#FFFFFF"
          scale={[3.6, 14, 1]}
          position={[5.6, 0.5, -4.2]}
          target={[0, 0, 0]}
        />

        {/* Gentle overhead ring to catch the rolled top lip cleanly */}
        <Lightformer
          form="ring"
          intensity={1.7}
          color="#FFFFFF"
          scale={5.5}
          position={[0, 7.5, 2.0]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Clean studio lights keeping deep blacks and rich label saturation */}
      <directionalLight position={[-3.8, 5.2, 6.2]} intensity={0.85} color="#FFFFFF" />
      <directionalLight position={[4.5, 2.0, -4.0]} intensity={0.35} color="#F2F6FC" />
      <ambientLight intensity={0.32} color="#FFFFFF" />

      <MojoCan />
    </>
  );
}

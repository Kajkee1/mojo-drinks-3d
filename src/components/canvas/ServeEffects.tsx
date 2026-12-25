'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { canScrollState } from '@/lib/mojoData';

function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface BubbleSeed {
  angle: number;
  radius: number;
  yOffset: number;
  size: number;
  speed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
}

const BUBBLE_COUNT = 56;

interface CanSpatialServeEffectsProps {
  rigRef: React.RefObject<THREE.Group>;
}

/**
 * Clean, lightweight spatial Serve 3D accompaniment (zero 3D ice cubes or droplet spheres):
 * 1) Dynamic studio rim light transitioning from crisp cool icy light (Modes 1–2) to warm golden-hour peach (Mode 3)
 * 2) 56 delicate, small glossy 3D carbonation bubbles (InstancedMesh) rising smoothly ONLY in Zero-Proof Spritz
 */
export function CanSpatialServeEffects({
  rigRef,
}: CanSpatialServeEffectsProps) {
  const stageRef = useRef<THREE.Group>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const bubblesRef = useRef<THREE.InstancedMesh>(null);
  const bubbleMatRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const dampedPresenceRef = useRef(0);
  const dampedModeRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const coolColor = useMemo(() => new THREE.Color('#C4ECFF'), []);
  const iceColor = useMemo(() => new THREE.Color('#E2F5FF'), []);
  const warmColor = useMemo(() => new THREE.Color('#FFB169'), []);
  const blendedColor = useMemo(() => new THREE.Color(), []);

  const bubbleGeom = useMemo(() => new THREE.SphereGeometry(1, 16, 12), []);

  const bubbleSeeds = useMemo<BubbleSeed[]>(() => {
    const rand = createRng(88319);
    const items: BubbleSeed[] = [];

    for (let i = 0; i < BUBBLE_COUNT; i++) {
      let angle = rand() * Math.PI * 2;
      let radius = 0.68 + rand() * 0.68;
      if (Math.cos(angle) > 0.5) {
        angle += angle > 0 ? 0.72 : -0.72;
        radius = 0.78 + rand() * 0.58;
      }

      items.push({
        angle,
        radius,
        yOffset: rand() * 3.4,
        size: 0.011 + Math.pow(rand(), 1.8) * 0.024,
        speed: 0.36 + rand() * 0.44,
        swayAmp: 0.035 + rand() * 0.05,
        swayFreq: 1.4 + rand() * 1.3,
        phase: rand() * Math.PI * 2,
      });
    }
    return items;
  }, []);

  useEffect(() => {
    return () => {
      bubbleGeom.dispose();
    };
  }, [bubbleGeom]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    if (stageRef.current && rigRef.current) {
      stageRef.current.position.copy(rigRef.current.position);
      stageRef.current.scale.copy(rigRef.current.scale);
    }

    const presence = THREE.MathUtils.damp(
      dampedPresenceRef.current,
      canScrollState.servePresence,
      5.5,
      dt
    );
    dampedPresenceRef.current = presence;

    const mode = THREE.MathUtils.damp(
      dampedModeRef.current,
      canScrollState.serveModeValue,
      5.5,
      dt
    );
    dampedModeRef.current = mode;

    const wCold = Math.max(0, 1 - mode) * presence;
    const wIce = Math.max(0, 1 - Math.abs(mode - 1)) * presence;
    const wSpritz = Math.max(0, mode - 1) * presence;

    // 1. Dynamic studio rim light (cool icy blue-white in chilled modes -> warm golden-hour peach in Spritz)
    if (rimLightRef.current) {
      if (mode <= 1) {
        blendedColor.copy(coolColor).lerp(iceColor, Math.max(0, mode));
      } else {
        blendedColor.copy(iceColor).lerp(warmColor, Math.min(1, mode - 1));
      }
      rimLightRef.current.color.copy(blendedColor);

      const lx = THREE.MathUtils.lerp(1.55, -1.65, wSpritz);
      const ly = THREE.MathUtils.lerp(0.65, 1.05, wSpritz);
      const lz = THREE.MathUtils.lerp(-1.05, -0.75, wSpritz);
      rimLightRef.current.position.set(lx, ly, lz);
      rimLightRef.current.intensity = wCold * 3.4 + wIce * 3.2 + wSpritz * 4.2;
    }

    // 2. Delicate rising glossy 3D carbonation bubbles ONLY in Zero-Proof Spritz
    if (bubblesRef.current && bubbleMatRef.current) {
      const showBubbles = wSpritz > 0.008;
      bubblesRef.current.visible = showBubbles;

      if (showBubbles) {
        const easeSpritz = 1 - Math.pow(1 - wSpritz, 2.2);
        bubbleMatRef.current.opacity = easeSpritz * 0.42;
        const heightSpan = 3.4;

        for (let i = 0; i < bubbleSeeds.length; i++) {
          const b = bubbleSeeds[i];
          const rawY =
            (((b.yOffset + t * b.speed) % heightSpan) + heightSpan) %
            heightSpan;
          const y = -1.7 + rawY;

          const swayAngle = b.angle + Math.sin(t * b.swayFreq + b.phase) * 0.07;
          const x =
            Math.sin(swayAngle) * b.radius +
            Math.sin(t * b.swayFreq + b.phase) * b.swayAmp;
          const z = Math.cos(swayAngle) * b.radius;

          const inFade = Math.min(1, rawY / 0.42);
          const outFade = Math.min(1, (heightSpan - rawY) / 0.5);
          const s = b.size * easeSpritz * Math.min(inFade, outFade);

          dummy.position.set(x, y, z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(s);
          dummy.updateMatrix();
          bubblesRef.current.setMatrixAt(i, dummy.matrix);
        }
        bubblesRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group ref={stageRef} name="can-spatial-serve-effects">
      <pointLight
        ref={rimLightRef}
        position={[1.55, 0.65, -1.05]}
        color="#C4ECFF"
        intensity={0}
        distance={6.8}
        decay={2}
      />

      <instancedMesh
        ref={bubblesRef}
        args={[bubbleGeom, undefined, BUBBLE_COUNT]}
        visible={false}
        renderOrder={2}
      >
        <meshPhysicalMaterial
          ref={bubbleMatRef}
          color="#FFFFFF"
          transparent
          opacity={0}
          roughness={0.02}
          metalness={0.06}
          clearcoat={1}
          clearcoatRoughness={0.02}
          reflectivity={1}
          envMapIntensity={2.6}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}

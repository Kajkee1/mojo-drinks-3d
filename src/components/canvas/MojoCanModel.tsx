'use client';

import * as THREE from 'three';
import type { CondensationMaps } from '@/lib/condensationMaps';

export const CAN_BODY_RADIUS = 0.55;
export const CAN_TOTAL_HEIGHT = 2.746; // y from -1.372 to +1.374

export interface CanGeometryBundle {
  bottom: THREE.LatheGeometry;
  body: THREE.LatheGeometry;
  top: THREE.LatheGeometry;
  pullTab: THREE.ExtrudeGeometry;
  scoreRing: THREE.TorusGeometry;
  rivet: THREE.CylinderGeometry;
  dispose: () => void;
}

/**
 * Builds high-precision, C²-smooth LatheGeometry meshes (128 radial segments)
 * for a 330ml sleek aluminum can with zero pinched poles or facet lines.
 */
export function createCanGeometries(): CanGeometryBundle {
  // 1. SMOOTH CONCAVE BOTTOM DOME, STANDING FOOT FILLET & LOWER TAPER
  const bottomPts: THREE.Vector2[] = [];

  const domeSteps = 20;
  for (let i = 0; i <= domeSteps; i++) {
    const t = i / domeSteps;
    const r = 0.001 + t * (0.405 - 0.001);
    const y = -1.238 - (1.356 - 1.238) * Math.pow(t, 2.2);
    bottomPts.push(new THREE.Vector2(r, y));
  }

  const footSteps = 16;
  const footCenterR = 0.432;
  const footCenterY = -1.348;
  const footRad = 0.022;
  for (let i = 1; i <= footSteps; i++) {
    const t = i / footSteps;
    const ang = ((-145 + t * 120) * Math.PI) / 180;
    bottomPts.push(
      new THREE.Vector2(
        footCenterR + Math.cos(ang) * footRad,
        footCenterY + Math.sin(ang) * footRad
      )
    );
  }

  const lastFoot = bottomPts[bottomPts.length - 1];
  const botTaperSteps = 22;
  for (let i = 1; i <= botTaperSteps; i++) {
    const t = i / botTaperSteps;
    const s = 0.5 - 0.5 * Math.cos(Math.PI * t);
    const r = lastFoot.x + (CAN_BODY_RADIUS - lastFoot.x) * s;
    const y = lastFoot.y + (-1.22 - lastFoot.y) * t;
    bottomPts.push(new THREE.Vector2(r, y));
  }

  const bottom = new THREE.LatheGeometry(bottomPts, 128);
  bottom.computeVertexNormals();

  // 2. SEPARATE CYLINDRICAL PRINTED LABEL BODY
  const bodyPts: THREE.Vector2[] = [];
  const yStart = -1.22;
  const yEnd = 1.14;
  for (let i = 0; i <= 16; i++) {
    bodyPts.push(
      new THREE.Vector2(CAN_BODY_RADIUS, yStart + (i / 16) * (yEnd - yStart))
    );
  }
  const body = new THREE.LatheGeometry(bodyPts, 128, Math.PI, Math.PI * 2);
  body.computeVertexNormals();

  // 3. SMOOTH C² SHOULDER TAPER, ROLLED TOP CHIME RIM & RECESSED LID
  const topPts: THREE.Vector2[] = [];

  const neckSteps = 28;
  const neckStartY = 1.14;
  const neckEndY = 1.326;
  const neckEndR = 0.484;
  for (let i = 0; i <= neckSteps; i++) {
    const t = i / neckSteps;
    const s = 0.5 - 0.5 * Math.cos(Math.PI * t);
    const r = CAN_BODY_RADIUS + (neckEndR - CAN_BODY_RADIUS) * s;
    const y = neckStartY + (neckEndY - neckStartY) * t;
    topPts.push(new THREE.Vector2(r, y));
  }

  const rimCenterR = 0.486;
  const rimCenterY = 1.351;
  const rimRad = 0.019;
  const rimSteps = 24;
  for (let i = 1; i <= rimSteps; i++) {
    const t = i / rimSteps;
    const ang = ((-95 + t * 275) * Math.PI) / 180;
    topPts.push(
      new THREE.Vector2(
        rimCenterR + Math.cos(ang) * rimRad,
        rimCenterY + Math.sin(ang) * rimRad
      )
    );
  }

  const grooveCenterR = 0.448;
  const grooveCenterY = 1.334;
  const grooveRad = 0.019;
  const grooveSteps = 14;
  for (let i = 1; i <= grooveSteps; i++) {
    const t = i / grooveSteps;
    const ang = ((0 - t * 180) * Math.PI) / 180;
    topPts.push(
      new THREE.Vector2(
        grooveCenterR + Math.cos(ang) * grooveRad,
        grooveCenterY + Math.sin(ang) * grooveRad
      )
    );
  }

  const lidSteps = 10;
  const lidOuterR = 0.429;
  for (let i = 1; i <= lidSteps; i++) {
    const t = i / lidSteps;
    const r = lidOuterR + (0.001 - lidOuterR) * t;
    const y = 1.334 + 0.008 * Math.min(1, t * 3.5);
    topPts.push(new THREE.Vector2(r, y));
  }

  const top = new THREE.LatheGeometry(topPts, 128);
  top.computeVertexNormals();

  // 4. Sculpted Stay-On-Tab (SOT) Pull-Tab
  const outer = new THREE.Shape();
  outer.absarc(0, 0.095, 0.072, 0, Math.PI, false);
  outer.lineTo(-0.062, -0.09);
  outer.absarc(0, -0.09, 0.062, Math.PI, Math.PI * 2, false);
  outer.lineTo(0.072, 0.095);

  const fingerHole = new THREE.Path();
  fingerHole.absarc(0, 0.095, 0.042, 0, Math.PI * 2, true);
  outer.holes.push(fingerHole);

  const frontHole = new THREE.Path();
  frontHole.absarc(0, -0.068, 0.032, 0, Math.PI * 2, true);
  outer.holes.push(frontHole);

  const pullTab = new THREE.ExtrudeGeometry(outer, {
    depth: 0.011,
    bevelEnabled: true,
    bevelThickness: 0.0032,
    bevelSize: 0.0032,
    bevelSegments: 3,
    curveSegments: 24,
  });
  pullTab.rotateX(Math.PI / 2);
  pullTab.computeVertexNormals();

  const scoreRing = new THREE.TorusGeometry(0.135, 0.0042, 10, 40);
  const rivet = new THREE.CylinderGeometry(0.024, 0.028, 0.022, 24);

  return {
    bottom,
    body,
    top,
    pullTab,
    scoreRing,
    rivet,
    dispose: () => {
      bottom.dispose();
      body.dispose();
      top.dispose();
      pullTab.dispose();
      scoreRing.dispose();
      rivet.dispose();
    },
  };
}

interface MojoCanModelProps {
  geometries: CanGeometryBundle;
  labelTexture: THREE.Texture | undefined;
  roughnessMap?: THREE.Texture | null;
  condensationMaps?: CondensationMaps | null;
  bodyMatRef?: React.RefObject<THREE.MeshPhysicalMaterial>;
  topMatRef?: React.RefObject<THREE.MeshPhysicalMaterial>;
  fadeMeshRef?: React.RefObject<THREE.Mesh>;
  fadeMatRef?: React.RefObject<THREE.MeshPhysicalMaterial>;
}

/**
 * Photorealistic 330ml sleek aluminum MOJO can with PBR procedural micro-condensation maps
 * (normalMap + clearcoatNormalMap + clearcoatRoughnessMap) whose intensity smoothly scales from 0 -> 1 in Serve chilled modes.
 */
export default function MojoCanModel({
  geometries,
  labelTexture,
  roughnessMap,
  condensationMaps,
  bodyMatRef,
  topMatRef,
  fadeMeshRef,
  fadeMatRef,
}: MojoCanModelProps) {
  return (
    <group>
      {/* SEPARATE MESH GROUP 1: SATIN BRUSHED ALUMINUM BOTTOM CAP */}
      <group name="aluminum-bottom">
        <mesh geometry={geometries.bottom}>
          <meshPhysicalMaterial
            color="#D4D8DF"
            metalness={0.92}
            roughness={0.25}
            roughnessMap={roughnessMap ?? undefined}
            envMapIntensity={1.15}
          />
        </mesh>
      </group>

      {/* SEPARATE MESH GROUP 2: PRINTED ALUMINUM BODY WITH DYNAMIC CONDENSATION MAPS */}
      <group name="printed-label-body">
        <mesh geometry={geometries.body}>
          <meshPhysicalMaterial
            ref={bodyMatRef}
            map={labelTexture}
            roughnessMap={roughnessMap ?? undefined}
            normalMap={condensationMaps?.normalMap ?? undefined}
            normalScale={new THREE.Vector2(0, 0)}
            clearcoatNormalMap={condensationMaps?.normalMap ?? undefined}
            clearcoatNormalScale={new THREE.Vector2(0, 0)}
            clearcoatRoughnessMap={condensationMaps?.roughnessMap ?? undefined}
            metalness={0.08}
            roughness={0.48}
            clearcoat={0.06}
            clearcoatRoughness={0.35}
            envMapIntensity={0.45}
          />
        </mesh>

        {/* Smooth crossfade overlay shell for flavor transitions */}
        {fadeMeshRef && fadeMatRef && (
          <mesh
            ref={fadeMeshRef}
            geometry={geometries.body}
            scale={[1.002, 1, 1.002]}
            visible={false}
          >
            <meshPhysicalMaterial
              ref={fadeMatRef}
              map={labelTexture}
              roughnessMap={roughnessMap ?? undefined}
              transparent
              opacity={0}
              depthWrite={false}
              metalness={0.08}
              roughness={0.48}
              clearcoat={0.06}
              clearcoatRoughness={0.35}
              envMapIntensity={0.45}
            />
          </mesh>
        )}
      </group>

      {/* SEPARATE MESH GROUP 3: ALUMINUM NECK, RIM, LID & PULL-TAB WITH DYNAMIC CONDENSATION */}
      <group name="aluminum-top">
        <mesh geometry={geometries.top}>
          <meshPhysicalMaterial
            ref={topMatRef}
            color="#D4D8DF"
            metalness={0.92}
            roughness={0.25}
            roughnessMap={roughnessMap ?? undefined}
            normalMap={condensationMaps?.normalMap ?? undefined}
            normalScale={new THREE.Vector2(0, 0)}
            clearcoatNormalMap={condensationMaps?.normalMap ?? undefined}
            clearcoatNormalScale={new THREE.Vector2(0, 0)}
            clearcoatRoughnessMap={condensationMaps?.roughnessMap ?? undefined}
            clearcoat={0}
            clearcoatRoughness={0.25}
            envMapIntensity={1.15}
          />
        </mesh>

        <group position={[0, 1.344, 0]}>
          <mesh
            geometry={geometries.scoreRing}
            position={[0, 0.001, -0.145]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[0.88, 1.12, 1]}
          >
            <meshStandardMaterial
              color="#D4D8DF"
              metalness={0.92}
              roughness={0.28}
              envMapIntensity={1.1}
            />
          </mesh>

          <mesh geometry={geometries.rivet} position={[0, 0.011, 0.015]}>
            <meshStandardMaterial
              color="#D4D8DF"
              metalness={0.92}
              roughness={0.25}
              envMapIntensity={1.15}
            />
          </mesh>

          <mesh
            geometry={geometries.pullTab}
            position={[0, 0.02, 0.04]}
            rotation={[-0.05, 0, 0]}
          >
            <meshPhysicalMaterial
              color="#D4D8DF"
              metalness={0.92}
              roughness={0.25}
              envMapIntensity={1.15}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

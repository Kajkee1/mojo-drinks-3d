'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { canScrollState, type FlavorId } from '@/lib/mojoData';
import {
  createContextFlavorTextures,
  createMatteAluminumRoughnessTexture,
  subscribeFlavorCanvasRefresh,
} from '@/lib/canLabelGenerator';
import { createCondensationMaps } from '@/lib/condensationMaps';
import MojoCanModel, { createCanGeometries } from './MojoCanModel';
import { CanSpatialServeEffects } from './ServeEffects';

export default function MojoCan() {
  const { size, camera } = useThree();

  const rigRef = useRef<THREE.Group>(null);
  const bodyMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const topMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const fadeMeshRef = useRef<THREE.Mesh>(null);
  const fadeMatRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const currentFlavorRef = useRef<FlavorId>(canScrollState.activeFlavor);
  const fadeAlphaRef = useRef<number>(0);
  const spinOffsetRef = useRef<number>(0);

  // Tactile underdamped torsional spring for Serve mode switches
  const serveSpringAngleRef = useRef<number>(0);
  const serveSpringVelRef = useRef<number>(0);

  // Smoothly damped PBR condensation wetness (0 in Hero/Story/Pack/Spritz -> 1 in Ice Cold & Crushed Ice)
  const dampedWetnessRef = useRef<number>(0);

  const geometries = useMemo(() => createCanGeometries(), []);
  const aluRoughTex = useMemo(() => createMatteAluminumRoughnessTexture(), []);
  const flavorTextures = useMemo(() => createContextFlavorTextures(), []);
  const condensationMaps = useMemo(() => createCondensationMaps(), []);

  useEffect(() => {
    const unsub = subscribeFlavorCanvasRefresh(() => {
      if (!flavorTextures) return;
      Object.values(flavorTextures).forEach((tex) => {
        tex.needsUpdate = true;
      });
    });
    return () => {
      unsub();
    };
  }, [flavorTextures]);

  useEffect(() => {
    return () => {
      geometries.dispose();
      aluRoughTex?.dispose();
      condensationMaps?.dispose();
      if (flavorTextures) {
        Object.values(flavorTextures).forEach((tex) => tex.dispose());
      }
    };
  }, [geometries, aluRoughTex, condensationMaps, flavorTextures]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    // 1. Smooth flavor label texture crossfade
    if (canScrollState.activeFlavor !== currentFlavorRef.current) {
      const prevFlavor = currentFlavorRef.current;
      const nextFlavor = canScrollState.activeFlavor;
      currentFlavorRef.current = nextFlavor;

      if (bodyMatRef.current && flavorTextures?.[nextFlavor]) {
        bodyMatRef.current.map = flavorTextures[nextFlavor];
        bodyMatRef.current.needsUpdate = true;
      }
      if (fadeMatRef.current && flavorTextures?.[prevFlavor]) {
        fadeMatRef.current.map = flavorTextures[prevFlavor];
        fadeMatRef.current.opacity = 1;
        fadeMatRef.current.needsUpdate = true;
      }
      if (fadeMeshRef.current) {
        fadeMeshRef.current.visible = true;
      }
      fadeAlphaRef.current = 1;
    }

    if (fadeAlphaRef.current > 0.004) {
      fadeAlphaRef.current = THREE.MathUtils.damp(
        fadeAlphaRef.current,
        0,
        7.5,
        delta
      );
      if (fadeMatRef.current) {
        fadeMatRef.current.opacity = fadeAlphaRef.current;
      }
      if (fadeAlphaRef.current <= 0.006 && fadeMeshRef.current) {
        fadeAlphaRef.current = 0;
        fadeMeshRef.current.visible = false;
      }
    }

    // 2. Smooth subtle spin impulse on flavor switch
    if (Math.abs(canScrollState.flavorSpinImpulse) > 0.0005) {
      spinOffsetRef.current += canScrollState.flavorSpinImpulse;
      canScrollState.flavorSpinImpulse *= Math.pow(0.86, delta * 60);
    } else {
      canScrollState.flavorSpinImpulse = 0;
      const nearestTurn =
        Math.round(spinOffsetRef.current / (Math.PI * 2)) * Math.PI * 2;
      spinOffsetRef.current = THREE.MathUtils.damp(
        spinOffsetRef.current,
        nearestTurn,
        3.5,
        delta
      );
    }

    // 3. Tactile torsional micro-rotation spring on Serve mode change
    if (canScrollState.serveSwitchImpulse !== 0) {
      serveSpringVelRef.current += canScrollState.serveSwitchImpulse;
      canScrollState.serveSwitchImpulse = 0;
    }
    const springAccel =
      -145 * serveSpringAngleRef.current - 14.5 * serveSpringVelRef.current;
    serveSpringVelRef.current += springAccel * delta;
    serveSpringAngleRef.current += serveSpringVelRef.current * delta;
    if (
      Math.abs(serveSpringAngleRef.current) < 0.0001 &&
      Math.abs(serveSpringVelRef.current) < 0.0001
    ) {
      serveSpringAngleRef.current = 0;
      serveSpringVelRef.current = 0;
    }

    // 4. Smooth PBR condensation maps on printed label & aluminum shoulder
    //    Active ONLY in Ice Cold (0) and Over Crushed Ice (1) inside #serve; exact 0 in Hero/Story/Pack/Spritz!
    const modeWetFactor = Math.min(
      1,
      Math.max(0, (1.75 - canScrollState.serveModeValue) / 0.65)
    );
    const targetWetness = canScrollState.servePresence * modeWetFactor;
    const wetness = THREE.MathUtils.damp(
      dampedWetnessRef.current,
      targetWetness,
      5.2,
      delta
    );
    dampedWetnessRef.current = wetness;

    if (bodyMatRef.current) {
      const nAmp = wetness * 0.52;
      const ccAmp = wetness * 1.15;
      bodyMatRef.current.normalScale.set(nAmp, nAmp);
      bodyMatRef.current.clearcoatNormalScale.set(ccAmp, ccAmp);
      bodyMatRef.current.clearcoat = 0.06 + wetness * 0.58;
      bodyMatRef.current.clearcoatRoughness = THREE.MathUtils.lerp(
        0.35,
        0.05,
        wetness
      );
      bodyMatRef.current.roughness = THREE.MathUtils.lerp(0.48, 0.55, wetness);
      bodyMatRef.current.envMapIntensity = THREE.MathUtils.lerp(
        0.45,
        0.72,
        wetness
      );
    }

    if (topMatRef.current) {
      const topAmp = wetness * 0.36;
      const topCcAmp = wetness * 0.85;
      topMatRef.current.normalScale.set(topAmp, topAmp);
      topMatRef.current.clearcoatNormalScale.set(topCcAmp, topCcAmp);
      topMatRef.current.clearcoat = wetness * 0.55;
      topMatRef.current.clearcoatRoughness = THREE.MathUtils.lerp(
        0.25,
        0.05,
        wetness
      );
    }

    // 5. Responsive framing (1440px Desktop / Tablet / 390px Mobile)
    const isMobile = size.width < 768;
    const isTablet = size.width >= 768 && size.width < 1024;

    const targetScale = isMobile
      ? canScrollState.mobileScale
      : isTablet
      ? canScrollState.desktopScale * 0.86
      : canScrollState.desktopScale;

    const targetX = isMobile
      ? 0
      : isTablet
      ? canScrollState.posX * 0.7
      : canScrollState.posX;

    const idleBob = Math.sin(t * 1.2) * (isMobile ? 0.018 : 0.032);
    const idleSway = Math.cos(t * 0.9) * 0.014;

    const serveOffsetY = isMobile
      ? canScrollState.servePosYOffset * 0.35
      : canScrollState.servePosYOffset;

    const targetY =
      (isMobile ? canScrollState.mobilePosY : canScrollState.posY) +
      serveOffsetY +
      idleBob;

    const targetCamZ =
      (isMobile ? canScrollState.camZ + 0.85 : canScrollState.camZ) +
      canScrollState.serveZoomOffset;

    if (rigRef.current) {
      rigRef.current.position.x = THREE.MathUtils.damp(
        rigRef.current.position.x,
        targetX,
        5.2,
        delta
      );
      rigRef.current.position.y = THREE.MathUtils.damp(
        rigRef.current.position.y,
        targetY,
        5.2,
        delta
      );
      rigRef.current.position.z = THREE.MathUtils.damp(
        rigRef.current.position.z,
        canScrollState.posZ,
        5.2,
        delta
      );

      rigRef.current.rotation.x = THREE.MathUtils.damp(
        rigRef.current.rotation.x,
        canScrollState.rotX + canScrollState.serveTiltX,
        5.2,
        delta
      );
      rigRef.current.rotation.y = THREE.MathUtils.damp(
        rigRef.current.rotation.y,
        canScrollState.rotY +
          canScrollState.serveRotYOffset +
          spinOffsetRef.current +
          serveSpringAngleRef.current,
        6.0,
        delta
      );
      rigRef.current.rotation.z = THREE.MathUtils.damp(
        rigRef.current.rotation.z,
        canScrollState.rotZ +
          canScrollState.serveTiltZ +
          idleSway +
          serveSpringAngleRef.current * 0.22,
        5.2,
        delta
      );

      const nextScale = THREE.MathUtils.damp(
        rigRef.current.scale.x,
        targetScale,
        5.8,
        delta
      );
      rigRef.current.scale.setScalar(nextScale);
    }

    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      targetCamZ,
      4.8,
      delta
    );
  });

  const initialTexture = flavorTextures?.[canScrollState.activeFlavor];

  return (
    <>
      <group
        ref={rigRef}
        position={[0, -0.02, 0]}
        rotation={[0.08, 0.04, -0.11]}
        scale={[0.88, 0.88, 0.88]}
      >
        <MojoCanModel
          geometries={geometries}
          labelTexture={initialTexture}
          roughnessMap={aluRoughTex}
          condensationMaps={condensationMaps}
          bodyMatRef={bodyMatRef}
          topMatRef={topMatRef}
          fadeMeshRef={fadeMeshRef}
          fadeMatRef={fadeMatRef}
        />
      </group>

      {/* Dynamic rim light + fine rising glossy carbonation bubbles (Zero-Proof Spritz) */}
      <CanSpatialServeEffects rigRef={rigRef} />
    </>
  );
}

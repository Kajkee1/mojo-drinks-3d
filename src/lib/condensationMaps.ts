import * as THREE from 'three';

function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface CondensationMaps {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

interface DropSpec {
  x: number;
  y: number;
  rx: number;
  ry: number;
  strength: number;
}

/**
 * Generates seamless 1024x1024 high-resolution tangent-space normalMap and paired roughnessMap
 * with hundreds of realistic multi-scale condensation water droplets + chilled dewy mist.
 * Designed so light shimmers genuinely across droplets on both the printed label and aluminum neck.
 */
export function createCondensationMaps(): CondensationMaps | null {
  if (typeof document === 'undefined') return null;

  const size = 1024;
  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = size;
  normalCanvas.height = size;
  const nCtx = normalCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (!nCtx || !rCtx) return null;

  const rand = createRng(624819);

  const nImg = nCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  const nData = nImg.data;
  const rData = rImg.data;

  // 1. Initialize flat normal (128, 128, 255) & chilled foggy satin roughness (~0.56 -> 144)
  for (let i = 0; i < size * size; i++) {
    const idx = i * 4;
    // Subtle micro-dew grain in base mist roughness (132..162 -> 0.52..0.63)
    const mistNoise = (rand() - 0.5) * 28;
    const baseRough = Math.max(118, Math.min(176, Math.round(145 + mistNoise)));

    nData[idx] = 128;
    nData[idx + 1] = 128;
    nData[idx + 2] = 255;
    nData[idx + 3] = 255;

    rData[idx] = baseRough;
    rData[idx + 1] = baseRough;
    rData[idx + 2] = baseRough;
    rData[idx + 3] = 255;
  }

  // 2. Scatter non-overlapping multi-scale condensation droplets (medium, small, and micro-dew)
  const drops: DropSpec[] = [];

  const tryPlace = (
    targetCount: number,
    minR: number,
    maxR: number,
    minGap: number,
    strength: number
  ) => {
    let placed = 0;
    let tries = 0;
    while (placed < targetCount && tries < targetCount * 14) {
      tries++;
      const x = rand() * size;
      const y = rand() * size;
      const r = minR + Math.pow(rand(), 1.35) * (maxR - minR);
      const rx = r * (0.88 + rand() * 0.22);
      const ry = r * (1.02 + rand() * 0.36); // Natural slight vertical gravity elongation

      let overlaps = false;
      for (let j = 0; j < drops.length; j++) {
        const other = drops[j];
        let dx = Math.abs(x - other.x);
        let dy = Math.abs(y - other.y);
        if (dx > size * 0.5) dx = size - dx;
        if (dy > size * 0.5) dy = size - dy;
        const minDist = Math.max(rx, ry) + Math.max(other.rx, other.ry) + minGap;
        if (dx * dx + dy * dy < minDist * minDist) {
          overlaps = true;
          break;
        }
      }

      if (!overlaps) {
        drops.push({ x, y, rx, ry, strength });
        placed++;
      }
    }
  };

  // Hero medium droplets (catch distinct commercial specular glints)
  tryPlace(95, 7.5, 13.5, 5, 1.0);
  // Secondary small droplets
  tryPlace(280, 3.8, 7.2, 2.5, 0.92);
  // Dense fine micro-condensation mist beads
  tryPlace(1350, 1.4, 3.5, 0.8, 0.72);

  // 3. Rasterize analytical hemispherical droplet normals + mirror-glossy roughness (0.04) seamlessly
  for (let d = 0; d < drops.length; d++) {
    const drop = drops[d];
    const padX = Math.ceil(drop.rx) + 2;
    const padY = Math.ceil(drop.ry) + 2;
    const cx = Math.floor(drop.x);
    const cy = Math.floor(drop.y);

    for (let oy = -padY; oy <= padY; oy++) {
      const py = ((cy + oy) % size + size) % size;
      // Normalized vertical coordinate (-1 top to +1 bottom)
      const nyRaw = (cy + oy - drop.y) / drop.ry;
      // Subtle teardrop width taper near top (-1) and fuller meniscus near bottom (+1)
      const widthMod = nyRaw < 0 ? 1 + nyRaw * 0.16 : 1 + nyRaw * 0.06;

      for (let ox = -padX; ox <= padX; ox++) {
        const px = ((cx + ox) % size + size) % size;
        const nxRaw = (cx + ox - drop.x) / (drop.rx * Math.max(0.55, widthMod));

        const r2 = nxRaw * nxRaw + nyRaw * nyRaw;
        if (r2 >= 1.0) continue;

        // Smooth edge anti-alias feather at droplet rim
        const r = Math.sqrt(r2);
        const edgeMask = r > 0.84 ? (1 - r) / 0.16 : 1;

        // Analytical spherical dome normal with subtle bottom-heavy gravity bulge
        const gravityShift = nyRaw * 0.14;
        const nx = nxRaw * drop.strength * edgeMask;
        // OpenGL tangent-space green channel: +Y up -> negate canvas downward Y
        const ny = -(nyRaw + gravityShift) * drop.strength * edgeMask;
        const nz = Math.sqrt(Math.max(0.08, 1 - Math.min(0.92, nx * nx + ny * ny)));

        const idx = (py * size + px) * 4;
        nData[idx] = Math.max(0, Math.min(255, Math.round(128 + nx * 124)));
        nData[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + ny * 124)));
        nData[idx + 2] = Math.max(0, Math.min(255, Math.round(128 + nz * 127)));

        // Glossy water lens interior (roughness ~0.05 -> value 13) blended smoothly at meniscus rim
        const glossyRough = Math.round(13 + (1 - edgeMask) * 115);
        const existingRough = rData[idx];
        const nextRough = Math.min(existingRough, glossyRough);
        rData[idx] = nextRough;
        rData[idx + 1] = nextRough;
        rData[idx + 2] = nextRough;
      }
    }
  }

  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(2.2, 1.5);
  normalMap.anisotropy = 8;
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2.2, 1.5);
  roughnessMap.anisotropy = 8;
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.needsUpdate = true;

  return {
    normalMap,
    roughnessMap,
    dispose: () => {
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

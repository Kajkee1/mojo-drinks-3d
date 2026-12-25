import * as THREE from 'three';
import {
  FLAVOR_LIST,
  MOJO_FLAVORS,
  type FlavorConfig,
  type FlavorId,
} from '@/lib/mojoData';

export const LABEL_WIDTH = 2048;
export const LABEL_HEIGHT = 1400; // Matches 330ml cylinder circumference/height (1.464) -> 1:1 undistorted geometry

/**
 * Draws seamless organic liquid lava-lamp blobs matching the authentic MOJO cans.
 * Shapes crossing x=0/2048 are drawn wrapped so there is zero visible seam around 360°.
 */
function drawOrganicLiquidBlobs(
  ctx: CanvasRenderingContext2D,
  flavor: FlavorConfig
) {
  ctx.fillStyle = flavor.canBase;
  ctx.fillRect(0, 0, LABEL_WIDTH, LABEL_HEIGHT);

  ctx.fillStyle = flavor.canBlob;

  const drawWrapped = (drawFn: (offsetX: number) => void) => {
    drawFn(0);
    drawFn(-LABEL_WIDTH);
    drawFn(LABEL_WIDTH);
  };

  drawWrapped((ox) => {
    // Upper-left wavy teardrop lobe draping from top shoulder down beside the black circle
    ctx.beginPath();
    ctx.moveTo(ox + 680, -40);
    ctx.bezierCurveTo(ox + 890, -40, ox + 935, 190, ox + 845, 330);
    ctx.bezierCurveTo(ox + 770, 445, ox + 710, 470, ox + 660, 385);
    ctx.bezierCurveTo(ox + 610, 295, ox + 590, 120, ox + 680, -40);
    ctx.closePath();
    ctx.fill();

    // Upper-right sweeping lobe wrapping around the right edge of the MOJO circle
    ctx.beginPath();
    ctx.moveTo(ox + 1145, -40);
    ctx.bezierCurveTo(ox + 1370, -40, ox + 1480, 140, ox + 1390, 295);
    ctx.bezierCurveTo(ox + 1315, 425, ox + 1175, 420, ox + 1150, 285);
    ctx.bezierCurveTo(ox + 1125, 150, ox + 1060, 45, ox + 1145, -40);
    ctx.closePath();
    ctx.fill();

    // Big signature sweeping bottom-left lava wave rising behind the slogan
    ctx.beginPath();
    ctx.moveTo(ox + 640, 1440);
    ctx.bezierCurveTo(ox + 605, 1140, ox + 660, 740, ox + 795, 675);
    ctx.bezierCurveTo(ox + 920, 615, ox + 955, 765, ox + 905, 895);
    ctx.bezierCurveTo(ox + 845, 1055, ox + 785, 1135, ox + 875, 1275);
    ctx.bezierCurveTo(ox + 925, 1350, ox + 940, 1410, ox + 940, 1440);
    ctx.closePath();
    ctx.fill();

    // Big sweeping lower-right organic ribbon curving around the bottom & lower right
    ctx.beginPath();
    ctx.moveTo(ox + 1030, 1440);
    ctx.bezierCurveTo(ox + 1035, 1295, ox + 1155, 1255, ox + 1230, 1170);
    ctx.bezierCurveTo(ox + 1320, 1065, ox + 1235, 935, ox + 1180, 820);
    ctx.bezierCurveTo(ox + 1115, 685, ox + 1215, 580, ox + 1320, 665);
    ctx.bezierCurveTo(ox + 1435, 760, ox + 1460, 1065, ox + 1405, 1440);
    ctx.closePath();
    ctx.fill();

    // Organic side & back wraparound lobes (seamless across x = 0 / 2048)
    ctx.beginPath();
    ctx.moveTo(ox + 150, -40);
    ctx.bezierCurveTo(ox + 440, -40, ox + 510, 260, ox + 400, 480);
    ctx.bezierCurveTo(ox + 300, 680, ox + 490, 840, ox + 430, 1120);
    ctx.bezierCurveTo(ox + 380, 1340, ox + 260, 1440, ox + 120, 1440);
    ctx.lineTo(ox - 120, 1440);
    ctx.bezierCurveTo(ox - 20, 1140, ox + 120, 960, ox + 45, 720);
    ctx.bezierCurveTo(ox - 40, 450, ox + 10, 180, ox + 150, -40);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(ox + 1630, 180);
    ctx.bezierCurveTo(ox + 1775, 110, ox + 1900, 260, ox + 1850, 455);
    ctx.bezierCurveTo(ox + 1805, 635, ox + 1615, 650, ox + 1560, 495);
    ctx.bezierCurveTo(ox + 1510, 350, ox + 1535, 225, ox + 1630, 180);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(ox + 1575, 860);
    ctx.bezierCurveTo(ox + 1730, 790, ox + 1870, 945, ox + 1835, 1165);
    ctx.bezierCurveTo(ox + 1805, 1340, ox + 1675, 1440, ox + 1565, 1440);
    ctx.lineTo(ox + 1505, 1440);
    ctx.bezierCurveTo(ox + 1485, 1190, ox + 1465, 910, ox + 1575, 860);
    ctx.closePath();
    ctx.fill();
  });
}

/**
 * Clean minimal geometric vector fruit mark drawn in crisp flat packaging style.
 */
function drawMinimalFruitMark(
  ctx: CanvasRenderingContext2D,
  flavor: FlavorConfig,
  cx: number,
  cy: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (flavor.fruitType === 'mint-lime') {
    ctx.rotate(-0.38);

    // Crisp minimal geometric mint leaf behind lime wedge
    ctx.fillStyle = '#0F7A42';
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-48, -14);
    ctx.quadraticCurveTo(-30, -44, 0, -24);
    ctx.quadraticCurveTo(-22, -6, -48, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Clean geometric lime half-wheel (outer dark emerald rind)
    ctx.fillStyle = '#138547';
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp white pith ring
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 2, 40, 0, Math.PI);
    ctx.closePath();
    ctx.fill();

    // 4 sharp geometric emerald citrus wedges
    ctx.fillStyle = '#25BA5E';
    for (let i = 0; i < 4; i++) {
      const a0 = 0.14 + (i * (Math.PI - 0.28)) / 4 + 0.06;
      const a1 = 0.14 + ((i + 1) * (Math.PI - 0.28)) / 4 - 0.06;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.arc(0, 6, 33, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
  } else if (flavor.fruitType === 'pineapple') {
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 3.5;

    // Sharp 3-point minimal geometric leaf crown
    ctx.fillStyle = '#1F8E4E';
    const crown: Array<[number, number, number, number, number, number]> = [
      [-18, -26, -30, -56, -4, -34],
      [18, -26, 30, -56, 4, -34],
      [-11, -30, 0, -68, 11, -30],
    ];
    crown.forEach(([x1, y1, x2, y2, x3, y3]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Flat geometric golden pineapple silhouette
    ctx.fillStyle = '#F7BE26';
    ctx.beginPath();
    ctx.ellipse(0, 12, 29, 39, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crisp minimal diamond lattice strokes clipped inside body
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 12, 26, 36, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(20, 20, 20, 0.45)';
    ctx.lineWidth = 2.5;
    for (let i = -48; i <= 48; i += 18) {
      ctx.beginPath();
      ctx.moveTo(i - 36, -32);
      ctx.lineTo(i + 36, 56);
      ctx.moveTo(i + 36, -32);
      ctx.lineTo(i - 36, 56);
      ctx.stroke();
    }
    ctx.restore();
  } else if (flavor.fruitType === 'aloe-lychee') {
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 3.5;

    // Symmetrical 5-blade minimal geometric aloe rosette
    const blades: Array<[number, number, number, string]> = [
      [-0.68, 52, 10, '#1B7F48'],
      [0.68, 52, 10, '#1B7F48'],
      [-0.34, 62, 11, '#2FA85D'],
      [0.34, 62, 11, '#2FA85D'],
      [0, 72, 12, '#53C76E'],
    ];
    blades.forEach(([rot, len, width, color]) => {
      ctx.save();
      ctx.translate(0, 32);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-width, 0);
      ctx.quadraticCurveTo(-width * 0.45, -len * 0.58, 0, -len);
      ctx.quadraticCurveTo(width * 0.45, -len * 0.58, width, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Clean geometric lychee accent circle at base center
    ctx.fillStyle = '#F7E7EE';
    ctx.beginPath();
    ctx.arc(0, 26, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 3.5;

    // Minimal curved stem + crisp geometric leaf
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.quadraticCurveTo(4, -44, 12, -48);
    ctx.stroke();

    ctx.fillStyle = '#238C47';
    ctx.beginPath();
    ctx.moveTo(4, -36);
    ctx.quadraticCurveTo(28, -50, 40, -28);
    ctx.quadraticCurveTo(18, -20, 4, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Clean flat geometric mango silhouette
    ctx.fillStyle = '#F79D24';
    ctx.beginPath();
    ctx.ellipse(0, 8, 29, 37, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Clean geometric peach-coral crescent highlight
    ctx.fillStyle = '#F45D32';
    ctx.beginPath();
    ctx.arc(-8, 12, 15, Math.PI * 0.4, Math.PI * 1.45);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Quiet back-of-can information tightly tucked near the back seam (x=28..248 and x=1796..2016),
 * leaving >265 degrees of clean uninterrupted buffer around the front face so zero text peeks at edges.
 */
function drawQuietBackPanel(
  ctx: CanvasRenderingContext2D,
  flavor: FlavorConfig
) {
  const ink = '#141414';
  const softInk = 'rgba(20, 20, 20, 0.78)';

  // Far-left back-seam column strictly inside x = 28..246
  ctx.save();
  ctx.fillStyle = ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  ctx.font = '800 26px "Barlow Condensed", sans-serif';
  ctx.fillText('CRAFTED IN UKRAINE', 30, 260);

  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = softInk;
  const words = flavor.ingredientsList.split(' ');
  let line = '';
  let y = 308;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > 214) {
      ctx.fillText(line, 30, y);
      line = words[i];
      y += 26;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 30, y);

  ctx.fillStyle = ink;
  ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Serve chilled at 4°C', 30, 620);
  ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = softInk;
  ctx.fillText('Recyclable aluminum · 330 ml', 30, 648);

  // Far-right back-seam nutrition & compact vertical barcode strictly inside x = 1796..2018
  const nx = 1796;
  const nw = 216;
  ctx.fillStyle = ink;
  ctx.font = '800 26px "Barlow Condensed", sans-serif';
  ctx.fillText('NUTRITION / 100 ML', nx, 260);
  ctx.fillRect(nx, 294, nw, 2.5);

  const rows: Array<[string, string]> = [
    ['Energy', `${flavor.kcal} kcal`],
    ['Real Juice', flavor.juicePct],
    ['Carbs', flavor.carbs],
    ['Sugars', flavor.sugars],
    ['Fat / Salt', '0 g'],
  ];

  rows.forEach(([k, v], i) => {
    const ry = 312 + i * 38;
    ctx.fillStyle = softInk;
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(k, nx, ry);
    ctx.fillStyle = ink;
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(v, nx + nw, ry);

    ctx.fillStyle = 'rgba(20, 20, 20, 0.16)';
    ctx.fillRect(nx, ry + 26, nw, 1);
  });

  // Compact white pill vertical barcode tucked cleanly beside back seam
  const bx = 1898;
  const by = 545;
  const bw = 112;
  const bh = 420;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 10);
  ctx.fill();

  const digits = flavor.barcode.replace(/\s+/g, '');
  ctx.fillStyle = '#141414';
  let cursor = by + 22;
  let idx = 0;
  while (cursor < by + bh - 24) {
    const code = digits.charCodeAt(idx % digits.length) || 50;
    const thickness = ((code + idx * 5) % 3) * 2.4 + 2.4;
    const gap = ((code + idx * 3) % 3) * 2.4 + 3.4;
    if (cursor + thickness < by + bh - 22) {
      ctx.fillRect(bx + 36, cursor, bw - 48, thickness);
    }
    cursor += thickness + gap;
    idx++;
  }

  ctx.save();
  ctx.translate(bx + 20, by + bh / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#141414';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(flavor.barcode, 0, 0);
  ctx.restore();

  ctx.restore();
}

/**
 * Draws the authentic MOJO 330ml sleek aluminum wraparound label matching the real cans.
 * Center x = 1024 aligns dead-center to +Z when LatheGeometry uses phiStart = Math.PI.
 */
export function drawAuthenticMojoLabel(
  canvas: HTMLCanvasElement,
  flavor: FlavorConfig
) {
  if (canvas.width !== LABEL_WIDTH) canvas.width = LABEL_WIDTH;
  if (canvas.height !== LABEL_HEIGHT) canvas.height = LABEL_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. Seamless organic two-tone fluid blobs
  drawOrganicLiquidBlobs(ctx, flavor);

  // 2. Top Shoulder Micro-Header (tightly centered on front face with clean side margins)
  const cx = LABEL_WIDTH / 2; // 1024
  ctx.save();
  ctx.fillStyle = '#141414';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '700 21px "Barlow Condensed", sans-serif';
  ctx.fillText('NO ARTIFICIAL', cx - 220, 122);
  ctx.fillText('FLAVOURS', cx - 220, 145);

  ctx.font = '800 37px "Barlow Condensed", sans-serif';
  ctx.fillText('LEMONADE', cx, 118);
  ctx.fillText('WITH JUICES', cx, 153);

  ctx.font = '700 21px "Barlow Condensed", sans-serif';
  ctx.fillText('NO ARTIFICIAL', cx + 220, 122);
  ctx.fillText('COLOURS', cx + 220, 145);
  ctx.restore();

  // 3. ICONIC SOLID BLACK CIRCLE + DIAGONAL WHITE "mojo" + TINY "TM"
  const logoY = 472;
  const logoR = 190;

  ctx.save();
  ctx.fillStyle = '#141414';
  ctx.beginPath();
  ctx.arc(cx, logoY, logoR, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, logoY, logoR + 2, 0, Math.PI * 2);
  ctx.clip();

  ctx.translate(cx, logoY);
  ctx.rotate((-42 * Math.PI) / 180);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 142px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const letters = ['m', 'o', 'j', 'o'];
  const offsets = [-120, -16, 56, 124];
  letters.forEach((ch, idx) => {
    ctx.fillText(ch, offsets[idx], 8);
  });
  ctx.restore();

  // Tiny "TM" outside upper-right edge of circle at -42°
  ctx.translate(cx + 156, logoY - 132);
  ctx.rotate((-42 * Math.PI) / 180);
  ctx.fillStyle = '#141414';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TM', 0, 0);
  ctx.restore();

  // 4. 3-LINE BOLD ITALIC CONDENSED SLOGAN
  ctx.save();
  ctx.fillStyle = '#141414';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 800 78px "Barlow Condensed", sans-serif';
  flavor.canSlogan.forEach((line, idx) => {
    ctx.fillText(line, cx, 782 + idx * 70);
  });
  ctx.restore();

  // 5. CLEAN MINIMAL VECTOR FRUIT MARK
  drawMinimalFruitMark(ctx, flavor, cx, 1044);

  // 6. CLEAN BOTTOM FLAVOR TITLE
  ctx.save();
  ctx.fillStyle = '#141414';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 58px "Barlow Condensed", sans-serif';

  if (flavor.canTitleLines.length === 1) {
    ctx.fillText(flavor.canTitleLines[0], cx, 1185);
  } else {
    ctx.fillText(flavor.canTitleLines[0], cx, 1164);
    ctx.fillText(flavor.canTitleLines[1], cx, 1218);
  }

  if (flavor.canSubline) {
    ctx.font = '700 22px "Barlow Condensed", sans-serif';
    ctx.fillText(flavor.canSubline, cx, 1268);
  }

  // Quiet volume mark tucked at lower right
  ctx.font = '700 25px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('330ml', cx + 300, 1284);
  ctx.restore();

  // 7. Quiet back-of-can information tucked strictly beside back seam
  drawQuietBackPanel(ctx, flavor);
}

// Module-level shared HTMLCanvasElement cache
let sharedCanvasCache: Record<FlavorId, HTMLCanvasElement> | null = null;
const textureListeners = new Set<() => void>();
let fontsHooked = false;

export function getSharedFlavorCanvases(): Record<
  FlavorId,
  HTMLCanvasElement
> | null {
  if (typeof document === 'undefined') return null;

  if (!sharedCanvasCache) {
    const cache: Partial<Record<FlavorId, HTMLCanvasElement>> = {};
    FLAVOR_LIST.forEach((f) => {
      const c = document.createElement('canvas');
      drawAuthenticMojoLabel(c, f);
      cache[f.id] = c;
    });
    sharedCanvasCache = cache as Record<FlavorId, HTMLCanvasElement>;
  }

  if (!fontsHooked && document.fonts) {
    fontsHooked = true;
    document.fonts.ready.then(() => {
      if (!sharedCanvasCache) return;
      FLAVOR_LIST.forEach((f) => {
        drawAuthenticMojoLabel(sharedCanvasCache![f.id], MOJO_FLAVORS[f.id]);
      });
      textureListeners.forEach((cb) => cb());
    });
  }

  return sharedCanvasCache;
}

export function subscribeFlavorCanvasRefresh(cb: () => void): () => void {
  textureListeners.add(cb);
  return () => {
    textureListeners.delete(cb);
  };
}

export function createContextFlavorTextures(): Record<
  FlavorId,
  THREE.CanvasTexture
> | null {
  const canvases = getSharedFlavorCanvases();
  if (!canvases) return null;

  const map: Partial<Record<FlavorId, THREE.CanvasTexture>> = {};
  FLAVOR_LIST.forEach((f) => {
    const tex = new THREE.CanvasTexture(canvases[f.id]);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 16;
    tex.needsUpdate = true;
    map[f.id] = tex;
  });
  return map as Record<FlavorId, THREE.CanvasTexture>;
}

/**
 * Neutral bright-satin aluminum micro-grain roughness map (#F5F5F5 base ≈ 0.96)
 * so material roughness (0.34 caps / 0.42 body) renders true satin instead of darkened mirror-chrome.
 */
export function createMatteAluminumRoughnessTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Near-1.0 base keeps effective roughness true to material.roughness (0.34 / 0.42)
  ctx.fillStyle = '#F5F5F5';
  ctx.fillRect(0, 0, w, h);

  let seed = 44219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 1600; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 30 + rand() * 120;
    const alpha = 0.015 + rand() * 0.03;
    ctx.fillStyle =
      rand() > 0.5
        ? `rgba(255, 255, 255, ${alpha})`
        : `rgba(190, 194, 200, ${alpha})`;
    ctx.fillRect(x, y, len, 1);
    if (x + len > w) {
      ctx.fillRect(x - w, y, len, 1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

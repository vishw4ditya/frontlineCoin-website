export const COIN_TO_CART_DURATION_DESKTOP = 1.05;
export const COIN_TO_CART_DURATION_MOBILE = 0.88;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function cubicBezier(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return mt2 * mt * p0 + 3 * mt2 * t * p1 + 3 * mt * t2 * p2 + t2 * t * p3;
}

/**
 * Deterministic delta-time state evaluator for the Add-to-Cart 3D coin toss:
 * 1) Escapes forward out of the clicked ProductCard with subtle perspective swell
 * 2) Arcs diagonally across foreground UI above text & backgrounds
 * 3) Tumbles realistically around X, Y, and Z axes revealing front, edge, and back
 * 4) Shrinks progressively and enters the header cart icon center
 */
export function computeCoinToCartState(
  elapsedSec,
  {
    originRect = { left: 160, top: 380, width: 280, height: 280 },
    destPoint = { x: 1280, y: 40 },
    viewport = { width: 1440, height: 900 },
    baseScale = 1.55,
    cameraFovDeg = 34,
    cameraZ,
    isMobile = false,
  } = {}
) {
  const duration = isMobile ? COIN_TO_CART_DURATION_MOBILE : COIN_TO_CART_DURATION_DESKTOP;
  const vw = Math.max(viewport.width || 1280, 1);
  const vh = Math.max(viewport.height || 800, 1);
  const camZ = cameraZ ?? (isMobile ? 7.6 : 6.8);

  const u = clamp(elapsedSec / duration, 0, 1);
  const arrived = elapsedSec >= duration;

  const originCX = originRect.left + originRect.width * 0.5;
  const originCY = originRect.top + originRect.height * 0.5;
  const destX = destPoint.x;
  const destY = destPoint.y;

  // Smooth C1 launch-and-arrive timing (zero abrupt teleportation at click or arrival)
  const s = u * u * (3 - 2 * u);
  const p = Math.pow(s, 0.84);

  const dx = destX - originCX;
  const dy = destY - originCY;
  const loftPx = Math.abs(dy) > 160 ? (isMobile ? 28 : 48) : isMobile ? 16 : 24;
  const sideDir = Math.sign(dx) || 1;
  const sideBow = (isMobile ? 14 : 34) * -sideDir;

  const p0x = originCX;
  const p0y = originCY;
  const p1x = clamp(originCX + dx * 0.24 + sideBow, 24, vw - 24);
  const p1y = clamp(originCY + dy * 0.34 - loftPx, 24, vh - 24);
  const p2x = clamp(originCX + dx * 0.78 + sideBow * 0.25, 24, vw - 24);
  const p2y = clamp(destY + Math.max(18, Math.abs(dy) * 0.08), 22, vh - 24);
  const p3x = destX;
  const p3y = destY;

  const screenX = cubicBezier(p0x, p1x, p2x, p3x, p);
  const screenY = cubicBezier(p0y, p1y, p2y, p3y, p);

  // Foreground Z arc: coin leaps out of the card toward viewer, then dives into cart plane
  const zPeak = isMobile ? 0.95 : 1.55;
  const popPhase = u < 0.22 ? Math.sin((u / 0.22) * (Math.PI * 0.5)) : Math.cos(((u - 0.22) / 0.78) * (Math.PI * 0.5));
  const posZ = zPeak * Math.max(0, popPhase);

  // Apparent diameter in viewport pixels:
  // Starts at card preview coin size -> swells +18% escaping card -> shrinks smoothly into cart icon
  const startDiaPx = clamp(Math.min(originRect.width, originRect.height) * 0.62, 64, 210);
  const popDiaPx = startDiaPx * 1.18;
  const cartEntryDiaPx = isMobile ? 22 : 26;

  let apparentDiaPx;
  if (u < 0.16) {
    const tPop = u / 0.16;
    const popEase = tPop * (2 - tPop);
    apparentDiaPx = lerp(startDiaPx, popDiaPx, popEase);
  } else if (u < 0.9) {
    const tShrink = (u - 0.16) / (0.9 - 0.16);
    const shrinkEase = Math.pow(tShrink, 1.15);
    apparentDiaPx = lerp(popDiaPx, cartEntryDiaPx, shrinkEase);
  } else {
    const tSink = (u - 0.9) / 0.1;
    apparentDiaPx = lerp(cartEntryDiaPx, 7, tSink * tSink);
  }

  const tanHalfFov = Math.tan(((cameraFovDeg * Math.PI) / 180) * 0.5);
  const worldHeightAtZero = 2 * camZ * tanHalfFov;
  const pxPerWorldZero = vh / worldHeightAtZero;
  const depthFactor = clamp((camZ - posZ) / camZ, 0.25, 2.5);

  const posX = ((screenX - vw * 0.5) / pxPerWorldZero) * depthFactor;
  const posY = (-(screenY - vh * 0.5) / pxPerWorldZero) * depthFactor;

  const baseWorldDia = Math.max(0.5, 2 * baseScale);
  const meshScale = (apparentDiaPx / (baseWorldDia * pxPerWorldZero)) * depthFactor;

  // Multi-axis metallic coin tumble slowing neatly into the cart rim
  const spinEase = 1 - Math.pow(1 - u, 1.85);
  const rotX = 0.12 + spinEase * (Math.PI * 2.18);
  const rotY = 0.24 + spinEase * (Math.PI * 3.5);
  const rotZ = Math.sin(Math.PI * u) * (isMobile ? 0.32 : 0.44);

  let opacity = 1;
  if (u < 0.06) {
    opacity = lerp(0.55, 1, u / 0.06);
  } else if (u > 0.9) {
    opacity = clamp(1 - (u - 0.9) / 0.1, 0, 1);
  }

  return {
    arrived,
    progress: u,
    screenX,
    screenY,
    posX,
    posY,
    posZ,
    rotX,
    rotY,
    rotZ,
    meshScale,
    apparentDiaPx,
    opacity,
  };
}

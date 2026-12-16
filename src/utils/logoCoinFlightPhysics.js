export const FLIGHT_DURATION_DESKTOP = 1.95;
export const FLIGHT_DURATION_MOBILE = 1.55;
export const SPIN_PERIOD_SECONDS = 14.0;
const SPIN_OMEGA = (Math.PI * 2) / SPIN_PERIOD_SECONDS;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function cubicBezier(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return mt2 * mt * p0 + 3 * mt2 * t * p1 + 3 * mt * t2 * p2 + t2 * t * p3;
}

/**
 * Single coordinated delta-time state evaluator for the Logo-to-3D-Coin cinematic sequence:
 * 1) Emerge small from header company logo
 * 2) Toss diagonally across the Additional Information section in front of the copy
 * 3) Gradually increase in 3D perspective size
 * 4) Land smoothly centered in the right-side dark showcase card
 * 5) Continuously rotate 360deg around its vertical Y axis
 */
export function computeLogoToCoinState(
  elapsedSec,
  {
    originScreen = { x: 110, y: 40 },
    targetRect = { left: 700, top: 220, width: 520, height: 390 },
    textRect = null,
    cameraFovDeg = 34,
    cameraZ,
    isMobile = false,
    reducedMotion = false,
  } = {}
) {
  const camZ = cameraZ ?? (isMobile ? 7.2 : 6.75);
  const flightDuration = isMobile ? FLIGHT_DURATION_MOBILE : FLIGHT_DURATION_DESKTOP;
  const restRotX = 0.08;
  const restRotY = 0.22;

  if (reducedMotion) {
    return {
      phase: 'reduced',
      isFlightActive: false,
      posX: 0,
      posY: 0,
      posZ: 0,
      rotX: restRotX,
      rotY: restRotY,
      rotZ: 0,
      meshScale: 1,
      apparentScale: 1,
      opacity: 1,
      shadowScale: 1,
      shadowOpacity: 0.18,
      progress: 1,
      screenX: targetRect.left + targetRect.width * 0.5,
      screenY: targetRect.top + targetRect.height * 0.5,
    };
  }

  const targetCX = targetRect.left + targetRect.width * 0.5;
  const targetCY = targetRect.top + targetRect.height * 0.5;

  if (elapsedSec >= flightDuration) {
    const tSpin = elapsedSec - flightDuration;
    const rampDur = 0.55;
    const rampIntegral =
      tSpin < rampDur ? 0.5 * tSpin * (tSpin / rampDur) : tSpin - rampDur * 0.5;

    return {
      phase: 'spinning',
      isFlightActive: false,
      posX: 0,
      posY: 0,
      posZ: 0,
      rotX: restRotX,
      rotY: restRotY + SPIN_OMEGA * rampIntegral,
      rotZ: 0,
      meshScale: 1,
      apparentScale: 1,
      opacity: 1,
      shadowScale: 1,
      shadowOpacity: 0.18,
      progress: 1,
      screenX: targetCX,
      screenY: targetCY,
    };
  }

  const u = clamp(elapsedSec / flightDuration, 0, 1);
  // Smooth C1 launch-and-settle curve (0 velocity at launch and landing, energetic arc over copy)
  const s = u * u * (3 - 2 * u);
  const p = Math.pow(s, 0.78);

  const p0x = originScreen.x;
  const p0y = originScreen.y;
  const p3x = targetCX;
  const p3y = targetCY;

  let p1x;
  let p1y;
  let p2x;
  let p2y;

  const isStacked =
    isMobile || (textRect && targetRect.top >= textRect.bottom - 48);

  if (textRect && textRect.width > 0 && textRect.height > 0) {
    if (isStacked) {
      // Mobile / stacked layout: sweep diagonally toward upper-right side of copy to keep CTAs legible
      const laneX = Math.min(textRect.right - 22, targetRect.left + targetRect.width * 0.78);
      p1x = lerp(p0x, laneX, 0.74);
      p1y = Math.max(p0y + 28, textRect.top + 28);
      p2x = laneX;
      p2y = lerp(textRect.top + textRect.height * 0.45, p3y, 0.58);
    } else {
      // Desktop / two-column layout: toss directly over Additional Information heading & body copy
      const textCX = textRect.left + textRect.width * 0.52;
      const textCY = textRect.top + textRect.height * 0.46;
      p1x = lerp(p0x, textCX, 0.85);
      p1y = Math.max(p0y + 40, textCY - 52);
      p2x = lerp(textCX, p3x, 0.42);
      p2y = textCY + 34;
    }
  } else {
    p1x = lerp(p0x, p3x, 0.28);
    p1y = lerp(p0y, p3y, 0.52);
    p2x = lerp(p0x, p3x, 0.68);
    p2y = p3y + 26;
  }

  const screenX = cubicBezier(p0x, p1x, p2x, p3x, p);
  const screenY = cubicBezier(p0y, p1y, p2y, p3y, p);

  // Depth swoop: starts slightly recessed, moves forward toward viewer mid-flight, lands at z=0
  const zPeak = isMobile ? 0.75 : 1.35;
  const posZ = (1 - p) * -1.35 * (1 - u) + Math.sin(Math.PI * p) * zPeak;

  // Monotonic perspective-preserving apparent growth from small emblem size (0.14) to 1.0
  const startApparent = isMobile ? 0.16 : 0.14;
  const growEase = 0.5 - 0.5 * Math.cos(Math.PI * u);
  const apparentScale = startApparent + (1 - startApparent) * Math.pow(growEase, 0.85);

  const tanHalfFov = Math.tan(((cameraFovDeg * Math.PI) / 180) * 0.5);
  const worldHeightAtZero = 2 * camZ * tanHalfFov;
  const pxPerWorld = targetRect.height > 0 ? targetRect.height / worldHeightAtZero : 80;

  // Compensate world scale and XY by exact perspective factor so screen position & apparent growth stay exact
  const depthFactor = clamp((camZ - posZ) / camZ, 0.25, 2.5);
  const meshScale = apparentScale * depthFactor;
  const posX = ((screenX - targetCX) / pxPerWorld) * depthFactor;
  const posY = (-(screenY - targetCY) / pxPerWorld) * depthFactor;

  // Realistic multi-axis tumble easing cleanly into resting orientation (exact multiples of 2*PI)
  const spinEase = 1 - Math.pow(1 - u, 3);
  const rotX = lerp(0.34, Math.PI * 2 + restRotX, spinEase);
  const rotY = lerp(-0.65, Math.PI * 4 + restRotY, spinEase);
  const bankArc = Math.sin(Math.PI * u) * (isMobile ? 0.2 : 0.32) * (1 - u * 0.45);
  const rotZ = lerp(-0.18, 0, spinEase) + bankArc;

  const opacity = u < 0.08 ? clamp(u / 0.08, 0, 1) : 1;
  const shadowOpacity = u < 0.72 ? 0 : 0.18 * smoothstep(0.72, 1.0, u);
  const shadowScale = 0.72 + 0.28 * smoothstep(0.72, 1.0, u);

  let phase = 'flying';
  if (u < 0.14) {
    phase = 'emerging';
  } else if (u >= 0.78) {
    phase = 'landing';
  }

  return {
    phase,
    isFlightActive: true,
    posX,
    posY,
    posZ,
    rotX,
    rotY,
    rotZ,
    meshScale,
    apparentScale,
    opacity,
    shadowScale,
    shadowOpacity,
    progress: u,
    screenX,
    screenY,
  };
}

export const DROP_DURATION = 1.05;
export const BOUNCE_DURATION = 0.52;
export const DROP_SPIN_PERIOD_SECONDS = 14.0;
const SPIN_OMEGA = (Math.PI * 2) / DROP_SPIN_PERIOD_SECONDS;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Delta-time physics evaluator for the Additional Information coin drop sequence:
 * 1) Enters from above with gravity acceleration and realistic 3D tumbling
 * 2) Lands at the presentation center with a subtle physical bounce and settle
 * 3) Continuously rotates 360 degrees around its vertical Y axis
 */
export function computeCoinDropState(
  elapsedSec,
  { isMobile = false, reducedMotion = false } = {}
) {
  const yStart = isMobile ? 2.35 : 2.95;
  const bounceHeight = isMobile ? 0.14 : 0.2;
  const restRotX = 0.08;
  const restRotY = 0.22;

  if (reducedMotion) {
    return {
      phase: 'reduced',
      posY: 0,
      rotX: restRotX,
      rotY: restRotY,
      rotZ: 0,
      opacity: 1,
      shadowScale: 1,
      shadowOpacity: 0.18,
    };
  }

  if (elapsedSec <= 0) {
    return {
      phase: 'above',
      posY: yStart,
      rotX: -Math.PI * 1.12,
      rotY: -0.92,
      rotZ: 0.24,
      opacity: 0,
      shadowScale: 0.5,
      shadowOpacity: 0.03,
    };
  }

  if (elapsedSec < DROP_DURATION) {
    const u = elapsedSec / DROP_DURATION;
    const posY = yStart * (1 - u * u);
    const q = 1 - Math.pow(1 - u, 1.45);
    const rotX = lerp(-Math.PI * 1.12, restRotX + 0.06, q);
    const rotY = lerp(-0.92, restRotY, q);
    const rotZ = lerp(0.24, 0, q);
    return {
      phase: 'dropping',
      posY,
      rotX,
      rotY,
      rotZ,
      opacity: Math.min(1, u / 0.14),
      shadowScale: 1 / (1 + posY * 0.24),
      shadowOpacity: 0.18 / (1 + posY * 0.75),
    };
  }

  if (elapsedSec < DROP_DURATION + BOUNCE_DURATION) {
    const v = (elapsedSec - DROP_DURATION) / BOUNCE_DURATION;
    let posY = 0;
    if (v < 0.62) {
      const b1 = v / 0.62;
      posY = bounceHeight * 4 * b1 * (1 - b1);
    } else {
      const b2 = (v - 0.62) / 0.38;
      posY = bounceHeight * 0.18 * 4 * b2 * (1 - b2);
    }

    const damp = Math.exp(-5.0 * v);
    const rotX = restRotX + damp * Math.sin(v * Math.PI * 2.0) * 0.06;
    const rotZ = damp * Math.cos(v * Math.PI * 2.0) * 0.025;

    return {
      phase: 'bouncing',
      posY,
      rotX,
      rotY: restRotY,
      rotZ,
      opacity: 1,
      shadowScale: 1 / (1 + posY * 0.35),
      shadowOpacity: 0.18 / (1 + posY * 0.65),
    };
  }

  const tSpin = elapsedSec - (DROP_DURATION + BOUNCE_DURATION);
  const rampDur = 0.5;
  const rampIntegral =
    tSpin < rampDur ? 0.5 * tSpin * (tSpin / rampDur) : tSpin - rampDur * 0.5;

  return {
    phase: 'spinning',
    posY: 0,
    rotX: restRotX,
    rotY: restRotY + SPIN_OMEGA * rampIntegral,
    rotZ: 0,
    opacity: 1,
    shadowScale: 1,
    shadowOpacity: 0.18,
  };
}

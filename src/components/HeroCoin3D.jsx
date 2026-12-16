import RealisticCoinViewer from './RealisticCoinViewer';
import { HERO_ARMED_FORCES_COIN } from '../data/heroArmedForcesPrototype';

export default function HeroCoin3D() {
  return (
    <div className="relative flex flex-col items-center justify-center w-full">
      {/* Subtle Radial Metallic Glow Behind Coin */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        aria-hidden="true"
      >
        <div className="w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] rounded-full bg-[#D0AC69]/18 blur-3xl" />
      </div>

      {/* Realistic Extruded 3D Hero Coin Prototype */}
      <div className="relative z-20 w-[330px] sm:w-[420px] lg:w-[460px]">
        <RealisticCoinViewer
          variant="hero"
          autoRotate
          autoRotateSeconds={15}
          frontImage={HERO_ARMED_FORCES_COIN.frontImage}
          backImage={HERO_ARMED_FORCES_COIN.backImage}
          outline={HERO_ARMED_FORCES_COIN.outline}
          thickness={HERO_ARMED_FORCES_COIN.thickness}
          material={HERO_ARMED_FORCES_COIN.material}
          camera={HERO_ARMED_FORCES_COIN.camera}
          scale={HERO_ARMED_FORCES_COIN.scale}
          fallbackImage="/images/coin-armed-forces.jpg"
          alt="United States Armed Forces Challenge Coin"
        />
      </div>
    </div>
  );
}

// Shared Framer Motion orchestration variants for card entrances and 3D stage reveals

export const cardEntranceVariant = {
  hidden: { opacity: 0, y: 18 },
  visible: (index = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.48,
      delay: Math.min(index, 7) * 0.06,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export const coinPreviewFadeVariant = {
  hidden: { opacity: 0 },
  visible: (delaySec = 0) => ({
    opacity: 1,
    transition: {
      duration: 0.32,
      delay: delaySec,
      ease: 'easeOut',
    },
  }),
};

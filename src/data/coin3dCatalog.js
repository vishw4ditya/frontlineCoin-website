// Local 3D coin asset configuration mapped to existing product IDs in src/data/products.js.
// Crop coordinates define the centered square bounding box (x, y, size) of the coin inside source photos.
export const COIN_3D_CATALOG = {
  // Prototype (already verified)
  '2254': {
    frontImage: '/textures/coins/2254-front.png',
    backImage: '/textures/coins/2254-back.png',
    defaultMetal: 'silver',
    diameterInches: 2.25,
  },

  // Batch 1: Live Store Coins
  '2262': {
    frontImage: '/textures/coins/2262-front.png',
    backImage: '/textures/coins/2262-back.png',
    defaultMetal: 'gold',
    diameterInches: 2.0,
  },
  '2229': {
    frontImage: '/images/live/product-2229-0.jpg',
    frontCrop: { x: 231, y: 158, size: 1586 },
    backImage: '/images/live/product-2229-1.jpg',
    backCrop: { x: 245, y: 330, size: 1470 },
    defaultMetal: 'silver',
    diameterInches: 2.25,
  },
  '1164': {
    frontImage: '/images/live/product-1164-0.jpg',
    frontCrop: { x: 268, y: 601, size: 1460 },
    backImage: '/images/live/product-1164-1.jpg',
    backCrop: { x: 307, y: 729, size: 1306 },
    defaultMetal: 'silver',
    diameterInches: 2.25,
  },
  '1213': {
    frontImage: '/images/live/product-1213-0.jpg',
    frontCrop: { x: 384, y: 768, size: 1228 },
    backImage: '/images/live/product-1213-1.jpg',
    backCrop: { x: 346, y: 615, size: 1228 },
    defaultMetal: 'silver',
    diameterInches: 2.25,
  },
  '2261': {
    frontImage: '/images/live/product-2261-0.jpg',
    frontCrop: { x: 40, y: 67, size: 1832 },
    backImage: '/images/live/product-2261-1.jpg',
    backCrop: { x: 106, y: 102, size: 1836 },
    defaultMetal: 'gold',
    diameterInches: 2.0,
  },
  '550': {
    frontImage: '/images/live/product-550-0.jpg',
    frontCrop: { x: 184, y: 430, size: 1106 },
    backImage: '/images/live/product-550-1.jpg',
    backCrop: { x: 215, y: 430, size: 1106 },
    defaultMetal: 'gold',
    diameterInches: 2.0,
  },
  '2484': {
    frontImage: '/images/live/product-2484-0.jpg',
    frontCrop: { x: 121, y: 134, size: 1698 },
    backImage: '/images/live/product-2484-1.jpg',
    backCrop: { x: 162, y: 100, size: 1724 },
    defaultMetal: 'silver',
    diameterInches: 2.0,
  },

  // Batch 2: Signature Heritage Collection Coins
  'us-armed-forces-coin': {
    frontImage: '/images/coin-armed-forces.jpg',
    frontCrop: { x: 54, y: 54, size: 916 },
    backImage: null,
    defaultMetal: 'gold',
    diameterInches: 2.25,
  },
  'all-gave-some-challenge-coin': {
    frontImage: '/images/coin-all-gave-some.jpg',
    frontCrop: { x: 92, y: 112, size: 840 },
    backImage: '/images/coin-honor-service.jpg',
    backCrop: { x: 54, y: 54, size: 916 },
    defaultMetal: 'gold',
    diameterInches: 2.0,
  },
  'thin-blue-line-challenge-coin': {
    frontImage: '/images/coin-thin-blue-line.jpg',
    frontCrop: { x: 82, y: 102, size: 860 },
    backImage: null,
    defaultMetal: 'silver',
    diameterInches: 2.0,
  },
  'firefighter-challenge-coin': {
    frontImage: '/images/coin-firefighter.jpg',
    frontCrop: { x: 72, y: 92, size: 880 },
    backImage: null,
    defaultMetal: 'gold',
    diameterInches: 2.0,
  },
  'ems-challenge-coin': {
    frontImage: '/images/coin-ems.jpg',
    frontCrop: { x: 102, y: 122, size: 820 },
    backImage: null,
    defaultMetal: 'gold',
    diameterInches: 2.0,
  },
  'veteran-challenge-coin': {
    frontImage: '/images/coin-veteran.jpg',
    frontCrop: { x: 92, y: 112, size: 840 },
    backImage: null,
    defaultMetal: 'gold',
    diameterInches: 2.0,
  },
};

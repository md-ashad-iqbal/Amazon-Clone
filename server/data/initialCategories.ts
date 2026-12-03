export interface CategorySeed {
  key:
    | 'wide-leg-jeans'
    | 'bootcut-jeans'
    | 'straight-fit-jeans'
    | 'relaxed-fit-jeans'
    | 'baggy-jeans'
    | 'slim-fit-jeans';
  label: string;
  description: string;
  bannerImage: string;
  cardImage: string;
  displayOrder: number;
}

export const INITIAL_CATEGORIES: CategorySeed[] = [
  {
    key: 'wide-leg-jeans',
    label: 'Wide Leg Jeans',
    description:
      'Architectural high-rise silhouettes with a fluid, wide drape from hip to hem. Crafted for effortless movement and standout everyday tailoring.',
    bannerImage: '/images/jeans/pexels-31703299.jpg',
    cardImage: '/images/jeans/pexels-31703299.jpg',
    displayOrder: 1,
  },
  {
    key: 'bootcut-jeans',
    label: 'Bootcut Jeans',
    description:
      'Balanced through the thigh with a signature subtle flare from the knee down—designed to sit cleanly over boots, loafers, and sneakers.',
    bannerImage: '/images/jeans/pexels-15761163.jpg',
    cardImage: '/images/jeans/pexels-6652509.jpg',
    displayOrder: 2,
  },
  {
    key: 'straight-fit-jeans',
    label: 'Straight Fit Jeans',
    description:
      'Timeless straight-cut denim with consistent leg width and crisp selvedge-inspired structure. Your dependable daily essential.',
    bannerImage: '/images/jeans/pexels-10133274.jpg',
    cardImage: '/images/jeans/pexels-33651016.jpg',
    displayOrder: 3,
  },
  {
    key: 'relaxed-fit-jeans',
    label: 'Relaxed Fit Jeans',
    description:
      'Easy room through the seat and thigh with breathable medium-weight cotton denim built for all-day comfort without losing shape.',
    bannerImage: '/images/jeans/pexels-10400987.jpg',
    cardImage: '/images/jeans/pexels-31464190.jpg',
    displayOrder: 4,
  },
  {
    key: 'baggy-jeans',
    label: 'Baggy Jeans',
    description:
      'Streetwear-inspired generous volume, dropped rise, and rich enzyme washes for bold, contemporary drape and urban styling.',
    bannerImage: '/images/jeans/pexels-37217928.jpg',
    cardImage: '/images/jeans/pexels-30610662.jpg',
    displayOrder: 5,
  },
  {
    key: 'slim-fit-jeans',
    label: 'Slim Fit Jeans',
    description:
      'Clean contoured tailoring with comfort-stretch recovery that follows your natural line from waist to ankle.',
    bannerImage: '/images/jeans/pexels-39457759.jpg',
    cardImage: '/images/jeans/pexels-39457751.jpg',
    displayOrder: 6,
  },
];

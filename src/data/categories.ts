import type { Category, CategoryKey } from '@/types';

export const CATEGORIES: Category[] = [
  {
    key: 'wide-leg-jeans',
    label: 'Wide Leg Jeans',
    description:
      'Architectural high-rise silhouettes with a fluid, wide drape from hip to hem. Crafted for effortless movement and standout everyday tailoring.',
    bannerImage: '/images/jeans/pexels-31703299.jpg',
    cardImage: '/images/jeans/pexels-31703299.jpg',
  },
  {
    key: 'bootcut-jeans',
    label: 'Bootcut Jeans',
    description:
      'Balanced through the thigh with a signature subtle flare from the knee down—designed to sit cleanly over boots, loafers, and sneakers.',
    bannerImage: '/images/jeans/pexels-15761163.jpg',
    cardImage: '/images/jeans/pexels-6652509.jpg',
  },
  {
    key: 'straight-fit-jeans',
    label: 'Straight Fit Jeans',
    description:
      'Timeless straight-cut denim with consistent leg width and crisp selvedge-inspired structure. Your dependable daily essential.',
    bannerImage: '/images/jeans/pexels-10133274.jpg',
    cardImage: '/images/jeans/pexels-33651016.jpg',
  },
  {
    key: 'relaxed-fit-jeans',
    label: 'Relaxed Fit Jeans',
    description:
      'Easy room through the seat and thigh with breathable medium-weight cotton denim built for all-day comfort without losing shape.',
    bannerImage: '/images/jeans/pexels-10400987.jpg',
    cardImage: '/images/jeans/pexels-31464190.jpg',
  },
  {
    key: 'baggy-jeans',
    label: 'Baggy Jeans',
    description:
      'Streetwear-inspired generous volume, dropped rise, and rich enzyme washes for bold, contemporary drape and urban styling.',
    bannerImage: '/images/jeans/pexels-37217928.jpg',
    cardImage: '/images/jeans/pexels-30610662.jpg',
  },
  {
    key: 'slim-fit-jeans',
    label: 'Slim Fit Jeans',
    description:
      'Clean contoured tailoring with comfort-stretch recovery that follows your natural line from waist to ankle.',
    bannerImage: '/images/jeans/pexels-39457759.jpg',
    cardImage: '/images/jeans/pexels-39457751.jpg',
  },
];

export const CATEGORY_LABELS = Object.fromEntries(
  CATEGORIES.map((category) => [category.key, category.label]),
) as Record<CategoryKey, string>;

export const JEANS_COLORS = [
  'Sky Blue',
  'Light Blue',
  'Classic Blue',
  'Dark Blue',
  'Black',
  'Faded Black',
  'Dusty Black',
  'Grey',
  'Washed Blue',
] as const;

export const JEANS_SIZES = ['28', '30', '32', '34', '36', '38'] as const;

export const COLOR_SWATCH_MAP: Record<string, string> = {
  'Sky Blue': '#7DD3FC',
  'Light Blue': '#93C5FD',
  'Classic Blue': '#2563EB',
  'Dark Blue': '#1E3A8A',
  Black: '#111827',
  'Faded Black': '#374151',
  'Dusty Black': '#4B5563',
  Grey: '#9CA3AF',
  'Washed Blue': '#60A5FA',
};

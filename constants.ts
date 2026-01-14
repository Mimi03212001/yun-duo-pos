
import { Category, Size } from './types';

export const CATEGORIES: Category[] = [
  Category.TOP,
  Category.PANTS,
  Category.SET,
  Category.ACCESSORIES,
  Category.SKIRT,
  Category.BODYSUIT,
  Category.OTHER
];

export const SIZES: Size[] = [
  '70cm', '80cm', '90cm', '100cm', '110cm', '120cm', '130cm',
  '6m', '12m', '18m',
  'S', 'M', 'L', 'XL',
  'BS', 'BM'
];

export const THEME = {
  primary: '#D2E9FF', // Light background blue
  secondary: '#EBF5FF', // Very light tint
  accent: '#97CBFF', // The "darker" blue for buttons
  info: '#60A5FA', // For secondary highlights
};

export const INITIAL_EXCHANGE_RATE = 34.0; // 1 TWD ≈ 34 KRW

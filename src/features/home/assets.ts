import type { ImageSource } from 'expo-image';

import type { HomeCategory } from './api';

/** Studio renders of each category's representative product (prototype `photo(rep)`). */
export const categoryImages: Record<string, ImageSource> = {
  mobiles: require('@/assets/images/home/categories/mobiles.png'),
  electronics: require('@/assets/images/home/categories/electronics.png'),
  kitchen: require('@/assets/images/home/categories/kitchen.png'),
  women: require('@/assets/images/home/categories/women.png'),
  men: require('@/assets/images/home/categories/men.png'),
  beauty: require('@/assets/images/home/categories/beauty.png'),
  market: require('@/assets/images/home/categories/market.png'),
  toys: require('@/assets/images/home/categories/toys.png'),
};

/** Shown until the categories query resolves, and if it fails. */
export const fallbackCategories: HomeCategory[] = [
  { id: 'mobiles', nameAr: 'موبايلات' },
  { id: 'electronics', nameAr: 'إلكترونيات' },
  { id: 'kitchen', nameAr: 'مطبخ وبيت' },
  { id: 'women', nameAr: 'أزياء حريمي' },
  { id: 'men', nameAr: 'أزياء رجالي' },
  { id: 'beauty', nameAr: 'جمال وعناية' },
  { id: 'market', nameAr: 'سوبرماركت' },
  { id: 'toys', nameAr: 'ألعاب أطفال' },
];

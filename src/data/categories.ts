import type { Category } from '@/types';

export const seedCategories: Category[] = [
  { id: 'restaurants', name: 'Restaurants and Takeaways', blurb: 'Bunnies, plates and quick lunches', icon: 'bunny', active: true },
  { id: 'groceries', name: 'Groceries', blurb: 'Staples, fruit and fresh veg', icon: 'veg', active: true },
  { id: 'butcheries', name: 'Butcheries', blurb: 'Braai packs, wors and biltong', icon: 'steak', active: true },
  { id: 'bakeries', name: 'Bakeries', blurb: 'Bread, pies and something sweet', icon: 'loaf', active: true },
  { id: 'retail', name: 'General Retail', blurb: 'Hardware, gifts and stationery', icon: 'hammer', active: true },
  { id: 'pharmacies', name: 'Pharmacies', blurb: 'Everyday front-shop items', icon: 'plaster', active: true },
  { id: 'florists', name: 'Florists', blurb: 'Bouquets and living plants', icon: 'bouquet', active: true },
  { id: 'home-based', name: 'Home-Based Businesses', blurb: 'Made nearby, in small batches', icon: 'candle', active: true },
];

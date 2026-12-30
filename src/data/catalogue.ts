import type { AccountStatus, StorefrontStyle } from '@/types';

/** name, description, section, price in rand, drawing, background tint, sold out? */
type ProductRow = [string, string, string, number, string, string, 'sold-out'?];

export interface ShopSeed {
  id: string;
  ownerName: string;
  name: string;
  categoryId: string;
  street: string;
  suburbId: string;
  description: string;
  prepMinutes: number;
  hours: [open: string, close: string, sunday: 'open' | 'closed'];
  status: AccountStatus;
  statusReason?: string;
  style: StorefrontStyle;
  products: ProductRow[];
}

/** Every business, person and address here is made up for the demo. */
export const shopSeeds: ShopSeed[] = [
  {
    id: 'bunny-bean', ownerName: 'Priya Naidoo', name: 'Bunny & Bean Takeaway', categoryId: 'restaurants',
    street: 'Shop 2, 14 Flamboyant Lane', suburbId: 'umbilo', prepMinutes: 25, hours: ['10:00', '21:00', 'open'], status: 'approved',
    description: 'Durban bunny chows and curries, cooked in small pots through the day. Say how hot you like it.',
    style: { wall: '#f7d98b', awning: '#a3114f', parapet: 'step' },
    products: [
      ['Quarter mutton bunny', 'Slow-cooked mutton curry in a hollowed quarter loaf, with carrot sambals.', 'Bunny chow', 98, 'bunny', '#ffe7b8'],
      ['Quarter bean bunny', 'Sugar bean curry in a quarter loaf. Vegetarian.', 'Bunny chow', 58, 'bunny', '#e8eccb'],
      ['Chicken curry and rice', 'Bone-in chicken curry with basmati rice and a poppadom.', 'Curries', 85, 'curry', '#ffd9c2'],
      ['Mutton roti roll', 'Mutton curry and potato rolled in a soft butter roti.', 'Rolls', 82, 'roti', '#f4e3c8'],
      ['Potato samoosas (6)', 'Six crisp samoosas with a chilli dip.', 'Sides', 36, 'samosa', '#fbe0a6'],
      ['Mango lassi', 'Yoghurt, mango and a little cardamom. 350 ml.', 'Drinks', 32, 'drink', '#ffe39b'],
    ],
  },
  {
    id: 'zodwas-table', ownerName: 'Zodwa Khumalo', name: 'Zodwa’s Table', categoryId: 'restaurants',
    street: '31 Coral Tree Road', suburbId: 'glenwood', prepMinutes: 30, hours: ['11:00', '19:30', 'closed'], status: 'approved',
    description: 'Home-style plates: something slow-cooked, something green and always pap or jeqe on the side.',
    style: { wall: '#c9e0d3', awning: '#1f5a4a', parapet: 'curve' },
    products: [
      ['Beef stew and jeqe', 'Beef stew with steamed bread and chakalaka.', 'Plates', 92, 'plate', '#dfeadb'],
      ['Grilled chicken plate', 'Quarter chicken with pap, spinach and tomato gravy.', 'Plates', 88, 'chicken', '#fde2c4'],
      ['Umngqusho bowl', 'Samp and beans, cooked soft with onion and thyme. Vegetarian.', 'Plates', 62, 'curry', '#eee0cf'],
      ['Beef burger and chips', 'Flame-grilled patty, tomato relish and hand-cut chips.', 'Quick bites', 79, 'burger', '#ffe0b0'],
      ['Homemade ginger beer', 'Sharp, not too sweet. 500 ml.', 'Drinks', 28, 'bottle', '#f0e6b8'],
    ],
  },
  {
    id: 'corner-basket', ownerName: 'Yusuf Cassim', name: 'Corner Basket Grocer', categoryId: 'groceries',
    street: '88 Fig Tree Road', suburbId: 'umbilo', prepMinutes: 20, hours: ['07:00', '20:00', 'open'], status: 'approved',
    description: 'The everyday shop: bread, milk, maize meal and the thing you forgot.',
    style: { wall: '#bfdcea', awning: '#1d4e89', parapet: 'flat' },
    products: [
      ['Maize meal 5 kg', 'Super fine white maize meal.', 'Pantry', 74.99, 'sack', '#dcebf4'],
      ['Long grain rice 2 kg', 'Parboiled long grain rice.', 'Pantry', 49.99, 'sack', '#f3ead2'],
      ['Full cream milk 2 L', 'Fresh full cream milk.', 'Dairy and eggs', 37.99, 'milk', '#d8e9f5'],
      ['Large eggs (18)', 'Tray of 18 large eggs.', 'Dairy and eggs', 62.99, 'eggs', '#f5e4cf'],
      ['Baked beans 410 g', 'Beans in tomato sauce.', 'Pantry', 17.99, 'tin', '#fcd9cb'],
      ['Sunflower oil 750 ml', 'Pure sunflower oil.', 'Pantry', 34.99, 'bottle', '#fbeaa5'],
    ],
  },
  {
    id: 'crate-kin', ownerName: 'Lindani Zulu', name: 'Crate & Kin Greens', categoryId: 'groceries',
    street: '5 Milkwood Close', suburbId: 'carrington-heights', prepMinutes: 20, hours: ['07:30', '17:30', 'closed'], status: 'approved',
    description: 'Fruit and vegetables bought at the morning market, packed by the crate or the handful.',
    style: { wall: '#d9e6a8', awning: '#3f6b1f', parapet: 'peak' },
    products: [
      ['Family veg box', 'Potatoes, onions, carrots, butternut, cabbage and spinach. About 7 kg.', 'Boxes', 159, 'veg', '#e2eec6'],
      ['Curry starter pack', 'Tomatoes, onions, chillies, dhania, garlic and ginger.', 'Boxes', 54, 'herbs', '#d9ecd0'],
      ['Queen pineapples (3)', 'Three small, sweet KZN pineapples.', 'Fruit', 39, 'pineapple', '#ffedaa'],
      ['Bananas 1 kg', 'About seven bananas, ready to eat.', 'Fruit', 24.9, 'banana', '#fff0b3'],
    ],
  },
  {
    id: 'blok-blade', ownerName: 'Riaan Botha', name: 'Blok & Blade Butchery', categoryId: 'butcheries',
    street: '120 Harbour View Street', suburbId: 'congella', prepMinutes: 20, hours: ['08:00', '17:30', 'closed'], status: 'approved',
    description: 'Cut to order, with wors made in the shop and biltong hung at the back.',
    style: { wall: '#f0c9c0', awning: '#8c1c13', parapet: 'fin' },
    products: [
      ['Weekend braai pack', 'Four lamb chops, 1 kg boerewors and six chicken pieces. Feeds 4 to 5.', 'Braai', 329, 'steak', '#f8d6cf'],
      ['Beef boerewors 1 kg', 'Coarse beef wors with coriander.', 'Braai', 124.9, 'wors', '#fbdcc7'],
      ['Rump steak 500 g', 'Aged beef rump, cut thick.', 'Beef', 109.9, 'steak', '#f5cfc9'],
      ['Lean beef mince 500 g', 'Freshly minced each morning.', 'Beef', 69.9, 'mince', '#f9dbd3'],
      ['Sliced biltong 200 g', 'Beef biltong, medium-wet.', 'Dried', 96, 'biltong', '#ecd8c6'],
    ],
  },
  {
    id: 'golden-crumb', ownerName: 'Marlene Pather', name: 'Golden Crumb Bakery', categoryId: 'bakeries',
    street: '9 Jacaranda Avenue', suburbId: 'glenwood', prepMinutes: 15, hours: ['06:30', '16:00', 'open'], status: 'approved',
    description: 'Bread out of the oven by seven. Pies by ten. Milk tart until it’s gone.',
    style: { wall: '#fbe3bd', awning: '#b45309', parapet: 'curve' },
    products: [
      ['Farmhouse white loaf', 'Thick crust, soft middle. Unsliced.', 'Bread', 32, 'loaf', '#fdeccb'],
      ['Seeded brown loaf', 'Brown bread with sunflower, linseed and sesame.', 'Bread', 38, 'loaf', '#eadbc4'],
      ['Steak and pepper pie', 'Flaky pastry, slow-cooked beef.', 'Pies', 36, 'pie', '#fbdfb5'],
      ['Whole milk tart', 'Cinnamon-dusted, 23 cm. Serves 8.', 'Sweet', 95, 'tart', '#fff1cf'],
      ['Butter croissants (4)', 'Baked this morning.', 'Sweet', 72, 'croissant', '#fce6c0', 'sold-out'],
    ],
  },
  {
    id: 'fundi-hardware', ownerName: 'Bongani Cele', name: 'Fundi Hardware & Home', categoryId: 'retail',
    street: '203 Fig Tree Road', suburbId: 'umbilo', prepMinutes: 15, hours: ['08:00', '17:00', 'closed'], status: 'approved',
    description: 'Bulbs, plugs, paint and straight answers about which screw you need.',
    style: { wall: '#ffd36e', awning: '#22333b', parapet: 'flat' },
    products: [
      ['LED bulb 9 W (2 pack)', 'Warm white, B22 bayonet cap.', 'Electrical', 54.9, 'bulb', '#fff0b8'],
      ['Extension lead 5 m', 'Four-way multiplug with a surge switch.', 'Electrical', 169, 'cord', '#dfe5ea'],
      ['Claw hammer 450 g', 'Steel head with a rubber grip.', 'Tools', 119, 'hammer', '#fbdcae'],
      ['White wall paint 5 L', 'Washable matt, for indoor walls.', 'Paint', 289, 'paint', '#d9e6f2'],
    ],
  },
  {
    id: 'paper-kite', ownerName: 'Amahle Ngcobo', name: 'Paper Kite Gifts', categoryId: 'retail',
    street: '17 Ridge Garden Road', suburbId: 'berea', prepMinutes: 15, hours: ['09:00', '17:00', 'closed'], status: 'approved',
    description: 'Stationery, cards and small presents that look like you planned ahead.',
    style: { wall: '#d6d0ee', awning: '#4b3b8f', parapet: 'peak' },
    products: [
      ['A5 lined notebook', '160 pages with a cloth spine.', 'Stationery', 89, 'notebook', '#dfdaf4'],
      ['Gel pens (6)', 'Six colours, fine tip.', 'Stationery', 64, 'pens', '#d3e6f0'],
      ['Birthday card', 'Printed locally on recycled card, blank inside.', 'Cards and wrap', 35, 'card', '#fbd8e4'],
      ['Gift box, wrapped', 'Candle, tea and shortbread, wrapped with a ribbon.', 'Presents', 245, 'gift', '#f9dbe0'],
    ],
  },
  {
    id: 'bulwer-pharmacy', ownerName: 'Fathima Essop', name: 'Bulwer Park Pharmacy', categoryId: 'pharmacies',
    street: '62 Park Edge Road', suburbId: 'bulwer', prepMinutes: 15, hours: ['08:00', '18:30', 'open'], status: 'approved',
    description: 'Front-shop items only: first aid, skin care and baby basics. This demo doesn’t handle medicines or prescriptions.',
    style: { wall: '#cfe9e6', awning: '#0f766e', parapet: 'step' },
    products: [
      ['Fabric plasters (40)', 'Assorted sizes, breathable.', 'First aid', 42.9, 'plaster', '#fde0cf'],
      ['Sunscreen SPF 50 200 ml', 'Water resistant, for face and body.', 'Skin care', 149.9, 'tube', '#ffe9ad'],
      ['Aqueous cream 500 ml', 'Unscented everyday moisturiser.', 'Skin care', 46.9, 'jar', '#d6ebf0'],
      ['Digital thermometer', 'Flexible tip with a fever alert.', 'First aid', 99.9, 'thermometer', '#d9ece8'],
      ['Size 4 nappies (50)', 'For 9 to 14 kg.', 'Baby', 219, 'pack', '#e0e7fa'],
    ],
  },
  {
    id: 'petal-post', ownerName: 'Claire Govender', name: 'Petal Post Florist', categoryId: 'florists',
    street: '40 Musgrave Terrace', suburbId: 'musgrave', prepMinutes: 35, hours: ['08:00', '16:30', 'closed'], status: 'approved',
    description: 'Seasonal stems tied by hand, with proteas whenever the farms have them.',
    style: { wall: '#f6cfdd', awning: '#5b7f2b', parapet: 'curve' },
    products: [
      ['Seasonal hand-tied bunch', 'Mixed stems in brown paper. No two are the same.', 'Bouquets', 295, 'bouquet', '#fbdbe6'],
      ['Dozen red roses', 'Twelve long-stem roses with greenery.', 'Bouquets', 420, 'roses', '#f9d3d6'],
      ['King protea stem', 'One large protea, wrapped.', 'Single stems', 95, 'protea', '#f3dbe6'],
      ['Potted peace lily', 'In a 15 cm ceramic pot. Likes shade.', 'Plants', 189, 'plant', '#dbead6'],
    ],
  },
  {
    id: 'shireens-samoosas', ownerName: 'Shireen Khan', name: 'Shireen’s Samoosas', categoryId: 'home-based',
    street: '7 Hibiscus Crescent', suburbId: 'glenmore', prepMinutes: 45, hours: ['09:00', '17:00', 'closed'], status: 'approved',
    description: 'Folded at a kitchen table in Glenmore. Ready to eat, or frozen for later.',
    style: { wall: '#ffcfa3', awning: '#7c2d12', parapet: 'peak' },
    products: [
      ['Mince samoosas (12)', 'Beef mince with mint and spring onion. Fried and ready.', 'Hot', 84, 'samosa', '#ffe2bd'],
      ['Frozen samoosas (24)', 'Choose at the door: mince, chicken or potato.', 'Freezer', 138, 'samosa', '#d8e7f3'],
      ['Chilli bites (12)', 'Crisp gram flour bites with spinach.', 'Hot', 45, 'bites', '#fce3a1'],
      ['Mango atchar 400 g', 'Raw mango pickle. Proper heat.', 'Jars', 58, 'jar', '#ffdf9a'],
    ],
  },
  {
    id: 'khanya-candles', ownerName: 'Thandeka Dlamini', name: 'Khanya Candle Co.', categoryId: 'home-based',
    street: '22 Umdoni Road', suburbId: 'manor-gardens', prepMinutes: 30, hours: ['09:00', '16:00', 'closed'], status: 'approved',
    description: 'Soy candles and soap poured in a garden workshop. “Khanya” means light.',
    style: { wall: '#e7dccb', awning: '#6b4226', parapet: 'fin' },
    products: [
      ['Lemongrass soy candle', 'Burns for about 35 hours.', 'Candles', 145, 'candle', '#f1ecc4'],
      ['Load-shedding candles (6)', 'Plain, steady and drip-free. Four hours each.', 'Candles', 78, 'candles', '#e6e2da'],
      ['Rooibos soap bar', 'Cold-processed, 110 g.', 'Bath', 48, 'soap', '#f4d9c6'],
      ['Beeswax wraps (3)', 'Reusable food wraps in three sizes.', 'Kitchen', 125, 'wrap', '#dfeacf'],
    ],
  },
  {
    id: 'seaview-braai', ownerName: 'Kyle Moodley', name: 'Sea View Braai Supply', categoryId: 'butcheries',
    street: '3 Lookout Road', suburbId: 'sea-view', prepMinutes: 25, hours: ['09:00', '18:00', 'closed'], status: 'pending',
    description: 'Wood, charcoal and marinated cuts for the weekend.',
    style: { wall: '#ead7c3', awning: '#3a3a3a', parapet: 'step' },
    products: [
      ['Marinated chicken espetada', 'Two skewers in garlic and bay.', 'Braai', 98, 'chicken', '#fbdfc2'],
      ['Sosaties (4)', 'Beef and apricot on wooden skewers.', 'Braai', 89, 'steak', '#f7d5c5'],
    ],
  },
  {
    id: 'quick-puff', ownerName: 'Dean Marais', name: 'Quick Puff Kiosk', categoryId: 'retail',
    street: '1 Station Lane', suburbId: 'rossburgh', prepMinutes: 10, hours: ['08:00', '22:00', 'open'], status: 'rejected',
    statusReason: 'Vapes and tobacco are age-restricted and not allowed on the marketplace.',
    description: 'Vapes and accessories.', style: { wall: '#d4d4d8', awning: '#3f3f46', parapet: 'flat' }, products: [],
  },
  {
    id: 'rossburgh-mart', ownerName: 'Sanele Mthembu', name: 'Rossburgh Mini Mart', categoryId: 'groceries',
    street: '54 Railway Road', suburbId: 'rossburgh', prepMinutes: 20, hours: ['07:00', '19:00', 'open'], status: 'suspended',
    statusReason: 'Three orders in a row were late or incomplete.',
    description: 'Cold drinks, airtime and basics near the station.', style: { wall: '#cfe0c3', awning: '#7f1d1d', parapet: 'flat' },
    products: [['Cola 2 L', 'Chilled.', 'Drinks', 26.99, 'bottle', '#f3d3cf']],
  },
];

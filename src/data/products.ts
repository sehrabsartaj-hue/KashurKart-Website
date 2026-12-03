import { CategoryInfo, Product, Testimonial } from '../types';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_kashmir_banner_1796287799327.jpg';
export const APPLES_IMAGE = '/src/assets/images/cat_kashmiri_apples_1796287799531.jpg';
export const DRY_FRUITS_IMAGE = '/src/assets/images/cat_dry_fruits_1796287799432.jpg';
export const SAFFRON_IMAGE = '/src/assets/images/cat_saffron_spices_1796287799880.jpg';
export const KASHMIRI_FOOD_IMAGE = '/src/assets/images/cat_kashmiri_food_1796287799797.jpg';
export const PASHMINA_IMAGE = '/src/assets/images/cat_pashmina_clothing_1796287799936.jpg';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'Kashmiri Apples',
    title: 'Kashmiri Apples',
    subtitle: 'Shopian & Sopore Orchard Harvest',
    itemCountLabel: 'Ambri, Delicious & Gala',
    image: APPLES_IMAGE,
  },
  {
    id: 'Dry Fruits',
    title: 'Dry Fruits',
    subtitle: 'Kagzi Walnuts & Mamra Almonds',
    itemCountLabel: 'Sun-Dried & Cold-Pressed',
    image: DRY_FRUITS_IMAGE,
  },
  {
    id: 'Saffron and Spices',
    title: 'Saffron and Spices',
    subtitle: 'GI-Tagged Pampore Mongra',
    itemCountLabel: 'Single-Origin Harvest',
    image: SAFFRON_IMAGE,
  },
  {
    id: 'Kashmiri Food',
    title: 'Kashmiri Food',
    subtitle: 'Kahwa Tea, Sulai Honey & Wazwan',
    itemCountLabel: 'Small-Batch Pantry',
    image: KASHMIRI_FOOD_IMAGE,
  },
  {
    id: 'Handicrafts',
    title: 'Handicrafts',
    subtitle: 'Walnut Wood & Engraved Copper',
    itemCountLabel: 'Master Artisan Guild',
    image: HERO_BANNER_IMAGE,
    imageFocusClass: 'object-[16%_58%] scale-[1.18]',
  },
  {
    id: 'Clothing',
    title: 'Clothing',
    subtitle: 'Sozni Pashmina & Embroidered Pherans',
    itemCountLabel: 'Hand-Spun Changthangi',
    image: PASHMINA_IMAGE,
    imageFocusClass: 'object-[75%_50%]',
  },
];

const RAW_PRODUCTS: Array<
  Omit<Product, 'stock' | 'published' | 'specifications' | 'images' | 'discountPercent'>
> = [
  {
    id: 'kk-saffron-mongra',
    slug: 'pampore-mongra-saffron-grade-a1',
    name: 'Pampore Mongra Saffron (Grade A1)',
    category: 'Saffron and Spices',
    origin: 'Pampore Karewas, Pulwama',
    shortDescription:
      'Pure deep-crimson Crocus sativus stigmas harvested at dawn from alluvial Karewa highlands.',
    description:
      'Cultivated in the mineral-rich Karewa plateaus of Pampore at 1,600 meters, our Grade-A1 Mongra saffron consists exclusively of thick, unbroken crimson stigmas with zero floral waste. Lab-verified for high crocin (color), picrocrocin (flavor), and safranal (aroma), packed in airtight apothecary glass to preserve potency for biryanis, Kahwa, and festive desserts.',
    image: SAFFRON_IMAGE,
    galleryImages: [
      { src: SAFFRON_IMAGE, label: 'Apothecary Jar' },
      { src: HERO_BANNER_IMAGE, focusClass: 'object-[49%_58%] scale-110', label: 'Heritage Presentation' },
    ],
    price: 1650,
    compareAtPrice: 1950,
    rating: 4.9,
    reviewCount: 284,
    inStock: true,
    featured: true,
    specialOfferLabel: 'Save 15% · Harvest Batch',
    variants: [
      { id: '2g', label: '2g Glass Jar', price: 850, compareAtPrice: 990 },
      { id: '5g', label: '5g Glass Jar', price: 1650, compareAtPrice: 1950 },
      { id: '10g', label: '10g Collector Tin', price: 3150, compareAtPrice: 3750 },
    ],
    highlights: [
      '100% pure red stigmas (Mongra cut) — ISO 3632 Category I',
      'Direct harvest from GI-registered Pampore grower co-op',
      'Sealed in UV-shielded corked apothecary glass with brass spoon',
    ],
    reviews: [
      {
        id: 'r1',
        author: 'Meenakshi Iyer',
        location: 'Bengaluru',
        rating: 5,
        date: '14 Nov 2026',
        comment:
          'Three strands bloom into luminous golden-amber within minutes in warm milk. Unmatched aroma compared to supermarket saffron.',
      },
      {
        id: 'r2',
        author: 'Arjun Malhotra',
        location: 'New Delhi',
        rating: 5,
        date: '02 Nov 2026',
        comment:
          'The glass jar packaging keeps the threads completely dry and fragrant. Ordered the 10g tin for wedding gifting.',
      },
    ],
  },
  {
    id: 'kk-apples-ambri',
    slug: 'royal-kashmiri-ambri-apples',
    name: 'Royal Kashmiri Ambri Apples',
    category: 'Kashmiri Apples',
    origin: 'Shopian High-Altitude Orchards',
    shortDescription:
      'Crisp, aromatic heirloom Ambri apples hand-picked at peak autumn sweetness and chilled for dispatch.',
    description:
      'Known across the valley as Kashmir’s native heirloom treasure, Ambri apples carry an unmistakable honeyed fragrance, dense crunch, and balanced sweet-tart finish. Harvested from family-tended orchards in Shopian and cushioned in ventilated pulp trays so every fruit arrives crisp and unbruised.',
    image: APPLES_IMAGE,
    galleryImages: [
      { src: APPLES_IMAGE, label: 'Orchard Basket' },
      { src: HERO_BANNER_IMAGE, focusClass: 'object-[92%_75%] scale-125', label: 'Fresh Harvest' },
    ],
    price: 980,
    compareAtPrice: 1150,
    rating: 4.8,
    reviewCount: 196,
    inStock: true,
    featured: true,
    specialOfferLabel: 'Orchard Direct',
    variants: [
      { id: '3kg', label: '3 kg Crate (14–16 pcs)', price: 980, compareAtPrice: 1150 },
      { id: '5kg', label: '5 kg Family Crate', price: 1540, compareAtPrice: 1800 },
      { id: '10kg', label: '10 kg Estate Box', price: 2890, compareAtPrice: 3400 },
    ],
    highlights: [
      'Hand-graded A-class fruit with zero artificial wax coating',
      'Picked and dispatched within 48 hours via temperature-controlled transit',
      'Naturally crisp texture and floral Ambri aroma',
    ],
    reviews: [
      {
        id: 'r3',
        author: 'Sana Merchant',
        location: 'Mumbai',
        rating: 5,
        date: '19 Nov 2026',
        comment:
          'Opened the box and the entire kitchen smelled like an apple orchard. Crisp, juicy, and zero wax residue.',
      },
    ],
  },
  {
    id: 'kk-dryfruits-walnuts',
    slug: 'kashmiri-kagzi-paper-shell-walnuts',
    name: 'Kashmiri Kagzi Paper-Shell Walnuts',
    category: 'Dry Fruits',
    origin: 'Anantnag & Kupwara Groves',
    shortDescription:
      'Thin-shelled organic Kagzi walnuts packed with rich, pale-amber kernels high in Omega-3 oils.',
    description:
      'Grown without chemical sprays in high-altitude walnut groves, Kashmiri Kagzi walnuts feature shells thin enough to crack by hand, yielding plump, buttery snow-white and golden kernels without bitterness. Sun-dried naturally on slate rooftops.',
    image: DRY_FRUITS_IMAGE,
    galleryImages: [
      { src: DRY_FRUITS_IMAGE, label: 'Assorted Brass Bowls' },
      { src: HERO_BANNER_IMAGE, focusClass: 'object-[60%_72%] scale-125', label: 'Whole & Shelled' },
    ],
    price: 890,
    compareAtPrice: 1050,
    rating: 4.9,
    reviewCount: 241,
    inStock: true,
    featured: true,
    variants: [
      { id: '500g', label: '500g Whole In-Shell', price: 890, compareAtPrice: 1050 },
      { id: '1kg', label: '1 kg Whole In-Shell', price: 1680, compareAtPrice: 1980 },
      { id: '500g-kernels', label: '500g Hand-Cracked Halves', price: 1190, compareAtPrice: 1380 },
    ],
    highlights: [
      'Current-season snow-white to light-amber kernels',
      'Cold-climate wild-grown trees free from bleaching agents',
      'Vacuum-sealed kraft pouch to lock in crunch and natural oils',
    ],
    reviews: [
      {
        id: 'r4',
        author: 'Dr. Vikram Sethi',
        location: 'Chandigarh',
        rating: 5,
        date: '10 Nov 2026',
        comment:
          'You can crack two together in your palm effortlessly, and the kernels taste sweet and creamy rather than astringent.',
      },
    ],
  },
  {
    id: 'kk-clothing-pashmina',
    slug: 'emerald-sozni-embroidered-pashmina-shawl',
    name: 'Forest Emerald Sozni Pashmina Shawl',
    category: 'Clothing',
    origin: 'Srinagar Artisan Looms',
    shortDescription:
      'Hand-spun 100% Changthangi cashmere shawl finished with antique gold Sozni paisley needlework.',
    description:
      'Woven on traditional wooden Kani handlooms from ultra-fine 14-micron Ladakhi Changthangi underfleece, this heirloom forest-green Pashmina shawl undergoes months of delicate Sozni needle embroidery by master artisans in downtown Srinagar. Featherlight warmth with timeless drape.',
    image: PASHMINA_IMAGE,
    imageFocusClass: 'object-[76%_52%]',
    galleryImages: [
      { src: PASHMINA_IMAGE, focusClass: 'object-[76%_52%]', label: 'Shawl Drape' },
      { src: HERO_BANNER_IMAGE, focusClass: 'object-[78%_55%] scale-110', label: 'Embroidery Detail' },
    ],
    price: 14800,
    compareAtPrice: 17500,
    rating: 5.0,
    reviewCount: 74,
    inStock: true,
    featured: true,
    specialOfferLabel: 'Save 15% · Artisan Signed',
    variants: [
      { id: 'shawl-box', label: 'Full Shawl (100×200 cm)', price: 14800, compareAtPrice: 17500 },
      { id: 'stole', label: 'Evening Stole (70×200 cm)', price: 11200, compareAtPrice: 13000 },
    ],
    highlights: [
      'Pure hand-spun Changthangi cashmere with GI authenticity seal',
      'Over 140 hours of fine Sozni needlework in antique gold thread',
      'Delivered in cedar-lined breathable cotton keepsake wrap',
    ],
    reviews: [
      {
        id: 'r5',
        author: 'Nandini Rao',
        location: 'Hyderabad',
        rating: 5,
        date: '22 Nov 2026',
        comment:
          'Remarkably light yet immediately warm. The antique gold paisley borders over deep forest green look extraordinary.',
      },
    ],
  },
  {
    id: 'kk-food-sulai-honey',
    slug: 'kashmiri-white-sulai-acacia-honey',
    name: 'Kashmiri White Sulai Acacia Honey',
    category: 'Kashmiri Food',
    origin: 'Pulwama & Budgam Foothills',
    shortDescription:
      'Raw, unheated monofloral acacia honey harvested from high-altitude spring blossoms.',
    description:
      'Harvested once a year when Himalayan white Sulai (wild acacia) trees burst into bloom, this rare pale-gold honey is cold-extracted and never pasteurized. Its delicate floral finish makes it an essential companion for Kashmiri Kahwa, morning toast, and herbal infusions.',
    image: KASHMIRI_FOOD_IMAGE,
    imageFocusClass: 'object-[72%_52%]',
    galleryImages: [
      { src: KASHMIRI_FOOD_IMAGE, focusClass: 'object-[72%_52%]', label: 'Honey Jar' },
      { src: KASHMIRI_FOOD_IMAGE, label: 'With Kahwa' },
    ],
    price: 780,
    compareAtPrice: 920,
    rating: 4.9,
    reviewCount: 163,
    inStock: true,
    featured: true,
    variants: [
      { id: '350g', label: '350g Glass Jar', price: 780, compareAtPrice: 920 },
      { id: '700g', label: '700g Reserve Jar', price: 1420, compareAtPrice: 1680 },
    ],
    highlights: [
      '100% raw monofloral acacia honey — zero added sugar or heating',
      'NMR-verified purity and slow natural crystallization profile',
      'Includes handcrafted sheesham wood honey dipper',
    ],
    reviews: [
      {
        id: 'r6',
        author: 'Farhan Qureshi',
        location: 'Lucknow',
        rating: 5,
        date: '08 Nov 2026',
        comment:
          'Light, translucent, and subtly floral—completely different from commercial dark honey.',
      },
    ],
  },
  {
    id: 'kk-food-royal-kahwa',
    slug: 'royal-saffron-almond-kahwa-blend',
    name: 'Royal Saffron & Almond Kahwa Blend',
    category: 'Kashmiri Food',
    origin: 'Srinagar Tea Blending House',
    shortDescription:
      'Whole-leaf Kashmiri green tea infused with Pampore saffron, green cardamom, cinnamon bark, and rose petals.',
    description:
      'Crafted using whole spring-flush green tea leaves blended with crushed green cardamom, Ceylon cinnamon, dried rose petals, and genuine Pampore saffron threads. Brews into a shimmering amber cup ready to top with slivered Kashmiri Mamra almonds.',
    image: KASHMIRI_FOOD_IMAGE,
    imageFocusClass: 'object-[26%_58%]',
    galleryImages: [
      { src: KASHMIRI_FOOD_IMAGE, focusClass: 'object-[26%_58%]', label: 'Brewed Brass Cup' },
      { src: SAFFRON_IMAGE, label: 'Saffron & Cardamom Base' },
    ],
    price: 640,
    compareAtPrice: 750,
    rating: 4.8,
    reviewCount: 218,
    inStock: true,
    featured: true,
    specialOfferLabel: 'Bestseller',
    variants: [
      { id: '150g', label: '150g Loose Leaf Tin (40 cups)', price: 640, compareAtPrice: 750 },
      { id: '300g', label: '300g Gift Caddy + Almonds', price: 1180, compareAtPrice: 1390 },
    ],
    highlights: [
      'Whole green tea leaves blended with real saffron and spices',
      'Zero artificial flavourings or tea dust',
      'Paired with sliced Kashmiri Mamra almond garnish pack',
    ],
    reviews: [
      {
        id: 'r7',
        author: 'Ananya Deshmukh',
        location: 'Pune',
        rating: 5,
        date: '16 Nov 2026',
        comment:
          'Every evening feels ceremonial with a warm brass cup of this Kahwa. The cardamom and saffron balance is spot-on.',
      },
    ],
  },
  {
    id: 'kk-craft-copper-samovar',
    slug: 'hand-engraved-kashmiri-copper-samovar',
    name: 'Hand-Engraved Kashmiri Copper Samovar',
    category: 'Handicrafts',
    origin: 'Zaina Kadal Copper Guild, Srinagar',
    shortDescription:
      'Heirloom pure copper kettle with traditional Naqashi floral chasing and food-safe kalai tin lining.',
    description:
      'Hammered and hand-chased over three weeks by master coppersmiths in Old Srinagar, this decorative yet functional Kashmiri samovar features intricate Chinar and floral Naqashi motifs. Interior lined with pure kalai (tin) for authentic Kahwa service.',
    image: HERO_BANNER_IMAGE,
    imageFocusClass: 'object-[16%_58%] scale-[1.15]',
    galleryImages: [
      { src: HERO_BANNER_IMAGE, focusClass: 'object-[16%_58%] scale-[1.15]', label: 'Chased Copper Body' },
      { src: HERO_BANNER_IMAGE, label: 'Table Setting' },
    ],
    price: 6400,
    compareAtPrice: 7600,
    rating: 4.9,
    reviewCount: 58,
    inStock: true,
    featured: true,
    specialOfferLabel: 'Save 16% · Limited Run',
    variants: [
      { id: '1.5L', label: '1.5 Litre Display & Serve', price: 6400, compareAtPrice: 7600 },
      { id: '2.5L', label: '2.5 Litre Heritage Kettle', price: 8900, compareAtPrice: 10500 },
    ],
    highlights: [
      'Heavy-gauge pure copper with hand-hammered Naqashi relief',
      'Traditional food-safe kalai interior tinning',
      'Care guide and natural tamarind polish sachet included',
    ],
    reviews: [
      {
        id: 'r8',
        author: 'Kabir Oberoi',
        location: 'Jaipur',
        rating: 5,
        date: '05 Nov 2026',
        comment:
          'A showpiece on our dining sideboard and genuinely keeps Kahwa piping hot when hosting dinner guests.',
      },
    ],
  },
  {
    id: 'kk-craft-walnut-box',
    slug: 'hand-carved-kashmiri-walnut-wood-box',
    name: 'Hand-Carved Kashmiri Walnut Jewelry Box',
    category: 'Handicrafts',
    origin: 'Rainawari Woodcarving Workshop',
    shortDescription:
      'Aged Kashmir walnut wood chest with deep undercut Chinar floral relief and brass clasp.',
    description:
      'Carved from seasoned 300-year-old-lineage Kashmiri walnut timber, this keepsake chest exhibits semi-relief undercut floral scrollwork and hand-fitted antique brass hinges. Finished with natural beeswax to reveal the deep chocolate grain of genuine walnut.',
    image: PASHMINA_IMAGE,
    imageFocusClass: 'object-[22%_54%] scale-[1.12]',
    galleryImages: [
      { src: PASHMINA_IMAGE, focusClass: 'object-[22%_54%] scale-[1.12]', label: 'Carved Relief Detail' },
      { src: PASHMINA_IMAGE, label: 'With Pashmina Drape' },
    ],
    price: 4200,
    compareAtPrice: 4950,
    rating: 4.9,
    reviewCount: 89,
    inStock: true,
    featured: true,
    variants: [
      { id: 'medium', label: 'Medium Chest (8×5 in)', price: 4200, compareAtPrice: 4950 },
      { id: 'large', label: 'Heirloom Chest (11×7 in)', price: 6150, compareAtPrice: 7200 },
    ],
    highlights: [
      'Solid seasoned Kashmir walnut wood — never veneer or MDF',
      'Velvet-lined interior compartments for watches, jewelry, or saffron',
      'Hand-rubbed beeswax satin finish',
    ],
    reviews: [
      {
        id: 'r9',
        author: 'Priya Menon',
        location: 'Kochi',
        rating: 5,
        date: '12 Nov 2026',
        comment:
          'The carving depth is museum quality and the subtle wood aroma when you lift the lid is wonderful.',
      },
    ],
  },
  {
    id: 'kk-dryfruits-mamra',
    slug: 'kashmiri-mamra-almonds-sun-dried-apricots',
    name: 'Mamra Almonds & Hunza Apricot Reserve',
    category: 'Dry Fruits',
    origin: 'Pulwama & Kargil Belt',
    shortDescription:
      'High-oil heirloom Mamra almonds paired with naturally sun-dried sweet Himalayan apricots.',
    description:
      'Unlike flat commercial almonds, indigenous Kashmiri Mamra almonds hold nearly twice the natural almond oil content, offering a rich crunch and sweet nutty aroma. Paired in our reserve collection with sulphur-free sun-cured Himalayan apricots.',
    image: DRY_FRUITS_IMAGE,
    imageFocusClass: 'object-[68%_45%]',
    price: 1240,
    compareAtPrice: 1450,
    rating: 4.8,
    reviewCount: 132,
    inStock: true,
    variants: [
      { id: '500g-combo', label: '500g Duo Pack', price: 1240, compareAtPrice: 1450 },
      { id: '1kg-combo', label: '1 kg Reserve Tin', price: 2350, compareAtPrice: 2750 },
    ],
    highlights: [
      'Unblanched, unroasted heirloom Mamra kernels rich in vitamin E',
      'Zero sulphur dioxide or glossy oil coatings on dried apricots',
      'Ideal for soaked morning wellness or festive gifting',
    ],
    reviews: [],
  },
  {
    id: 'kk-spices-ver-masala',
    slug: 'kashmiri-degi-mirch-wazwan-spice-collection',
    name: 'Kashmiri Red Chilli & Green Cardamom Set',
    category: 'Saffron and Spices',
    origin: 'Pampore & Baramulla Farms',
    shortDescription:
      'Vibrant, mild-heat Kashmiri whole chillies with aromatic highland green cardamom pods.',
    description:
      'Famous for imparting a deep jewel-red hue to Rogan Josh and Yakhni without overwhelming heat, our sun-dried Kashmiri chillies are paired with plump, freshly harvested emerald cardamom pods for authentic valley cooking.',
    image: SAFFRON_IMAGE,
    imageFocusClass: 'object-[70%_65%]',
    price: 560,
    compareAtPrice: 680,
    rating: 4.7,
    reviewCount: 114,
    inStock: true,
    variants: [
      { id: '250g', label: '250g Spice Duo', price: 560, compareAtPrice: 680 },
      { id: '500g', label: '500g Chef Pack', price: 990, compareAtPrice: 1190 },
    ],
    highlights: [
      'Sun-cured whole chillies — zero Sudan dye or artificial colorants',
      'Whole green cardamom pods sealed at peak essential oil content',
      'Includes traditional Kashmiri Wazwan spice pairing card',
    ],
    reviews: [],
  },
  {
    id: 'kk-apples-red-delicious',
    slug: 'sopore-red-delicious-orchard-box',
    name: 'Sopore Red Delicious Orchard Crate',
    category: 'Kashmiri Apples',
    origin: 'Sopore Valley Orchards',
    shortDescription:
      'Deep ruby-skinned Sopore apples prized for crisp snap and sweet, velvety flesh.',
    description:
      'Grown in the cool riverside orchards of Sopore, these deep-ruby Kashmiri Red Delicious apples mature slowly under crisp Himalayan nights, concentrating natural fruit sugars while preserving firm crunch.',
    image: APPLES_IMAGE,
    imageFocusClass: 'object-[45%_55%] scale-105',
    price: 860,
    compareAtPrice: 990,
    rating: 4.8,
    reviewCount: 147,
    inStock: true,
    variants: [
      { id: '3kg', label: '3 kg Orchard Crate', price: 860, compareAtPrice: 990 },
      { id: '6kg', label: '6 kg Harvest Box', price: 1590, compareAtPrice: 1850 },
    ],
    highlights: [
      'Hand-selected export grade apples from Sopore orchards',
      'Zero synthetic surface wax — ready to wash and enjoy',
      'Individually netted in shock-absorbing export trays',
    ],
    reviews: [],
  },
  {
    id: 'kk-clothing-pheran',
    slug: 'tilla-embroidered-kashmiri-winter-pheran',
    name: 'Tilla-Embroidered Wool Kashmiri Pheran',
    category: 'Clothing',
    origin: 'Srinagar Heritage Atelier',
    shortDescription:
      'Tailored pure Kashmiri wool Pheran featuring metallic gold Tilla collar and cuff embroidery.',
    description:
      'A contemporary luxury take on Kashmir’s iconic winter silhouette. Crafted from soft spun merino-cashmere wool blend in deep forest green, accented with delicate gold Tilla zari work along the notched neckline, cuffs, and side pockets.',
    image: PASHMINA_IMAGE,
    imageFocusClass: 'object-[55%_45%] scale-105',
    price: 7400,
    compareAtPrice: 8800,
    rating: 4.9,
    reviewCount: 61,
    inStock: true,
    specialOfferLabel: 'Winter Atelier Release',
    variants: [
      { id: 'S-M', label: 'Size S / M (Relaxed Fit)', price: 7400, compareAtPrice: 8800 },
      { id: 'L-XL', label: 'Size L / XL (Relaxed Fit)', price: 7400, compareAtPrice: 8800 },
    ],
    highlights: [
      'Breathable heavyweight Kashmiri spun wool with soft satin lining',
      'Traditional metallic gold Tilla embroidery along collar and pockets',
      'Relaxed ankle-grazing drape suitable for festive and winter wear',
    ],
    reviews: [],
  },
];

export const PRODUCTS: Product[] = RAW_PRODUCTS.map((item, idx) => {
  const discountPercent =
    item.compareAtPrice && item.compareAtPrice > item.price
      ? Math.round(((item.compareAtPrice - item.price) / item.compareAtPrice) * 100)
      : 0;
  const images =
    item.galleryImages && item.galleryImages.length > 0
      ? item.galleryImages.map((g) => g.src)
      : [item.image];
  return {
    ...item,
    stock: 18 + ((idx * 7) % 30),
    published: true,
    discountPercent,
    images,
    specifications: item.highlights,
  };
});

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Rhea Kapoor',
    roleAndLocation: 'Culinary Director · New Delhi',
    purchasedItem: 'Pampore Mongra Saffron & Royal Kahwa',
    quote:
      'We switched our tasting menu to KashurKart’s Grade-A1 Mongra saffron six months ago. The colour release and floral aroma outperform every imported tin we tested.',
    rating: 5,
  },
  {
    id: 't2',
    name: 'Tariq & Amina Sheikh',
    roleAndLocation: 'Architects · Mumbai',
    purchasedItem: 'Copper Samovar & Sozni Pashmina Shawl',
    quote:
      'Both the hand-chased copper samovar and the emerald Sozni shawl arrived in heirloom packaging with artisan provenance notes. Truly museum-grade craftsmanship.',
    rating: 5,
  },
  {
    id: 't3',
    name: 'Siddharth Nair',
    roleAndLocation: 'Home Baker · Bengaluru',
    purchasedItem: 'Shopian Ambri Apples & Kagzi Walnuts',
    quote:
      'The Shopian Ambri apples arrived chilled and crisp within four days, with zero wax coating, alongside paper-shell walnuts that crack cleanly by hand.',
    rating: 5,
  },
];

export interface SpecialOffer {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  promoCode?: string;
  discountBadge: string;
  productId: string;
  image: string;
  imageFocusClass?: string;
}

export const SPECIAL_OFFERS: SpecialOffer[] = [
  {
    id: 'offer-saffron',
    eyebrow: 'Autumn Harvest Privilege',
    title: 'Pampore Mongra Saffron & Kahwa Pairing',
    description:
      'Enjoy 15% savings on current-season Grade-A1 Pampore saffron jars, plus an extra 10% off your entire order with code KASHMIR10 at checkout.',
    promoCode: 'KASHMIR10',
    discountBadge: 'Extra 10% Off · Code KASHMIR10',
    productId: 'kk-saffron-mongra',
    image: SAFFRON_IMAGE,
  },
  {
    id: 'offer-orchard',
    eyebrow: 'Cold-Chain Direct',
    title: 'Shopian Orchard Crate & Kagzi Walnuts',
    description:
      'Complimentary express insulated delivery on orders above ₹2,500. Stock up on unwaxed Shopian Ambri apples and hand-picked walnuts.',
    discountBadge: 'Free Express Shipping > ₹2,500',
    productId: 'kk-apples-ambri',
    image: APPLES_IMAGE,
  },
  {
    id: 'offer-artisan',
    eyebrow: 'Srinagar Artisan Guild',
    title: 'Sozni Pashmina & Heritage Walnut Wood',
    description:
      'Limited-run heirloom pieces signed by Srinagar master weavers and copper smiths, protected by our 100% GI authenticity guarantee.',
    discountBadge: 'Up to 16% Artisan Savings',
    productId: 'kk-clothing-pashmina',
    image: PASHMINA_IMAGE,
  },
];

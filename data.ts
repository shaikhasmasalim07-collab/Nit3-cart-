import { Product } from './types';

export const banners = [
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80", // fresh veg
  "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&w=800&q=80", // crafts pottery
  "https://images.unsplash.com/photo-1506617420156-8e4536971650?auto=format&fit=crop&w=800&q=80", // fresh fruits
  "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=800&q=80", // wooden crafts
  "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80", // spices
  "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80", // crafts decor
  "https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?auto=format&fit=crop&w=800&q=80"  // daily essentials
];

export const products: Product[] = [
  { id: 'g1', name: 'Fresh Organic Tomatoes', price: 40, category: 'grocery', unit: '1 kg', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80' },
  { id: 'g2', name: 'Whole Wheat Flour', price: 210, category: 'grocery', unit: '5 kg', image: 'https://images.unsplash.com/photo-1608681283627-2c9676e1074e?auto=format&fit=crop&w=400&q=80' },
  { id: 'c1', name: 'Handcrafted Clay Vase', price: 450, category: 'craft', unit: '1 piece', image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=400&q=80' },
  { id: 'g3', name: 'Cold Pressed Mustard Oil', price: 180, category: 'grocery', unit: '1 L', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=80' },
  { id: 'c2', name: 'Woven Bamboo Basket', price: 320, category: 'craft', unit: '1 piece', image: 'https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?auto=format&fit=crop&w=400&q=80' },
  { id: 'g4', name: 'Premium Basmati Rice', price: 550, category: 'grocery', unit: '5 kg', image: 'https://images.unsplash.com/photo-1586201375761-83865001e8ac?auto=format&fit=crop&w=400&q=80' },
  { id: 'c3', name: 'Wooden Carved Elephant', price: 890, category: 'craft', unit: '1 set', image: 'https://images.unsplash.com/photo-1531103636592-b06222b55f19?auto=format&fit=crop&w=400&q=80' },
  { id: 'g5', name: 'Mixed Spices Combo', price: 299, category: 'grocery', unit: 'Pack of 4', image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' }
];

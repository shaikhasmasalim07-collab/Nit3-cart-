export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  images?: string[];
  unit: string;
  description?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export type ViewState = 'shop' | 'cart' | 'checkout' | 'tracking' | 'privacy' | 'return-policy' | 'how-to-order' | 'terms' | 'orders' | 'admin' | 'product-details';

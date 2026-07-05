import { useState, useEffect } from 'react';
import { Splash } from './components/Splash';
import { Header, Footer, ProductCard, RatingBox } from './components/SharedUI';
import { Carousel } from './components/Carousel';
import { CartView, CheckoutView, TrackingView } from './components/CheckoutTracking';
import { OrdersView } from './components/Orders';
import { StaticPage } from './components/StaticPages';
import { AdminPanel } from './components/AdminPanel';
import { ProductDetailsView } from './components/ProductDetails';
import { Product, CartItem, ViewState } from './types';
import { Search } from 'lucide-react';
import { auth, db, collection, onSnapshot } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [view, setView] = useState<ViewState>('shop');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  
  useEffect(() => {
    const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    }, (error) => {
      console.error("Failed to fetch products:", error);
    });
    return () => unsubProducts();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  // Prevent scrolling during splash
  useEffect(() => {
    if (showSplash) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
  }, [showSplash]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQ = item.quantity + delta;
        return newQ > 0 ? { ...item, quantity: newQ } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = category === 'All' || p.category.toLowerCase() === category.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const [currentOrderId, setCurrentOrderId] = useState<string>('');

  const handlePlaceOrder = (orderId: string) => {
    setCurrentOrderId(orderId);
    setView('tracking');
    setCart([]); // Clear cart after placing order
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {showSplash && <Splash onComplete={() => setShowSplash(false)} />}
      
      {!showSplash && (
        <>
          <Header cartCount={cartCount} onViewChange={setView} user={user} />
          
          <main className="flex-grow w-full max-w-5xl mx-auto">
            {view === 'shop' && (
              <div className="fade-in animate-in pb-8">
                <div className="px-4 pt-4 pb-3 bg-white">
                  <div className="relative mb-3">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search groceries & crafts..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    {['All', ...Array.from(new Set(products.map(p => p.category)))].map(c => (
                      <button
                        key={c}
                        onClick={() => setCategory(c)}
                        className={`px-4 py-1.5 rounded-full text-[10px] font-bold whitespace-nowrap transition-colors capitalize ${category === c ? 'bg-brand text-canvas' : 'bg-gray-100 text-gray-600'}`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                
                <Carousel />
                
                <div className="px-4 mt-8">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Explore Products</h2>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                    {filteredProducts.map(product => (
                      <ProductCard 
                        key={product.id} 
                        product={product} 
                        onAdd={addToCart} 
                        onProductClick={(p) => {
                          setSelectedProduct(p);
                          setView('product-details');
                        }} 
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-8">
                  <RatingBox user={user} />
                </div>
              </div>
            )}

            {view === 'product-details' && selectedProduct && (
              <ProductDetailsView product={selectedProduct} onViewChange={setView} onAddToCart={addToCart} />
            )}

            {view === 'cart' && (
              <CartView cart={cart} updateQuantity={updateQuantity} onViewChange={setView} />
            )}

            {view === 'checkout' && (
              <CheckoutView cart={cart} onPlaceOrder={handlePlaceOrder} onViewChange={setView} user={user} />
            )}

            {view === 'tracking' && (
              <TrackingView onViewChange={setView} orderId={currentOrderId} />
            )}

            {view === 'orders' && (
              <OrdersView onViewChange={setView} user={user} onViewTracking={(id) => {
                setCurrentOrderId(id);
                setView('tracking');
              }} />
            )}

            {view === 'admin' && (
              <AdminPanel onViewChange={setView} />
            )}

            {['privacy', 'return-policy', 'how-to-order', 'terms'].includes(view) && (
              <StaticPage view={view} onViewChange={setView} />
            )}
          </main>

          {['shop', 'privacy', 'return-policy', 'how-to-order', 'terms', 'orders'].includes(view) && <Footer onViewChange={setView} />}
        </>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Product, ViewState } from '../types';
import { ArrowLeft, ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function ProductDetailsView({ product, onViewChange, onAddToCart }: { product: Product; onViewChange: (v: ViewState) => void; onAddToCart: (p: Product) => void }) {
  const images = product.images && product.images.length > 0 ? product.images : [product.image];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Auto-slide images
  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [images.length]);

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };
  
  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <div className="bg-canvas min-h-[calc(100vh-60px)] pb-20">
      <div className="bg-white px-4 py-3 flex items-center shadow-sm sticky top-0 z-20">
        <ArrowLeft size={20} className="mr-3 cursor-pointer text-gray-700" onClick={() => onViewChange('shop')} />
        <h2 className="text-sm font-bold text-gray-800 truncate">{product.name}</h2>
      </div>

      <div className="relative w-full aspect-square bg-white border-b border-gray-100 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentImageIndex}
            src={images[currentImageIndex]}
            alt={product.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full object-contain"
          />
        </AnimatePresence>
        
        {images.length > 1 && (
          <>
            <button onClick={prevImage} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 p-1.5 rounded-full shadow-md text-gray-700 hover:bg-white transition-colors">
              <ChevronLeft size={20} />
            </button>
            <button onClick={nextImage} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 p-1.5 rounded-full shadow-md text-gray-700 hover:bg-white transition-colors">
              <ChevronRight size={20} />
            </button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.map((_, i) => (
                <div key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === currentImageIndex ? 'bg-brand' : 'bg-gray-300'}`} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="p-4 bg-white mt-2 border-y border-gray-100">
        <div className="flex justify-between items-start mb-2">
          <h1 className="text-lg font-bold text-gray-900 leading-tight pr-4">{product.name}</h1>
          <div className="text-lg font-bold text-brand whitespace-nowrap">₹{product.price}</div>
        </div>
        <div className="text-xs font-medium text-gray-500 mb-4 bg-gray-50 inline-block px-2 py-1 rounded">
          {product.unit}
        </div>
        
        {product.description && (
          <div className="mt-4 border-t border-gray-50 pt-4">
            <h3 className="text-xs font-bold text-gray-800 mb-2">Description</h3>
            <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap">{product.description}</p>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 flex gap-3 z-20">
        <button 
          onClick={() => {
            onAddToCart(product);
            onViewChange('cart');
          }}
          className="flex-1 bg-brand text-white py-3 rounded-lg text-sm font-bold shadow-md hover:bg-[#4a1d7c] transition-colors flex items-center justify-center gap-2"
        >
          <ShoppingCart size={18} /> Buy Now
        </button>
      </div>
    </div>
  );
}

import { ShoppingCart, Menu, Instagram, Mail, Phone, Plus, Star, LogIn, LogOut } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Product } from '../types';
import { auth, googleProvider, signInWithPopup, signOut, db, collection, addDoc, getDocs, query, orderBy, serverTimestamp } from '../firebase';
import { User } from 'firebase/auth';

export function Header({ cartCount, onViewChange, user }: { cartCount: number, onViewChange: (v: any) => void, user: User | null }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const isAdmin = user?.email === 'saleemshaikh3010@gmail.com' || user?.email === 'azeemshaikh4747@gmail.com';

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setMenuOpen(false);
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-brand text-canvas shadow-md px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => { onViewChange('shop'); setMenuOpen(false); }}>
          <img src="/logo.jpg" alt="Logo" className="w-7 h-7 rounded-full bg-white object-contain" onError={(e) => e.currentTarget.style.display = 'none'} />
          <span className="font-bold text-lg leading-tight tracking-wide">Nit3Cart</span>
        </div>
      </div>
      <div className="flex items-center gap-5">
        <div className="relative cursor-pointer" onClick={() => { onViewChange('cart'); setMenuOpen(false); }}>
          <ShoppingCart size={20} />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-canvas text-brand text-[9px] font-bold h-4 w-4 flex items-center justify-center rounded-full">
              {cartCount}
            </span>
          )}
        </div>
        <div className="relative">
          <Menu size={20} className="cursor-pointer" onClick={() => setMenuOpen(!menuOpen)} />
          {menuOpen && (
            <div className="absolute right-0 mt-4 w-56 bg-white rounded-lg shadow-xl border border-gray-100 py-2 text-gray-800 z-50 animate-in fade-in slide-in-from-top-2">
              {user ? (
                <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-2">
                  <img src={user.photoURL || ''} alt="avatar" className="w-8 h-8 rounded-full" />
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold truncate">{user.displayName}</p>
                    <p className="text-[9px] text-gray-500 truncate">{user.email}</p>
                  </div>
                </div>
              ) : (
                <div className="px-4 py-2">
                  <button onClick={handleLogin} className="w-full flex items-center justify-center gap-2 bg-brand text-canvas py-2 rounded-md text-xs font-bold hover:bg-brand/90 transition-colors">
                    <LogIn size={14} /> Login to Order
                  </button>
                </div>
              )}
              {isAdmin && (
                <div className="px-4 py-2 text-xs font-semibold hover:bg-gray-50 cursor-pointer text-[#5f259f] border-b border-gray-50" onClick={() => { onViewChange('admin'); setMenuOpen(false); }}>🛡️ Admin Panel</div>
              )}
              <div className="px-4 py-2 text-xs font-semibold hover:bg-gray-50 cursor-pointer text-brand" onClick={() => { onViewChange('orders'); setMenuOpen(false); }}>📦 Order History</div>
              <div className="px-4 py-2 text-xs font-medium hover:bg-gray-50 cursor-pointer" onClick={() => { onViewChange('how-to-order'); setMenuOpen(false); }}>How to Order</div>
              <div className="px-4 py-2 text-xs font-medium hover:bg-gray-50 cursor-pointer" onClick={() => { onViewChange('return-policy'); setMenuOpen(false); }}>Return Policy</div>
              <div className="px-4 py-2 text-xs font-medium hover:bg-gray-50 cursor-pointer border-b border-gray-50" onClick={() => { onViewChange('privacy'); setMenuOpen(false); }}>Privacy Policy</div>
              {user && (
                <div className="px-4 py-2 text-xs font-medium hover:bg-gray-50 cursor-pointer text-red-600 flex items-center gap-2" onClick={handleLogout}>
                  <LogOut size={14} /> Logout
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export function ProductCard({ product, onAdd, onProductClick }: { product: Product, onAdd: (p: Product) => void, onProductClick?: (p: Product) => void }) {
  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden flex flex-col border border-gray-100 hover:shadow-md transition-shadow relative">
      <div className="cursor-pointer flex flex-col flex-grow" onClick={() => onProductClick?.(product)}>
        <img src={product.image} alt={product.name} className="w-full h-32 object-cover" />
        <div className="p-3 flex flex-col flex-grow">
          <div className="text-[9px] text-brand font-bold uppercase mb-1">{product.category}</div>
          <h3 className="text-xs font-medium text-gray-800 flex-grow leading-snug mb-2">{product.name}</h3>
          <div className="mt-auto">
            <span className="text-xs font-bold text-brand">₹{product.price}</span>
            <span className="text-[9px] text-gray-500 ml-1">/ {product.unit}</span>
          </div>
        </div>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onAdd(product);
        }}
        className="absolute bottom-3 right-3 bg-brand text-canvas p-1.5 rounded hover:bg-brand/90 transition-colors shadow-sm"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}


export function Footer({ onViewChange }: { onViewChange: (v: any) => void }) {
  return (
    <footer className="bg-white border-t border-gray-200 py-6 px-4 mt-8">
      <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
        <h4 className="text-brand font-semibold text-sm mb-2">Nit3Cart</h4>
        <p className="text-xs text-gray-500 mb-5 max-w-xs leading-relaxed">
          Exclusive delivery in Aurangabad, Maharashtra. Quality groceries and authentic handmade crafts at your doorstep.
        </p>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-gray-600 mb-5">
          <button onClick={() => onViewChange('privacy')} className="hover:text-brand">Privacy Policy</button>
          <button onClick={() => onViewChange('return-policy')} className="hover:text-brand">Return Policy</button>
          <button onClick={() => onViewChange('how-to-order')} className="hover:text-brand">How to Order</button>
          <button onClick={() => onViewChange('terms')} className="hover:text-brand">Terms of Service</button>
        </div>
        <div className="flex items-center gap-4 text-gray-600 mb-5">
          <a href="tel:9130646860" className="hover:text-brand transition-colors p-2 bg-gray-50 rounded-full border border-gray-100"><Phone size={16} /></a>
          <a href="mailto:saleemshaikh3010@gmail.com" className="hover:text-brand transition-colors p-2 bg-gray-50 rounded-full border border-gray-100"><Mail size={16} /></a>
          <a href="https://instagram.com/shaikh_salman_2012" target="_blank" rel="noreferrer" className="hover:text-brand transition-colors p-2 bg-gray-50 rounded-full border border-gray-100"><Instagram size={16} /></a>
        </div>
        <div className="text-[9px] text-gray-400 uppercase tracking-wider">&copy; 2026 Nit3Cart</div>
      </div>
    </footer>
  );
}

export function RatingBox({ user }: { user: User | null }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [globalRating, setGlobalRating] = useState({ average: 0, count: 0 });
  const [reviews, setReviews] = useState<{name: string, text: string, stars: number}[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const q = query(collection(db, "ratings"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const data: any[] = [];
        let sum = 0;
        snapshot.forEach(doc => {
          const d = doc.data();
          data.push(d);
          sum += d.stars;
        });
        setReviews(data);
        if (data.length > 0) {
          setGlobalRating({ average: sum / data.length, count: data.length });
        }
      } catch (err) {
        console.error("Failed to fetch ratings", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  const handleSubmit = async () => {
     const newReview = {
       name: name || user?.displayName || "Anonymous",
       text: description,
       stars: rating,
       createdAt: serverTimestamp()
     };
     
     try {
       await addDoc(collection(db, "ratings"), newReview);
       setGlobalRating(prev => ({
          average: (prev.average * prev.count + rating) / (prev.count + 1),
          count: prev.count + 1
       }));
       setReviews([{ name: newReview.name, text: newReview.text, stars: newReview.stars }, ...reviews]);
       setSubmitted(true);
       setRating(0);
       setName('');
       setDescription('');
     } catch (err) {
       console.error("Failed to submit rating", err);
       alert("Failed to submit rating. Please try again.");
     }
  };

  return (
    <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 mx-4 mb-4">
      <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
        <h3 className="text-sm font-semibold text-gray-800">Customer Reviews</h3>
        <div className="flex items-center gap-1 text-xs text-gray-500">
           <Star size={12} className="fill-brand text-brand" />
           <span className="font-bold text-gray-700">{globalRating.average.toFixed(1)}</span>
           <span>({globalRating.count})</span>
        </div>
      </div>
      
      {!submitted ? (
        <div className="mb-6 bg-gray-50 p-4 rounded-lg border border-gray-100">
          <h4 className="text-xs font-semibold text-gray-700 mb-2">Rate your experience</h4>
          <div className="flex gap-2 mb-4">
            {[1, 2, 3, 4, 5].map(star => (
              <Star
                key={star}
                size={24}
                className={`cursor-pointer transition-colors ${star <= (hover || rating) ? 'fill-brand text-brand' : 'text-gray-300'}`}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setRating(star)}
              />
            ))}
          </div>
          <div className="space-y-2 mb-3">
            <input 
              type="text" 
              placeholder="Your Name" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-xs p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-brand"
            />
            <textarea 
              placeholder="Describe your experience (Optional)" 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-brand h-16"
            />
          </div>
          <button
            disabled={!rating || !name.trim()}
            onClick={handleSubmit}
            className="w-full bg-brand text-canvas py-2 rounded-md text-xs font-semibold disabled:opacity-50 transition-opacity"
          >
            Submit Rating
          </button>
        </div>
      ) : (
        <div className="mb-6 bg-green-50 p-4 rounded-lg border border-green-100 text-center">
          <h3 className="text-sm font-semibold text-green-700 mb-1">Thank You!</h3>
          <p className="text-xs text-green-600 mb-3">Your rating is now live for everyone to see.</p>
          <button onClick={() => setSubmitted(false)} className="text-[10px] text-green-700 underline font-medium">Rate again</button>
        </div>
      )}

      <div className="space-y-3">
        <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Recent Reviews</h4>
        {reviews.map((rev, idx) => (
          <div key={idx} className="border-b border-gray-50 pb-3 last:border-0 last:pb-0">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-gray-800">{rev.name}</span>
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={10} className={i < rev.stars ? "fill-brand text-brand" : "text-gray-200"} />
                ))}
              </div>
            </div>
            {rev.text && <p className="text-xs text-gray-500">{rev.text}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

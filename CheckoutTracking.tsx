import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { CartItem, ViewState } from '../types';
import { MapPin, CreditCard, CheckCircle2, Package, Truck, Home, ShieldCheck, ArrowLeft, Plus, Minus, Tag, Smartphone, Banknote, LogIn, MessageCircle, Phone } from 'lucide-react';
import { db, collection, addDoc, getDocs, doc, onSnapshot, serverTimestamp, auth, googleProvider, signInWithPopup } from '../firebase';
import { User } from 'firebase/auth';

export function TrackingView({ onViewChange, orderId }: { onViewChange: (v: ViewState) => void, orderId?: string }) {
  const [stage, setStage] = useState(0);
  const [serialId, setSerialId] = useState<string>('');

  useEffect(() => {
    if (!orderId) return;
    const unsub = onSnapshot(doc(db, 'orders', orderId), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.serialId) setSerialId(data.serialId);
        if (data.status) {
          const s = data.status;
          if (s === 'Processing') setStage(0);
          else if (s === 'Accepted') setStage(1);
          else if (s === 'Dispatched') setStage(2);
          else if (s === 'Delivered') setStage(3);
          else if (s === 'Cancelled') setStage(-1);
        }
      }
    });
    return () => unsub();
  }, [orderId]);

  const stages = [
    { icon: CheckCircle2, label: 'Order Confirmed', time: 'Just now' },
    { icon: Package, label: 'Processing & Packed', time: stage >= 1 ? 'Updated' : 'Pending' },
    { icon: Truck, label: 'Out for Delivery', time: stage >= 2 ? 'Updated' : 'Pending' },
    { icon: Home, label: 'Delivered', time: stage >= 3 ? 'Done' : 'Pending' }
  ];

  const handleWhatsApp = () => {
    const text = encodeURIComponent(`Hi, I just placed order ${serialId || (orderId ? '#' + orderId.slice(0, 8).toUpperCase() : 'new')}. Could you please confirm?`);
    window.open(`https://wa.me/919130646860?text=${text}`, '_blank');
  };

  return (
    <div className="p-6 max-w-sm mx-auto flex flex-col items-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-14 h-14 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-5">
        <CheckCircle2 size={28} />
      </motion.div>
      <h2 className="text-base font-bold text-gray-800 mb-1">Order Placed!</h2>
      <p className="text-[10px] text-gray-500 mb-6 text-center bg-gray-100 px-3 py-1 rounded-full">Order {serialId ? serialId : (orderId ? '#' + orderId.slice(0,8).toUpperCase() : `AUG-${Math.floor(Math.random() * 10000)}`)}</p>

      {(new Date().getHours() < 18 || new Date().getHours() >= 22) && (
        <div className="mb-6 bg-orange-50 border border-orange-200 p-3.5 rounded-lg w-full">
          <div className="flex items-start gap-2.5">
            <div className="bg-orange-100 p-1.5 rounded-full shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-600"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <div>
              <h4 className="text-xs font-bold text-orange-800 mb-0.5">Delivery Time Notice</h4>
              <p className="text-[10.5px] text-orange-700 leading-snug">
                Abhi delivery nahi hogi. Delivery sirf sham <strong>6:00 PM se 10:00 PM</strong> ke darmiyan hogi.
              </p>
            </div>
          </div>
        </div>
      )}

      <button onClick={handleWhatsApp} className="mb-8 w-full bg-[#25D366] text-white py-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 shadow-md hover:bg-[#128C7E] transition-colors">
        <MessageCircle size={16} /> Confirm on WhatsApp
      </button>

      <div className="w-full relative pl-6">
        <div className="absolute left-2.5 top-2 bottom-6 w-0.5 bg-gray-200">
           <motion.div 
             className="w-full bg-brand origin-top" 
             initial={{ scaleY: 0 }} 
             animate={{ scaleY: stage / 3 }} 
             transition={{ duration: 0.5 }} 
             style={{ height: '100%' }} 
           />
        </div>
        {stages.map((s, i) => {
          const Icon = s.icon;
          const active = i <= stage;
          return (
            <div key={i} className="relative flex items-center mb-6 last:mb-0">
              <div className={`absolute -left-6 flex items-center justify-center w-5 h-5 rounded-full border-2 border-canvas z-10 transition-colors duration-300 ${active ? 'bg-brand text-canvas' : 'bg-gray-200 text-gray-400'}`}>
                <Icon size={10} />
              </div>
              <div className="ml-4 bg-white p-3 rounded-lg shadow-sm w-full border border-gray-100 transition-all duration-300" style={{ opacity: active ? 1 : 0.6 }}>
                <h3 className={`text-xs font-semibold ${active ? 'text-gray-800' : 'text-gray-500'}`}>{s.label}</h3>
                <p className="text-[9px] text-gray-400 mt-0.5">{s.time}</p>
                {i === 2 && active && (
                  <p className="text-[10px] text-brand font-medium mt-1">Rider number: <a href="tel:07218246066">072182 46066</a></p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-10 flex gap-3 w-full">
        <button onClick={() => onViewChange('shop')} className="bg-white border border-gray-200 text-gray-700 py-2.5 px-4 rounded-lg text-xs font-medium shadow-sm flex-grow hover:bg-gray-50 transition-colors text-center justify-center">
          Continue Shopping
        </button>
        <a href="tel:07218246066" className="bg-brand text-canvas py-2.5 px-4 rounded-lg text-xs font-medium shadow-sm flex items-center justify-center gap-1.5 hover:bg-brand/90 transition-colors whitespace-nowrap">
          <Phone size={14} /> Rider: 072182 46066
        </a>
      </div>
    </div>
  );
}

const COUPONS = [
  { code: "FAM928X", label: "नजदीकी लोगों के लिए", discount: 18 },
  { code: "NEAR514Z", label: "करीबियों के लिए", discount: 15 },
  { code: "REL780Q", label: "रिश्तेदारों के लिए", discount: 12 },
  { code: "FRD356V", label: "दोस्तों के लिए", discount: 10 },
  { code: "ACQ204P", label: "जान-पहचान वालों के लिए", discount: 7 },
  { code: "GEN461W", label: "अन्य लोगों के लिए", discount: 5 }
];

export function CartView({
  cart, updateQuantity, onViewChange
}: {
  cart: CartItem[], updateQuantity: (id: string, d: number) => void, onViewChange: (v: ViewState) => void
}) {
  if (cart.length === 0) {
    return (
      <div className="p-8 text-center flex flex-col items-center min-h-[60vh] justify-center">
        <Package size={40} className="text-gray-300 mb-3" />
        <h2 className="text-sm font-medium text-gray-700 mb-4">Your cart is empty</h2>
        <button onClick={() => onViewChange('shop')} className="text-brand text-xs font-medium border border-brand px-5 py-2 rounded-lg">Browse Products</button>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-lg mx-auto">
      <div className="flex items-center mb-5">
        <ArrowLeft size={18} className="mr-3 cursor-pointer text-gray-600" onClick={() => onViewChange('shop')} />
        <h2 className="text-sm font-semibold">Shopping Cart</h2>
      </div>
      <div className="space-y-3 mb-6">
        {cart.map(item => (
          <div key={item.id} className="flex gap-3 bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <img src={item.image} className="w-16 h-16 object-cover rounded" alt={item.name} />
            <div className="flex-grow flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-medium text-gray-800 line-clamp-1">{item.name}</h4>
                <p className="text-[10px] text-brand font-medium mt-0.5">₹{item.price} / {item.unit}</p>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded px-2 py-1">
                  <button onClick={() => updateQuantity(item.id, -1)} className="text-gray-600"><Minus size={12} /></button>
                  <span className="text-xs font-semibold w-4 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="text-gray-600"><Plus size={12} /></button>
                </div>
                <span className="text-xs font-bold text-gray-800">₹{item.price * item.quantity}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {(() => {
        const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        const delivery = subtotal > 250 ? 0 : 30;
        const finalTotal = subtotal + delivery;
        const minOrderMet = subtotal >= 70;

        return (
          <>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-brand/20 mb-6">
              <div className="flex justify-between text-[11px] text-gray-600 mb-2"><span>Subtotal</span><span>₹{subtotal}</span></div>
              <div className="flex justify-between text-[11px] text-brand mb-3">
                <span>Delivery (Aurangabad Only)</span>
                <span className="font-semibold">{delivery === 0 ? 'Free' : `₹${delivery}`}</span>
              </div>
              {delivery > 0 && <div className="text-[9px] text-gray-500 text-right mb-2 -mt-2">Add ₹{250 - subtotal + 1} more for FREE delivery</div>}
              <div className="flex justify-between text-sm font-bold border-t border-dashed pt-3"><span>Total</span><span>₹{finalTotal}</span></div>
            </div>
            
            {!minOrderMet && (
              <div className="mb-4 text-[10px] text-red-600 bg-red-50 p-2.5 rounded border border-red-100 text-center font-medium">
                Minimum order amount is ₹70. Please add ₹{70 - subtotal} more to proceed.
              </div>
            )}
            
            <button 
              disabled={!minOrderMet}
              onClick={() => onViewChange('checkout')} 
              className="w-full bg-brand text-canvas py-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 shadow-md hover:bg-brand/90 transition-colors disabled:opacity-50"
            >
              Proceed to Checkout <ArrowLeft size={14} className="rotate-180" />
            </button>
          </>
        );
      })()}
    </div>
  );
}

export function CheckoutView({ cart, onPlaceOrder, onViewChange, user }: { cart: CartItem[], onPlaceOrder: (orderId: string) => void, onViewChange: (v: ViewState) => void, user: User | null }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<typeof COUPONS[0] | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'COD'>('UPI');
  
  // form state
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const delivery = subtotal > 250 ? 0 : 30;
  const discountAmt = appliedCoupon ? (subtotal * appliedCoupon.discount / 100) : 0;
  const total = Math.round(subtotal - discountAmt + delivery);

  const handleApplyCoupon = () => {
    const found = COUPONS.find(c => c.code === couponInput.trim().toUpperCase());
    if (found) {
      setAppliedCoupon(found);
      setCouponError('');
    } else {
      setAppliedCoupon(null);
      setCouponError('Invalid coupon code');
    }
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      try {
        await signInWithPopup(auth, googleProvider);
      } catch (err) {
        console.error('Login required to place order', err);
        return;
      }
    }
    
    setIsProcessing(true);

    try {
      // Generate a serial ID based on existing orders count
      const snapshot = await getDocs(collection(db, 'orders'));
      const count = snapshot.size;
      const serialId = 'ORD-' + String(count + 1).padStart(4, '0');

      // Save order to firestore
      const newOrder = {
        serialId,
        userId: auth.currentUser?.uid,
        userEmail: auth.currentUser?.email,
        fullName,
        phone,
        address,
        cart,
        subtotal,
        delivery,
        discount: discountAmt,
        total,
        paymentMethod,
        status: 'Processing',
        createdAt: serverTimestamp()
      };
      
      const docRef = await addDoc(collection(db, 'orders'), newOrder);

      if (paymentMethod === 'UPI') {
        window.location.href = `upi://pay?pa=9130646860@ybl&pn=Nit3Cart&cu=INR&am=${total}`;
        // simulating UPI flow delay
        setTimeout(() => {
          setIsProcessing(false);
          onPlaceOrder(docRef.id);
        }, 3500);
      } else {
        setTimeout(() => {
          setIsProcessing(false);
          onPlaceOrder(docRef.id);
        }, 1500);
      }
    } catch (err) {
      console.error('Failed to save order', err);
      alert('Failed to place order. Please try again.');
      setIsProcessing(false);
    }
  };

  if (!user) {
    return (
      <div className="p-8 max-w-lg mx-auto flex flex-col items-center justify-center min-h-[60vh]">
        <CheckCircle2 size={40} className="text-gray-300 mb-4" />
        <h2 className="text-sm font-bold text-gray-800 mb-2">Login to Checkout</h2>
        <p className="text-xs text-gray-500 mb-6 text-center max-w-xs">Please login to save your order details and track delivery securely.</p>
        <button onClick={() => signInWithPopup(auth, googleProvider)} className="bg-brand text-canvas px-6 py-2.5 rounded-lg text-xs font-bold shadow-md hover:bg-brand/90 transition-colors flex items-center gap-2">
          <LogIn size={16} /> Continue with Google
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-lg mx-auto pb-8">
      <div className="flex items-center mb-6">
        <ArrowLeft size={18} className="mr-3 cursor-pointer text-gray-600" onClick={() => onViewChange('cart')} />
        <h2 className="text-sm font-semibold">Secure Checkout</h2>
      </div>

      <form onSubmit={handlePay} className="space-y-6">
        <section>
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5"><MapPin size={12}/> Delivery Address</h3>
          <div className="bg-brand/5 border border-brand/20 p-2.5 rounded text-[10px] text-brand mb-3 flex gap-2 items-start">
            <MapPin size={12} className="shrink-0 mt-0.5" />
            <p className="leading-snug">Delivery is strictly restricted to <strong>Aurangabad, Maharashtra</strong>.</p>
          </div>
          <div className="space-y-3">
            <input required type="text" placeholder="Full Name" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full text-xs p-3 rounded-lg border border-gray-200 focus:outline-none focus:border-brand bg-white shadow-sm" />
            <input required type="tel" pattern="[0-9]{10}" placeholder="Mobile Number (e.g. 9130646860)" value={phone} onChange={e => setPhone(e.target.value)} className="w-full text-xs p-3 rounded-lg border border-gray-200 focus:outline-none focus:border-brand bg-white shadow-sm" />
            <textarea required placeholder="Detailed Address (Area, Street, Landmark)" value={address} onChange={e => setAddress(e.target.value)} className="w-full text-xs p-3 rounded-lg border border-gray-200 focus:outline-none focus:border-brand bg-white h-20 shadow-sm"></textarea>
            <div className="flex gap-3">
              <input type="text" value="Aurangabad" disabled className="w-1/2 text-xs p-3 rounded-lg border border-gray-200 bg-gray-50 text-gray-500 font-medium" />
              <input type="text" value="Maharashtra" disabled className="w-1/2 text-xs p-3 rounded-lg border border-gray-200 bg-gray-50 text-gray-500 font-medium" />
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5"><Tag size={12}/> Apply Coupon</h3>
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Enter coupon code" 
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              className="w-full text-xs p-3 rounded-lg border border-gray-200 focus:outline-none focus:border-brand bg-white shadow-sm uppercase" 
            />
            <button 
              type="button"
              onClick={handleApplyCoupon}
              className="bg-brand text-canvas px-4 rounded-lg text-xs font-semibold shadow-sm hover:bg-brand/90 transition-colors whitespace-nowrap"
            >
              Apply
            </button>
          </div>
          {couponError && <p className="text-[10px] text-red-500 mt-1.5 ml-1">{couponError}</p>}
          {appliedCoupon && (
            <div className="flex items-center justify-between bg-green-50 border border-green-200 p-2.5 rounded-lg mt-2">
              <div className="flex items-center gap-2 text-green-700">
                <CheckCircle2 size={14} />
                <span className="text-xs font-semibold">{appliedCoupon.code} applied!</span>
              </div>
              <button type="button" onClick={() => { setAppliedCoupon(null); setCouponInput(''); }} className="text-[10px] text-red-500 font-medium uppercase hover:underline">Remove</button>
            </div>
          )}
        </section>

        <section>
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5"><CreditCard size={12}/> Payment Method</h3>
          
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div 
              onClick={() => setPaymentMethod('UPI')}
              className={`p-3 border rounded-lg cursor-pointer flex flex-col items-center justify-center gap-2 transition-colors ${paymentMethod === 'UPI' ? 'border-brand bg-brand/5 text-brand' : 'border-gray-200 text-gray-500 bg-white hover:bg-gray-50'}`}
            >
               <Smartphone size={20} />
               <span className="text-xs font-bold text-center">UPI / PhonePe</span>
            </div>
            <div 
              onClick={() => setPaymentMethod('COD')}
              className={`p-3 border rounded-lg cursor-pointer flex flex-col items-center justify-center gap-2 transition-colors ${paymentMethod === 'COD' ? 'border-brand bg-brand/5 text-brand' : 'border-gray-200 text-gray-500 bg-white hover:bg-gray-50'}`}
            >
               <Banknote size={20} />
               <span className="text-xs font-bold text-center">Cash on Delivery</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 space-y-4">
            <div className="space-y-1.5 pb-3 border-b border-gray-100">
              <div className="flex justify-between text-xs text-gray-600"><span>Subtotal</span><span>₹{subtotal}</span></div>
              <div className="flex justify-between text-xs text-gray-600"><span>Delivery</span><span>{delivery === 0 ? 'Free' : `₹${delivery}`}</span></div>
              {appliedCoupon && (
                <div className="flex justify-between text-xs text-green-600 font-medium">
                  <span>Discount ({appliedCoupon.code})</span>
                  <span>-₹{Math.round(discountAmt)}</span>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between text-sm font-medium">
              <span className="flex items-center gap-1.5 text-green-700 text-xs"><ShieldCheck size={14}/> {paymentMethod === 'UPI' ? 'Secured via UPI' : 'Pay on Delivery'}</span>
              <span className="font-bold">Total: ₹{total}</span>
            </div>
          </div>
        </section>

        <button disabled={isProcessing} type="submit" className={`w-full text-white py-3.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-colors disabled:opacity-70 mt-4 ${paymentMethod === 'UPI' ? 'bg-[#5f259f] hover:bg-[#4a1c7c]' : 'bg-brand hover:bg-brand/90'}`}>
          {isProcessing ? (
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
          ) : (
            paymentMethod === 'UPI' ? `Pay ₹${total} via PhonePe` : `Place Order (COD) - ₹${total}`
          )}
        </button>
      </form>
    </div>
  );
}

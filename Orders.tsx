import { ArrowLeft, Package, CheckCircle2, LogIn } from 'lucide-react';
import { ViewState } from '../types';
import { useState, useEffect } from 'react';
import { db, collection, query, getDocs, orderBy, auth, googleProvider, signInWithPopup, where } from '../firebase';
import { User } from 'firebase/auth';

export function OrdersView({ onViewChange, user, onViewTracking }: { onViewChange: (v: ViewState) => void, user: User | null, onViewTracking?: (orderId: string) => void }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const q = query(collection(db, "orders"), where("userId", "==", user.uid));
        const snapshot = await getDocs(q);
        const data: any[] = [];
        snapshot.forEach(doc => {
          data.push({ id: doc.id, ...doc.data() });
        });
        data.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
        setOrders(data);
      } catch (err) {
        console.error("Failed to fetch orders", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user]);

  if (!user) {
    return (
      <div className="p-8 max-w-lg mx-auto flex flex-col items-center justify-center min-h-[60vh]">
        <Package size={40} className="text-gray-300 mb-4" />
        <h2 className="text-sm font-bold text-gray-800 mb-2">Login to view orders</h2>
        <p className="text-xs text-gray-500 mb-6 text-center max-w-xs">See your order history and track deliveries.</p>
        <button onClick={() => signInWithPopup(auth, googleProvider)} className="bg-brand text-canvas px-6 py-2.5 rounded-lg text-xs font-bold shadow-md hover:bg-brand/90 transition-colors flex items-center gap-2">
          <LogIn size={16} /> Continue with Google
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-lg mx-auto min-h-[60vh]">
      <div className="flex items-center mb-6">
        <ArrowLeft size={18} className="mr-3 cursor-pointer text-gray-600" onClick={() => onViewChange('shop')} />
        <h2 className="text-sm font-semibold">Order History</h2>
      </div>
      
      {loading ? (
        <div className="text-center py-10 text-xs text-gray-500">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-10 text-xs text-gray-500">No orders found.</div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const dateObj = order.createdAt?.toDate();
            const dateStr = dateObj ? dateObj.toLocaleDateString() : 'Recent';
            const timeStr = dateObj ? dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
            return (
              <div key={order.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-3 border-b border-gray-50 pb-3">
                  <div>
                    <div className="text-xs font-bold text-gray-800">Order {order.serialId ? order.serialId : '#' + order.id.slice(0, 8).toUpperCase()}</div>
                    <div className="text-[10px] text-gray-500 mt-0.5">{dateStr} • {timeStr}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-brand">₹{order.total}</div>
                  </div>
                </div>
                
                <div className="mb-4 space-y-1.5">
                  {order.cart?.map((item: any, i: number) => (
                    <div key={i} className="text-[11px] text-gray-600 flex justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium">{item.quantity}x</span>
                        <span className="line-clamp-1">{item.name}</span>
                      </div>
                      <span className="shrink-0">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <div className={`flex items-center gap-1.5 text-[10px] font-medium w-fit px-2.5 py-1.5 rounded-full border ${order.status === 'Cancelled' ? 'text-red-600 bg-red-50 border-red-100' : 'text-green-600 bg-green-50 border-green-100'}`}>
                    <CheckCircle2 size={12} />
                    <span>{order.status || 'Processing'}</span>
                  </div>
                  
                  {onViewTracking && order.status !== 'Cancelled' && (
                    <button 
                      onClick={() => onViewTracking(order.id)}
                      className="text-[10px] font-bold text-brand bg-brand/5 border border-brand/20 px-3 py-1.5 rounded hover:bg-brand/10 transition-colors"
                    >
                      Track Order
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { db, collection, query, orderBy, onSnapshot, addDoc, updateDoc, doc, deleteDoc, setDoc } from '../firebase';
import { ViewState } from '../types';
import { ArrowLeft, Plus, Trash2, Edit2, Package, Image as ImageIcon, Upload } from 'lucide-react';
import { products as defaultProducts, banners as defaultBanners } from '../data';
import { compressImage } from '../lib/imageUtils';

export function AdminPanel({ onViewChange }: { onViewChange: (v: ViewState) => void }) {
  const [tab, setTab] = useState<'orders' | 'products' | 'banners'>('orders');
  
  // Orders
  const [orders, setOrders] = useState<any[]>([]);
  const [orderSearch, setOrderSearch] = useState('');
  
  // Products
  const [products, setProducts] = useState<any[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [newProduct, setNewProduct] = useState({ name: '', price: '', category: 'grocery', unit: '', description: '' });
  const [newProductImages, setNewProductImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  
  // Banners
  const [banners, setBanners] = useState<any[]>([]);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const productInputRef = useRef<HTMLInputElement>(null);

  // Fetch data
  useEffect(() => {
    const unsubOrders = onSnapshot(query(collection(db, 'orders'), orderBy('createdAt', 'desc')), (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => console.error("Failed to fetch orders:", error));

    const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      if (snapshot.empty) {
        // Seed default products
        defaultProducts.forEach(async (p) => {
          await setDoc(doc(db, 'products', p.id), p);
        });
      } else {
        setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    }, (error) => console.error("Failed to fetch products:", error));

    const unsubBanners = onSnapshot(collection(db, 'banners'), (snapshot) => {
      if (snapshot.empty) {
        // Seed default banners
        defaultBanners.forEach(async (url, idx) => {
          await addDoc(collection(db, 'banners'), { url, createdAt: new Date().getTime() + idx });
        });
      } else {
        setBanners(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)).sort((a: any, b: any) => a.createdAt - b.createdAt));
      }
    }, (error) => console.error("Failed to fetch banners:", error));

    return () => {
      unsubOrders();
      unsubProducts();
      unsubBanners();
    };
  }, []);

  const updateOrderStatus = async (orderId: string, status: string) => {
    await updateDoc(doc(db, 'orders', orderId), { status });
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || newProductImages.length === 0) return;
    setIsUploading(true);
    await addDoc(collection(db, 'products'), {
      ...newProduct,
      price: Number(newProduct.price),
      image: newProductImages[0],
      images: newProductImages
    });
    setNewProduct({ name: '', price: '', category: 'grocery', unit: '', description: '' });
    setNewProductImages([]);
    setIsUploading(false);
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setIsUploading(true);
    const files = Array.from(e.target.files);
    const base64Images = await Promise.all(files.map(f => compressImage(f, 800)));
    setNewProductImages(prev => [...prev, ...base64Images]);
    if (productInputRef.current) productInputRef.current.value = '';
    setIsUploading(false);
  };
  
  const removeNewProductImage = (index: number) => {
    setNewProductImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm('Delete this product?')) {
      await deleteDoc(doc(db, 'products', id));
    }
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setIsUploading(true);
    const base64 = await compressImage(e.target.files[0], 1200);
    await addDoc(collection(db, 'banners'), { url: base64, createdAt: new Date().getTime() });
    if (bannerInputRef.current) bannerInputRef.current.value = '';
    setIsUploading(false);
  };

  const handleDeleteBanner = async (id: string) => {
    if (confirm('Delete this banner?')) {
      await deleteDoc(doc(db, 'banners', id));
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto min-h-[60vh]">
      <div className="flex items-center mb-6">
        <ArrowLeft size={18} className="mr-3 cursor-pointer text-gray-600" onClick={() => onViewChange('shop')} />
        <h2 className="text-xl font-bold">Admin Panel</h2>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button onClick={() => setTab('orders')} className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap ${tab === 'orders' ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600'}`}>Orders</button>
        <button onClick={() => setTab('products')} className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap ${tab === 'products' ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600'}`}>Products</button>
        <button onClick={() => setTab('banners')} className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap ${tab === 'banners' ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600'}`}>Banners</button>
      </div>

      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
            <input
              type="text"
              placeholder="Search by Order ID..."
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              className="w-full text-xs p-2 border border-gray-200 rounded outline-none focus:border-brand"
            />
          </div>
          {orders.filter(o => (o.serialId || o.id).toLowerCase().includes(orderSearch.toLowerCase())).map(order => (
            <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-3 border-b border-gray-50 pb-3">
                <div>
                  <div className="text-xs font-bold text-gray-800">Order {order.serialId ? order.serialId : '#' + order.id.slice(0, 8).toUpperCase()}</div>
                  <div className="text-[10px] text-gray-500">{order.createdAt?.toDate?.().toLocaleString() || 'Recent'}</div>
                  <div className="text-xs mt-1 font-medium text-gray-700">{order.fullName} • {order.phone}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{order.address}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-brand">₹{order.total}</div>
                  <div className="text-[10px] font-medium text-gray-500">{order.paymentMethod}</div>
                </div>
              </div>
              <div className="mb-3 space-y-1">
                {order.cart?.map((item: any, i: number) => (
                  <div key={i} className="text-[11px] text-gray-600 flex justify-between">
                    <span>{item.quantity}x {item.name}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <select 
                  value={order.status || 'Processing'} 
                  onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                  className="text-xs p-2 border border-gray-200 rounded flex-grow outline-none font-medium"
                >
                  <option value="Processing">Processing</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'products' && (
        <div>
          <form onSubmit={handleAddProduct} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 space-y-3">
            <h3 className="text-sm font-bold mb-2">Add New Product</h3>
            <div className="grid grid-cols-2 gap-3">
              <input required type="text" placeholder="Name" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="text-xs p-2 border rounded" />
              <input required type="number" placeholder="Price (₹)" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} className="text-xs p-2 border rounded" />
              <div className="relative">
                <input required type="text" placeholder="Category" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} className="text-xs p-2 border rounded w-full" list="category-list" />
                <datalist id="category-list">
                  {Array.from(new Set(products.map(p => p.category))).map(c => (
                    <option key={String(c)} value={String(c)} />
                  ))}
                </datalist>
              </div>
              <input required type="text" placeholder="Unit (e.g. 1 kg)" value={newProduct.unit} onChange={e => setNewProduct({...newProduct, unit: e.target.value})} className="text-xs p-2 border rounded" />
              <textarea placeholder="Description" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} className="text-xs p-2 border rounded col-span-2 h-20 resize-none" />
              
              <div className="col-span-2 space-y-2">
                <div className="flex items-center gap-2">
                  <input type="file" multiple accept="image/*" className="hidden" ref={productInputRef} onChange={handleProductImageUpload} />
                  <button type="button" onClick={() => productInputRef.current?.click()} className="flex items-center gap-1 bg-gray-100 text-gray-700 px-3 py-1.5 rounded text-xs font-medium hover:bg-gray-200 transition-colors">
                    <Upload size={14} /> {isUploading ? 'Uploading...' : 'Upload Images'}
                  </button>
                  <span className="text-[10px] text-gray-400">({newProductImages.length} selected)</span>
                </div>
                {newProductImages.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto py-2">
                    {newProductImages.map((img, i) => (
                      <div key={i} className="relative flex-shrink-0">
                        <img src={img} alt={`Preview ${i}`} className="h-16 w-16 object-cover rounded border border-gray-200" />
                        <button type="button" onClick={() => removeNewProductImage(i)} className="absolute -top-1 -right-1 bg-red-500 text-white p-0.5 rounded-full"><Trash2 size={10} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <button type="submit" disabled={isUploading || newProductImages.length === 0} className="w-full bg-brand text-white text-xs font-bold py-2 rounded disabled:opacity-50">Add Product</button>
          </form>

          <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 mb-4">
            <input
              type="text"
              placeholder="Search products..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              className="w-full text-xs p-2 border border-gray-200 rounded outline-none focus:border-brand"
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase())).map(p => (
              <div key={p.id} className="bg-white p-3 rounded-xl border border-gray-100 flex flex-col">
                <img src={p.image} alt={p.name} className="w-full h-24 object-cover rounded-lg mb-2" />
                <div className="text-xs font-bold truncate mb-1">{p.name}</div>
                <div className="text-[10px] text-gray-500 mb-2">₹{p.price} • {p.unit}</div>
                <button onClick={() => handleDeleteProduct(p.id)} className="mt-auto text-[10px] text-red-500 font-bold border border-red-100 py-1 rounded hover:bg-red-50">Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'banners' && (
        <div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col sm:flex-row gap-3 items-center justify-between">
            <h3 className="text-sm font-bold text-gray-800">Banners</h3>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <input type="file" accept="image/*" className="hidden" ref={bannerInputRef} onChange={handleBannerUpload} />
              <button disabled={isUploading} type="button" onClick={() => bannerInputRef.current?.click()} className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 bg-brand text-white px-4 py-2 text-xs font-bold rounded shadow-sm disabled:opacity-50 transition-colors">
                <Upload size={14} /> {isUploading ? 'Uploading...' : 'Upload New Banner'}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {banners.map((b) => (
              <div key={b.id} className="relative rounded-xl overflow-hidden shadow-sm border border-gray-100 group">
                <img src={b.url} alt="Banner" className="w-full h-32 object-cover" />
                <button onClick={() => handleDeleteBanner(b.id)} className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full shadow-md">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


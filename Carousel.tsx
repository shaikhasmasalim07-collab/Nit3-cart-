import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db, collection, onSnapshot, query, orderBy } from '../firebase';

export function Carousel() {
  const [index, setIndex] = useState(0);
  const [banners, setBanners] = useState<string[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(query(collection(db, 'banners'), orderBy('createdAt', 'asc')), (snapshot) => {
      setBanners(snapshot.docs.map(doc => doc.data().url));
    }, (error) => {
      console.error("Failed to fetch banners:", error);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (banners.length === 0) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) {
    return <div className="w-full h-48 sm:h-64 md:h-80 bg-gray-100 flex items-center justify-center text-xs text-gray-400">Loading Banners...</div>;
  }

  return (
    <div className="relative w-full h-48 sm:h-64 md:h-80 overflow-hidden bg-gray-200">
      <AnimatePresence mode="wait">
        <motion.img
          key={index}
          src={banners[index]}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 w-full h-full object-cover"
          alt={`Banner ${index + 1}`}
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
        {banners.map((_, i) => (
          <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === index ? 'w-4 bg-brand' : 'w-1.5 bg-white/70'}`} />
        ))}
      </div>
    </div>
  );
}

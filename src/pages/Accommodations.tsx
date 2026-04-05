import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Search, MapPin, Bed as BedIcon, Bath, Star, X, Filter, Trash2 } from 'lucide-react';
import { Accommodation } from '../types';
import AuthModal from '../components/AuthModal';
import PresenceCounter from '../components/PresenceCounter';
import { cn } from '../lib/utils';

const Accommodations: React.FC = () => {
  const { user, isAdminMode } = useAuth();
  const [stays, setStays] = useState<Accommodation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'price-low' | 'price-high'>('newest');

  // Form State
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [beds, setBeds] = useState('1');
  const [baths, setBaths] = useState('1');
  const [category, setCategory] = useState('Apartment');

  const categories = ['All', 'Apartment', 'House', 'Studio', 'Room'];

  useEffect(() => {
    const q = query(collection(db, 'accommodations'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setStays(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Accommodation)));
      setLoading(false);
    }, (err) => {
      console.error('Accommodations listener error:', err);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      await addDoc(collection(db, 'accommodations'), {
        title,
        price: Number(price),
        location,
        imageUrl,
        description,
        beds: Number(beds),
        baths: Number(baths),
        category,
        authorId: user.uid,
        authorName: user.displayName,
        authorPhoto: user.photoURL,
        createdAt: serverTimestamp(),
      });
      setIsPostModalOpen(false);
      resetForm();
    } catch (err) {
      console.error('Error posting accommodation:', err);
    }
  };

  const handleDelete = async (id: string) => {
    // Using a simpler check or just proceeding for now to ensure it works in iframe
    // In a real app, a custom modal would be better
    try {
      await deleteDoc(doc(db, 'accommodations', id));
    } catch (err) {
      console.error('Error deleting listing:', err);
    }
  };

  const resetForm = () => {
    setTitle('');
    setPrice('');
    setLocation('');
    setImageUrl('');
    setDescription('');
    setBeds('1');
    setBaths('1');
    setCategory('Apartment');
  };

  const filteredStays = stays
    .filter(stay => {
      const matchesSearch = stay.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          stay.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || stay.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      return 0; // Default to newest (already sorted by query)
    });

  return (
    <div className="pb-24 bg-background min-h-screen">
      <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md flex justify-between items-center px-6 h-16 border-b border-outline-variant/10">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-black text-primary tracking-tighter font-headline">Stays</span>
        </div>
        <div className="flex items-center gap-4">
          <PresenceCounter />
        </div>
      </header>

      <main className="pt-20 px-6">
        <div className="mb-8 space-y-6">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap shadow-sm border",
                  selectedCategory === cat 
                    ? "bg-primary text-white border-primary" 
                    : "bg-white text-primary/60 border-outline-variant/10 hover:border-primary/20"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex gap-3">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40 group-focus-within:text-primary transition-colors" />
              <input
                type="text"
                placeholder="Search stays..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-outline-variant/10 focus:border-primary/20 focus:ring-0 text-sm font-medium transition-all shadow-sm"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="pl-12 pr-8 py-4 rounded-2xl bg-white border border-outline-variant/10 focus:border-primary/20 focus:ring-0 text-sm font-bold text-primary appearance-none shadow-sm"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low</option>
                <option value="price-high">Price: High</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-10">
          {loading ? (
            [1, 2, 3, 4].map(i => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square bg-surface-container-low rounded-[2.5rem] mb-4" />
                <div className="h-4 w-2/3 bg-surface-container-low rounded mb-2" />
                <div className="h-3 w-1/3 bg-surface-container-low rounded" />
              </div>
            ))
          ) : (
            filteredStays.map((stay) => (
              <motion.article 
                key={stay.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group relative"
              >
                {isAdminMode && (
                  <button 
                    onClick={() => handleDelete(stay.id)}
                    className="absolute top-3 left-3 z-10 p-2 rounded-xl bg-error text-white shadow-lg active:scale-90 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <div className="relative overflow-hidden rounded-[2.5rem] mb-4 aspect-square shadow-sm border border-outline-variant/10">
                  <img 
                    src={stay.imageUrl || 'https://picsum.photos/seed/stay/800/600'} 
                    alt={stay.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2 py-1 rounded-xl flex items-center gap-1 shadow-sm">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                    <span className="text-[10px] font-black text-primary">4.9</span>
                  </div>
                  <div className="absolute bottom-3 left-3 bg-primary/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-lg">
                    <p className="text-xs font-black text-white">${stay.price}<span className="text-[8px] opacity-60 font-medium">/mo</span></p>
                  </div>
                </div>
                <div className="px-1">
                  <div className="flex items-center gap-1.5 mb-1 opacity-40">
                    <MapPin className="w-2.5 h-2.5 text-primary" />
                    <p className="text-[9px] font-black uppercase tracking-widest truncate">{stay.location}</p>
                  </div>
                  <h3 className="text-sm font-black tracking-tight text-primary line-clamp-1 font-headline mb-2 group-hover:text-secondary transition-colors">{stay.title}</h3>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <div className="w-5 h-5 rounded-lg bg-surface-container-low flex items-center justify-center">
                        <BedIcon className="w-2.5 h-2.5 text-primary" />
                      </div>
                      <span className="text-[10px] font-black text-primary/60">{stay.beds}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-5 h-5 rounded-lg bg-surface-container-low flex items-center justify-center">
                        <Bath className="w-2.5 h-2.5 text-primary" />
                      </div>
                      <span className="text-[10px] font-black text-primary/60">{stay.baths}</span>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))
          )}
        </div>

        {!loading && filteredStays.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 rounded-[2rem] bg-surface-container-low flex items-center justify-center mb-6">
              <BedIcon className="w-10 h-10 text-primary/20" />
            </div>
            <h3 className="text-lg font-black text-primary mb-2 font-headline">No stays found</h3>
            <p className="text-sm text-on-surface-variant max-w-[200px]">Try adjusting your filters or search query.</p>
          </div>
        )}
      </main>

      <button 
        onClick={() => user ? setIsPostModalOpen(true) : setIsAuthModalOpen(true)}
        className="fixed bottom-24 right-6 w-16 h-16 rounded-[2rem] bg-primary text-white shadow-2xl flex items-center justify-center active:scale-90 transition-all z-40"
      >
        <Plus className="w-8 h-8" />
      </button>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

      <AnimatePresence>
        {isPostModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPostModalOpen(false)}
              className="absolute inset-0 bg-primary/20 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] p-8 shadow-2xl max-h-[90vh] overflow-y-auto scrollbar-hide"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-primary font-headline">List a Stay</h2>
                <button onClick={() => setIsPostModalOpen(false)} className="p-2 rounded-xl hover:bg-surface-container-low transition-colors">
                  <X className="w-6 h-6 text-primary" />
                </button>
              </div>

              <form onSubmit={handlePost} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-1">Title</label>
                  <input 
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    placeholder="e.g. Modern Glass Villa"
                    className="w-full px-5 py-4 rounded-2xl bg-surface-container-low border-none focus:ring-2 focus:ring-primary transition-all font-medium"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-1">Price / Month</label>
                    <input 
                      type="number" 
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                      placeholder="$"
                      className="w-full px-5 py-4 rounded-2xl bg-surface-container-low border-none focus:ring-2 focus:ring-primary transition-all font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-5 py-4 rounded-2xl bg-surface-container-low border-none focus:ring-2 focus:ring-primary transition-all font-bold text-primary appearance-none"
                    >
                      {categories.filter(c => c !== 'All').map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-1">Beds</label>
                    <input 
                      type="number" 
                      value={beds}
                      onChange={(e) => setBeds(e.target.value)}
                      required
                      className="w-full px-5 py-4 rounded-2xl bg-surface-container-low border-none focus:ring-2 focus:ring-primary transition-all font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-1">Baths</label>
                    <input 
                      type="number" 
                      value={baths}
                      onChange={(e) => setBaths(e.target.value)}
                      required
                      className="w-full px-5 py-4 rounded-2xl bg-surface-container-low border-none focus:ring-2 focus:ring-primary transition-all font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-1">Location</label>
                  <input 
                    type="text" 
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    required
                    placeholder="City, Country"
                    className="w-full px-5 py-4 rounded-2xl bg-surface-container-low border-none focus:ring-2 focus:ring-primary transition-all font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-1">Image URL</label>
                  <input 
                    type="url" 
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    required
                    placeholder="https://..."
                    className="w-full px-5 py-4 rounded-2xl bg-surface-container-low border-none focus:ring-2 focus:ring-primary transition-all font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-1">Description</label>
                  <textarea 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    placeholder="Tell us about the place..."
                    className="w-full px-5 py-4 rounded-2xl bg-surface-container-low border-none focus:ring-2 focus:ring-primary transition-all font-medium min-h-[120px] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-5 rounded-2xl bg-primary text-white font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all"
                >
                  Post Listing
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Accommodations;

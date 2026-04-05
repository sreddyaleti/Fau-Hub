import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Search, MessageSquare, X, Trash2, Clock, User } from 'lucide-react';
import { ForumPost } from '../types';
import AuthModal from '../components/AuthModal';
import PresenceCounter from '../components/PresenceCounter';
import { cn } from '../lib/utils';
import ReactMarkdown from 'react-markdown';

const Forum: React.FC = () => {
  const { user, isAdminMode } = useAuth();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');

  const categories = ['General', 'Help', 'Events', 'Announcements'];

  useEffect(() => {
    const q = query(collection(db, 'forum'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ForumPost)));
      setLoading(false);
    }, (err) => {
      console.error('Forum listener error:', err);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      await addDoc(collection(db, 'forum'), {
        title,
        content,
        category,
        authorId: user.uid,
        authorName: user.displayName,
        authorPhoto: user.photoURL,
        createdAt: serverTimestamp(),
      });
      setIsPostModalOpen(false);
      setTitle('');
      setContent('');
      setCategory('General');
    } catch (err) {
      console.error('Error posting to forum:', err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'forum', id));
    } catch (err) {
      console.error('Error deleting post:', err);
    }
  };

  const filteredPosts = posts.filter(post => 
    post.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    post.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="pb-24 bg-background min-h-screen">
      <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md flex justify-between items-center px-6 h-16 border-b border-outline-variant/10">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-black text-primary tracking-tighter font-headline">Forum</span>
        </div>
        <div className="flex items-center gap-4">
          <PresenceCounter />
        </div>
      </header>

      <main className="pt-20 px-6">
        <div className="mb-8 space-y-6">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40 group-focus-within:text-primary transition-colors" />
            <input
              type="text"
              placeholder="Search discussions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-outline-variant/10 focus:border-primary/20 focus:ring-0 text-sm font-medium transition-all shadow-sm"
            />
          </div>
        </div>

        <div className="space-y-6">
          {loading ? (
            [1, 2, 3].map(i => (
              <div key={i} className="animate-pulse bg-white p-6 rounded-[2.5rem] border border-outline-variant/10 shadow-sm">
                <div className="h-4 w-1/4 bg-surface-container-low rounded mb-4" />
                <div className="h-6 w-3/4 bg-surface-container-low rounded mb-2" />
                <div className="h-4 w-full bg-surface-container-low rounded" />
              </div>
            ))
          ) : (
            filteredPosts.map((post) => (
              <motion.article 
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-outline-variant/10 relative group hover:shadow-xl hover:shadow-primary/5 transition-all duration-500"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <img src={post.authorPhoto || `https://ui-avatars.com/api/?name=${post.authorName}`} className="w-10 h-10 rounded-2xl shadow-sm" referrerPolicy="no-referrer" />
                    <div>
                      <p className="text-xs font-black text-primary">{post.authorName}</p>
                      <div className="flex items-center gap-1 opacity-40">
                        <Clock className="w-2.5 h-2.5" />
                        <p className="text-[9px] font-bold uppercase tracking-wider">
                          {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'Just now'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <span className="px-4 py-1.5 bg-primary/5 text-primary text-[9px] font-black uppercase tracking-[0.2em] rounded-xl border border-primary/10">
                    {post.category}
                  </span>
                </div>

                <h3 className="text-xl font-black text-primary mb-3 font-headline leading-tight group-hover:text-secondary transition-colors">{post.title}</h3>
                <div className="text-sm text-on-surface-variant line-clamp-3 prose prose-sm max-w-none prose-headings:text-primary prose-p:text-on-surface-variant font-medium opacity-70">
                  <ReactMarkdown>{post.content}</ReactMarkdown>
                </div>

                {isAdminMode && (
                  <button 
                    onClick={() => handleDelete(post.id)}
                    className="absolute top-6 right-6 p-2 rounded-xl bg-error/10 text-error hover:bg-error hover:text-white transition-all shadow-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </motion.article>
            ))
          )}
        </div>

        {!loading && filteredPosts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 rounded-[2rem] bg-surface-container-low flex items-center justify-center mb-6">
              <MessageSquare className="w-10 h-10 text-primary/20" />
            </div>
            <h3 className="text-lg font-black text-primary mb-2 font-headline">No discussions found</h3>
            <p className="text-sm text-on-surface-variant max-w-[200px]">Be the first to start a conversation!</p>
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
                <h2 className="text-2xl font-black text-primary font-headline">Start Discussion</h2>
                <button onClick={() => setIsPostModalOpen(false)} className="p-2 rounded-xl hover:bg-surface-container-low transition-colors">
                  <X className="w-6 h-6 text-primary" />
                </button>
              </div>

              <form onSubmit={handlePost} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-1">Topic Title</label>
                  <input 
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    placeholder="What's on your mind?"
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
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-1">Content (Markdown supported)</label>
                  <textarea 
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                    placeholder="Write your post here..."
                    className="w-full px-5 py-4 rounded-2xl bg-surface-container-low border-none focus:ring-2 focus:ring-primary transition-all font-medium min-h-[200px] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-5 rounded-2xl bg-primary text-white font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all"
                >
                  Post Discussion
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Forum;

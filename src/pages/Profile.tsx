import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { LogOut, User, Settings, Shield, Mail, Calendar, ChevronRight, QrCode, Lock, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import AuthModal from '../components/AuthModal';
import PresenceCounter from '../components/PresenceCounter';
import { cn } from '../lib/utils';
import { QRCodeSVG } from 'qrcode.react';
import { collection, query, limit, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { UserProfile } from '../types';

const Profile: React.FC = () => {
  const { user, profile, loading, isAdminMode, setAdminMode } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const appUrl = process.env.APP_URL || window.location.origin;

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  const [adminCode, setAdminCode] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminCode === '1111') {
      setAdminMode(true);
      setShowAdminLogin(false);
      setAdminCode('');
    } else {
      alert('Invalid Code');
    }
  };

  const handleAdminToggle = () => {
    if (isAdminMode) {
      setAdminMode(false);
    } else {
      setShowAdminLogin(!showAdminLogin);
    }
  };

  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  useEffect(() => {
    if (isAdminMode && user) {
      const q = query(collection(db, 'users'), limit(50));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setAllUsers(snapshot.docs.map(doc => doc.data() as UserProfile));
      }, (err) => {
        console.error('Users listener error:', err);
      });
      return () => unsubscribe();
    }
  }, [isAdminMode, user]);

  const handleDeleteUser = async (uid: string) => {
    try {
      await deleteDoc(doc(db, 'users', uid));
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 pb-24 bg-background">
        <div className="w-24 h-24 rounded-full bg-surface-container-highest flex items-center justify-center mb-8 shadow-inner">
          <User className="w-12 h-12 text-primary/40" />
        </div>
        <h2 className="text-3xl font-black tracking-tight text-primary mb-4 text-center font-headline">Your Nexus Profile</h2>
        <p className="text-on-surface-variant text-center mb-10 max-w-xs font-medium">
          Sign in to manage your listings, track your marketplace finds, and join the community discussions.
        </p>
        <button 
          onClick={() => setIsAuthModalOpen(true)}
          className="w-full max-w-xs py-4 rounded-2xl bg-primary text-on-primary font-bold tracking-tight shadow-lg active:scale-95 transition-all"
        >
          Sign In or Join
        </button>
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      </div>
    );
  }

  const menuItems = [
    { icon: Mail, label: 'Email', value: user.email, color: 'text-blue-600', bg: 'bg-blue-50' },
    { icon: Shield, label: 'Role', value: profile?.role || 'user', color: 'text-amber-600', bg: 'bg-amber-50' },
    { icon: Calendar, label: 'Joined', value: profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="pb-24 bg-background min-h-screen">
      <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md flex justify-between items-center px-6 h-16 border-b border-outline-variant/10">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-black text-primary tracking-tighter font-headline">Nexus</span>
        </div>
        <div className="flex items-center gap-4">
          <PresenceCounter />
        </div>
      </header>

      <main className="pt-24 px-6">
        <section className="mb-12 flex flex-col items-center">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative w-36 h-36 rounded-[3rem] p-1.5 bg-primary mb-6 shadow-2xl shadow-primary/20"
          >
            <div className="w-full h-full rounded-[2.7rem] bg-white overflow-hidden border-4 border-white">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-surface-container-low">
                  <User className="w-14 h-14 text-primary/20" />
                </div>
              )}
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-secondary rounded-2xl flex items-center justify-center shadow-lg border-4 border-white">
              <Settings className="w-4 h-4 text-white" />
            </div>
          </motion.div>
          
          <h1 className="text-3xl font-black tracking-tight text-primary mb-1 font-headline">
            {user.displayName || 'Nexus Member'}
          </h1>
          <p className="text-on-surface-variant font-bold text-sm tracking-wide opacity-40">
            {user.email}
          </p>
        </section>

        <section className="grid grid-cols-2 gap-4 mb-10">
          <div className="bg-white p-6 rounded-[2.5rem] border border-outline-variant/10 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-surface-container-low flex items-center justify-center mb-4">
              <Calendar className="w-5 h-5 text-primary" />
            </div>
            <p className="text-[9px] font-black text-primary/30 uppercase tracking-widest mb-1">Member Since</p>
            <p className="text-sm font-black text-primary">April 2024</p>
          </div>
          <div className="bg-white p-6 rounded-[2.5rem] border border-outline-variant/10 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-surface-container-low flex items-center justify-center mb-4">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <p className="text-[9px] font-black text-primary/30 uppercase tracking-widest mb-1">Account Type</p>
            <p className="text-sm font-black text-primary">{isAdminMode ? 'Administrator' : 'Standard User'}</p>
          </div>
        </section>

        <section className="space-y-4 mb-12">
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/40 px-4 mb-4">Mobile Access</h2>
          <button 
            onClick={() => setShowQR(!showQR)}
            className="w-full flex items-center justify-between p-6 rounded-[2.5rem] bg-white shadow-sm border border-outline-variant/10 hover:border-primary/20 transition-all group"
          >
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-surface-container-low flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-500">
                <QrCode className="w-6 h-6 text-primary group-hover:text-white" />
              </div>
              <div className="text-left">
                <p className="text-sm font-black text-primary font-headline">View on Mobile</p>
                <p className="text-[10px] text-on-surface-variant font-medium opacity-40">Scan QR code to open on your phone</p>
              </div>
            </div>
            <ChevronRight className={cn("w-5 h-5 text-primary/20 transition-transform", showQR && "rotate-90")} />
          </button>

          <AnimatePresence>
            {showQR && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-col items-center justify-center p-10 bg-white rounded-[2.5rem] shadow-inner border border-outline-variant/10">
                  <div className="p-6 bg-white rounded-3xl shadow-xl border border-outline-variant/20">
                    <QRCodeSVG value={appUrl} size={180} level="H" includeMargin />
                  </div>
                  <p className="mt-6 text-[10px] font-black text-primary/20 uppercase tracking-widest text-center break-all max-w-full px-4">
                    {appUrl}
                  </p>
                  <div className="mt-8 p-5 bg-primary/5 rounded-2xl border border-primary/10">
                    <p className="text-[10px] text-primary font-black leading-relaxed text-center uppercase tracking-widest opacity-60">
                      Shared App URL required for mobile access
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <section className="space-y-4 mb-12">
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/40 px-4 mb-4">Settings</h2>
          
          <div className="space-y-2">
            <button 
              onClick={handleAdminToggle}
              className={cn(
                "w-full flex items-center justify-between p-6 rounded-[2.5rem] shadow-sm transition-all group border border-outline-variant/10",
                isAdminMode ? "bg-primary text-white border-primary" : "bg-white hover:border-primary/20"
              )}
            >
              <div className="flex items-center gap-5">
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center transition-all", isAdminMode ? "bg-white/20" : "bg-surface-container-low text-primary")}>
                  <Lock className="w-6 h-6" />
                </div>
                <span className="text-sm font-black font-headline">{isAdminMode ? 'Disable Admin Mode' : 'Admin Access'}</span>
              </div>
              <ChevronRight className={cn("w-5 h-5 transition-transform opacity-20", showAdminLogin && "rotate-90")} />
            </button>

            <AnimatePresence>
              {showAdminLogin && !isAdminMode && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <form onSubmit={handleAdminLogin} className="p-8 bg-white rounded-[2.5rem] border border-outline-variant/10 shadow-xl space-y-6">
                    <p className="text-[10px] font-black text-primary/40 uppercase tracking-[0.2em] px-1">Enter Access Code</p>
                    <div className="flex gap-3">
                      <input 
                        type="password" 
                        value={adminCode}
                        onChange={(e) => setAdminCode(e.target.value)}
                        placeholder="••••"
                        className="flex-1 px-6 py-4 rounded-2xl bg-surface-container-low border-none text-center font-black tracking-[0.5em] focus:ring-2 focus:ring-primary transition-all text-lg"
                        maxLength={4}
                      />
                      <button 
                        type="submit"
                        className="px-8 py-4 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all"
                      >
                        Login
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button 
            onClick={handleSignOut}
            className="w-full py-6 rounded-[2.5rem] bg-error/5 text-error font-black uppercase tracking-[0.2em] text-[10px] hover:bg-error hover:text-white transition-all border border-error/10"
          >
            Sign Out Account
          </button>
        </section>

        {isAdminMode && (
          <section className="p-8 bg-white rounded-[3rem] border-4 border-primary/10 space-y-8 shadow-2xl mb-12">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-primary flex items-center gap-3 uppercase tracking-[0.2em]">
                <Shield className="w-5 h-5 text-primary" />
                User Management
              </h3>
              <span className="px-3 py-1 bg-primary text-white text-[9px] font-black rounded-lg uppercase tracking-widest">Admin Active</span>
            </div>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
              {allUsers.map(u => (
                <div key={u.uid} className="flex items-center justify-between p-4 bg-surface-container-low rounded-2xl border border-outline-variant/10">
                  <div className="flex items-center gap-3">
                    <img src={u.photoURL || `https://ui-avatars.com/api/?name=${u.displayName}`} className="w-10 h-10 rounded-xl" referrerPolicy="no-referrer" />
                    <div>
                      <p className="text-xs font-bold text-primary truncate max-w-[120px]">{u.displayName}</p>
                      <p className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider">{u.role}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDeleteUser(u.uid)}
                    className="p-2.5 rounded-xl bg-error/10 text-error hover:bg-error hover:text-white transition-all shadow-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default Profile;

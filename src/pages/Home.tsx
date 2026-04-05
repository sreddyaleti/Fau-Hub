import React from 'react';
import { motion } from 'motion/react';
import { Bed, ShoppingBag, MessageSquare, User, ArrowRight, Star, Shield, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import PresenceCounter from '../components/PresenceCounter';

const Home: React.FC = () => {
  return (
    <div className="pb-24">
      <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md flex justify-between items-center px-6 h-16 border-b border-outline-variant/10">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-black text-primary tracking-tighter font-headline">Nexus</span>
        </div>
        <div className="flex items-center gap-4">
          <PresenceCounter />
        </div>
      </header>

      <main className="pt-24 px-6">
        <section className="mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-primary rounded-[2.5rem] p-8 text-on-primary relative overflow-hidden shadow-2xl"
          >
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center">
                  <Star className="w-4 h-4 text-white" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Nexus Premium</span>
              </div>
              <h1 className="text-4xl font-black tracking-tight leading-tight mb-4 font-headline">
                Elevate Your <br />Community <br />Experience
              </h1>
              <p className="text-on-primary/60 text-lg mb-8 max-w-[240px] font-medium leading-relaxed">
                Connect, trade, and find your perfect stay in one place.
              </p>
              <Link 
                to="/profile"
                className="inline-flex items-center gap-3 bg-white text-primary px-8 py-4 rounded-2xl font-black text-sm active:scale-95 transition-all shadow-lg shadow-black/20"
              >
                Join Now <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-secondary/30 rounded-full blur-[80px]" />
            <div className="absolute -left-12 -top-12 w-48 h-48 bg-white/5 rounded-full blur-[60px]" />
          </motion.div>
        </section>

        <section className="grid grid-cols-2 gap-4 mb-12">
          <Link to="/stays" className="bg-white p-6 rounded-[2rem] flex flex-col gap-4 hover:bg-surface-container-low transition-all group border border-outline-variant/10 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-surface-container-low flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-500">
              <Bed className="w-6 h-6 text-primary group-hover:text-white" />
            </div>
            <div>
              <h3 className="font-black text-primary font-headline">Stays</h3>
              <p className="text-[9px] text-on-surface-variant uppercase tracking-widest font-black opacity-40">Premium Rentals</p>
            </div>
          </Link>
          <Link to="/marketplace" className="bg-white p-6 rounded-[2rem] flex flex-col gap-4 hover:bg-surface-container-low transition-all group border border-outline-variant/10 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-surface-container-low flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-500">
              <ShoppingBag className="w-6 h-6 text-primary group-hover:text-white" />
            </div>
            <div>
              <h3 className="font-black text-primary font-headline">Market</h3>
              <p className="text-[9px] text-on-surface-variant uppercase tracking-widest font-black opacity-40">Curated Items</p>
            </div>
          </Link>
          <Link to="/forum" className="bg-white p-6 rounded-[2rem] flex flex-col gap-4 hover:bg-surface-container-low transition-all group col-span-2 border border-outline-variant/10 shadow-sm">
            <div className="flex items-center gap-6">
              <div className="w-14 h-14 rounded-2xl bg-surface-container-low flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-500">
                <MessageSquare className="w-7 h-7 text-primary group-hover:text-white" />
              </div>
              <div>
                <h3 className="font-black text-primary text-xl font-headline">Community Forum</h3>
                <p className="text-[9px] text-on-surface-variant uppercase tracking-widest font-black opacity-40">Join the conversation</p>
              </div>
            </div>
          </Link>
        </section>

        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-black text-primary font-headline uppercase tracking-tight">The Nexus Edge</h2>
          </div>
          <div className="space-y-4">
            {[
              { icon: Star, title: 'Premium Quality', desc: 'Handpicked stays and items for you.' },
              { icon: Shield, title: 'Secure Platform', desc: 'Verified members and safe transactions.' },
              { icon: Zap, title: 'Instant Connect', desc: 'Real-time updates and community chat.' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-5 p-5 bg-white rounded-[1.5rem] border border-outline-variant/10 shadow-sm hover:border-primary/20 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-surface-container-low flex items-center justify-center">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-black text-primary text-sm font-headline">{item.title}</h4>
                  <p className="text-xs text-on-surface-variant font-medium opacity-60">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Home;

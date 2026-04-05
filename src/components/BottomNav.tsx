import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Bed, ShoppingBag, MessageSquare, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const BottomNav: React.FC = () => {
  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Bed, label: 'Stays', path: '/stays' },
    { icon: ShoppingBag, label: 'Market', path: '/marketplace' },
    { icon: MessageSquare, label: 'Forum', path: '/forum' },
    { icon: User, label: 'Profile', path: '/profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[100] px-6 pb-8 pt-4 bg-gradient-to-t from-background via-background to-transparent pointer-events-none">
      <div className="max-w-md mx-auto bg-primary rounded-[2.5rem] p-2 flex justify-between items-center shadow-2xl shadow-primary/40 pointer-events-auto border border-white/5">
        {navItems.map(({ icon: Icon, label, path }) => (
          <NavLink
            key={path}
            to={path}
            className="flex-1"
          >
            {({ isActive }) => (
              <div className={cn(
                "flex flex-col items-center justify-center transition-all duration-500 active:scale-90 py-3 rounded-2xl relative overflow-hidden",
                isActive ? "text-white" : "text-white/30 hover:text-white/60"
              )}>
                {isActive && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 bg-white/10 backdrop-blur-md"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <Icon className={cn("w-5 h-5 relative z-10 transition-transform duration-500", isActive && "scale-110")} />
                <span className={cn("text-[9px] font-black uppercase tracking-widest relative z-10 transition-all duration-500 mt-1", isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1")}>
                  {label}
                </span>
              </div>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;

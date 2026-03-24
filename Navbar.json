import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../AuthContext';
import { useTheme } from '../ThemeContext';
import { LogOut, User as UserIcon, LayoutDashboard, Settings, Wrench, Sun, Moon } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={16} />, show: true },
    { name: 'Admin', path: '/admin', icon: <Settings size={16} />, show: user?.role === 'admin' },
    { name: 'Tasks', path: '/staff', icon: <Wrench size={16} />, show: user?.role === 'staff' },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full transition-all duration-500 glass border-b border-white/10 dark:border-stone-800/50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-24">
          <Link to="/dashboard" className="flex items-center gap-4 group">
            <div className="bg-white p-2 rounded-2xl shadow-premium group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
              <img 
                src="https://www.iimsirmaur.ac.in/sites/default/files/logo_0.png" 
                alt="IIM Sirmaur Logo" 
                className="h-10 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-extrabold text-xl tracking-tight leading-none text-stone-900 dark:text-white group-hover:text-iim-blue transition-colors duration-300">
                IIM Sirmaur
              </span>
              <span className="text-[9px] font-bold text-stone-400 dark:text-stone-500 mt-1.5 tracking-[0.2em] uppercase">
                Infra-IT Committee
              </span>
            </div>
          </Link>

          <div className="hidden md:flex space-x-2 items-center h-full">
            {navLinks.filter(link => link.show).map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`h-12 flex items-center px-6 rounded-full font-heading font-bold text-xs tracking-widest uppercase transition-all relative group gap-2.5 ${
                  location.pathname === link.path
                    ? 'text-iim-blue bg-iim-blue/5 dark:text-iim-yellow dark:bg-iim-yellow/5'
                    : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                {link.icon}
                {link.name}
                {location.pathname === link.path && (
                  <motion.div 
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-full border-2 border-iim-blue/20 dark:border-iim-yellow/20"
                  />
                )}
              </Link>
            ))}

            <div className="h-8 w-px bg-stone-200 dark:bg-stone-800 mx-4" />

            <div className="flex items-center gap-4">
              <button
                onClick={toggleTheme}
                className="p-3 rounded-2xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:scale-110 active:scale-95 transition-all duration-300"
                title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
              </button>

              <div className="flex items-center gap-3 px-4 py-2 bg-stone-100 dark:bg-stone-800 rounded-2xl border border-transparent hover:border-stone-200 dark:hover:border-stone-700 transition-all duration-300">
                <div className="w-6 h-6 rounded-full bg-iim-blue/10 dark:bg-iim-yellow/10 flex items-center justify-center">
                  <UserIcon size={12} className="text-iim-blue dark:text-iim-yellow" />
                </div>
                <span className="text-[10px] font-bold text-stone-700 dark:text-stone-300 uppercase tracking-widest">{user?.name.split(' ')[0]}</span>
              </div>
              
              <button
                onClick={() => logout()}
                className="flex items-center gap-2.5 px-6 py-3 bg-stone-900 dark:bg-white text-white dark:text-stone-900 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all duration-300 shadow-lg shadow-stone-900/10 dark:shadow-white/10"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

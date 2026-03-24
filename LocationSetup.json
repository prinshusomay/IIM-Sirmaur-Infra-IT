import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { motion } from 'framer-motion';
import { Home, MapPin, Layers, Hash, ChevronRight, Save } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const HOSTELS = ["Yajur", "Atharva", "Admin Block"];
const FLOORS = ["Ground", "1st", "2nd", "3rd", "4th"];

const LocationSetup: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [hostel, setHostel] = useState('');
  const [floor, setFloor] = useState('');
  const [room, setRoom] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hostel || !floor || !room) return;
    
    setLoading(true);
    try {
      await updateProfile({ hostel, floor, room });
    } catch (error) {
      console.error('Update profile error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-1 bg-iim-yellow" />
      <div className="absolute top-0 right-0 w-64 h-64 bg-iim-blue/5 rounded-full -mr-32 -mt-32 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-iim-yellow/5 rounded-full -ml-48 -mb-48 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl shadow-iim-blue/5 border border-stone-100 p-10 sm:p-14 relative z-10"
      >
        <div className="flex flex-col items-center text-center mb-12">
          <img 
            src="https://www.iimsirmaur.ac.in/sites/default/files/logo_0.png" 
            alt="IIM Sirmaur Logo" 
            className="h-20 mb-8"
            referrerPolicy="no-referrer"
          />
          <div className="space-y-2">
            <h1 className="text-3xl font-heading font-extrabold text-iim-dark-blue tracking-tight">
              Welcome, <span className="text-iim-blue">{user?.name?.split(' ')[0]}</span>
            </h1>
            <div className="h-1 w-12 bg-iim-yellow mx-auto rounded-full" />
            <p className="text-stone-500 text-sm font-medium mt-4">Complete your profile to access the dashboard</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="space-y-8">
            {/* Hostel Selection */}
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 ml-1">
                <Home size={14} className="text-iim-blue" />
                <span>Select Hostel</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {HOSTELS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHostel(h)}
                    className={cn(
                      "px-4 py-4 rounded-2xl text-xs font-bold uppercase tracking-widest border transition-all",
                      hostel === h 
                        ? "bg-iim-blue text-white border-iim-blue shadow-lg shadow-iim-blue/20" 
                        : "bg-stone-50 text-stone-600 border-stone-200 hover:border-iim-blue/30"
                    )}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            {/* Floor Selection */}
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 ml-1">
                <Layers size={14} className="text-iim-blue" />
                <span>Select Floor</span>
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {FLOORS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFloor(f)}
                    className={cn(
                      "px-3 py-4 rounded-2xl text-xs font-bold uppercase tracking-widest border transition-all",
                      floor === f 
                        ? "bg-iim-blue text-white border-iim-blue shadow-lg shadow-iim-blue/20" 
                        : "bg-stone-50 text-stone-600 border-stone-200 hover:border-iim-blue/30"
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Room Number */}
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 ml-1">
                <Hash size={14} className="text-iim-blue" />
                <span>Room Number</span>
              </label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g. 204"
                required
                className="w-full px-6 py-5 bg-stone-50 border border-stone-200 rounded-2xl focus:ring-2 focus:ring-iim-blue focus:border-transparent outline-none transition-all font-heading font-bold text-stone-900 placeholder:text-stone-300"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !hostel || !floor || !room}
            className="w-full flex items-center justify-center gap-3 bg-iim-blue text-white py-5 px-6 rounded-2xl font-heading font-bold hover:bg-iim-dark-blue transition-all active:scale-[0.98] shadow-xl shadow-iim-blue/20 border-b-4 border-iim-dark-blue disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest text-sm"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Save size={20} />
                <span>FINISH SETUP</span>
                <ChevronRight size={20} />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default LocationSetup;

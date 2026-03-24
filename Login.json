import React from 'react';
import { useAuth } from '../AuthContext';
import { motion } from 'framer-motion';
import { LogIn, Info, AlertCircle, ShieldCheck, Globe, Zap, ArrowRight } from 'lucide-react';

const Login: React.FC = () => {
  const { login, authError } = useAuth();

  return (
    <div className="min-h-screen bg-[#050505] flex overflow-hidden selection:bg-iim-yellow/30 selection:text-iim-yellow">
      {/* Left Side - Editorial Content */}
      <div className="hidden lg:flex lg:w-7/12 relative overflow-hidden">
        {/* Immersive Background */}
        <div className="absolute inset-0">
          <img 
            src="https://www.iimsirmaur.ac.in/sites/default/files/banner/banner1.jpg" 
            alt="IIM Sirmaur Campus" 
            className="w-full h-full object-cover opacity-40 scale-110"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/80 to-transparent" />
        </div>
        
        <div className="relative z-10 w-full h-full flex flex-col justify-between p-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="bg-white/5 backdrop-blur-2xl p-4 rounded-3xl w-fit border border-white/10 mb-16 animate-float">
              <img 
                src="https://www.iimsirmaur.ac.in/sites/default/files/logo_0.png" 
                alt="IIM Sirmaur Logo" 
                className="h-12 w-auto object-contain brightness-0 invert"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div className="space-y-2">
              <motion.p 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="text-iim-yellow font-heading font-bold text-[10px] uppercase tracking-[0.5em] mb-4"
              >
                Excellence in Management
              </motion.p>
              <h1 className="text-8xl font-heading font-extrabold text-white leading-[0.9] tracking-tighter mb-8">
                Campus <br />
                <span className="text-gradient-gold">Infrastructure</span> <br />
                Portal
              </h1>
              <div className="h-1 w-24 bg-iim-yellow rounded-full mb-8" />
              <p className="text-stone-400 text-xl max-w-lg leading-relaxed font-light font-serif italic">
                "Empowering the IIM Sirmaur community through seamless digital facility management and technical support."
              </p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="flex items-center gap-12"
          >
            <div className="flex -space-x-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-12 h-12 rounded-full border-4 border-[#050505] bg-stone-800 flex items-center justify-center text-[10px] font-bold text-stone-500">
                  {i === 4 ? '500+' : ''}
                </div>
              ))}
            </div>
            <p className="text-stone-500 text-[10px] font-bold uppercase tracking-[0.2em]">
              Trusted by <span className="text-white">500+</span> Students & Faculty
            </p>
          </motion.div>
        </div>
      </div>

      {/* Right Side - Luxury Login Form */}
      <div className="w-full lg:w-5/12 flex items-center justify-center p-8 sm:p-12 md:p-24 bg-white dark:bg-[#050505] relative">
        {/* Subtle Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-iim-blue/5 dark:bg-iim-yellow/5 rounded-full blur-[120px] pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md relative z-10"
        >
          <div className="lg:hidden mb-16 text-center">
            <div className="bg-white dark:bg-stone-900 p-4 rounded-3xl w-fit shadow-premium mx-auto mb-8 border border-stone-100 dark:border-stone-800">
              <img 
                src="https://www.iimsirmaur.ac.in/sites/default/files/logo_0.png" 
                alt="IIM Sirmaur Logo" 
                className="h-10 w-auto object-contain dark:brightness-0 dark:invert"
                referrerPolicy="no-referrer"
              />
            </div>
            <h2 className="text-4xl font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">IIM Sirmaur</h2>
            <p className="text-iim-blue dark:text-iim-yellow text-[10px] font-bold uppercase tracking-[0.4em] mt-3">Infra-IT Committee</p>
          </div>

          <div className="space-y-12">
            <div className="space-y-4">
              <h2 className="text-5xl font-heading font-extrabold text-stone-900 dark:text-white tracking-tighter">Sign In</h2>
              <p className="text-stone-500 dark:text-stone-400 font-medium text-lg">Access your campus dashboard.</p>
            </div>

            {authError && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-[2rem] p-8"
              >
                <div className="flex items-start gap-4 text-red-600 dark:text-red-400 text-sm leading-relaxed">
                  <AlertCircle className="flex-shrink-0 mt-1" size={20} />
                  <div>
                    <p className="font-bold text-base mb-1">Authentication Error</p>
                    <p className="opacity-80 font-medium">{authError}</p>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="space-y-8">
              <div className="group">
                <button
                  onClick={login}
                  className="w-full flex items-center justify-between bg-iim-blue text-white p-2 rounded-full transition-all duration-500 hover:shadow-[0_20px_50px_rgba(26,91,150,0.3)] hover:-translate-y-1 active:scale-[0.98]"
                >
                  <div className="flex items-center gap-6 pl-8">
                    <LogIn size={20} className="text-iim-yellow" />
                    <span className="font-heading font-bold text-xs tracking-[0.3em] uppercase">Continue with Google</span>
                  </div>
                  <div className="w-14 h-14 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-colors">
                    <ArrowRight size={20} />
                  </div>
                </button>
              </div>

              <div className="flex items-center gap-6 text-stone-400 dark:text-stone-600">
                <div className="h-px flex-1 bg-stone-100 dark:bg-stone-800" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Official Access Only</span>
                <div className="h-px flex-1 bg-stone-100 dark:bg-stone-800" />
              </div>

              <div className="bg-stone-50 dark:bg-stone-900/50 rounded-[2.5rem] p-10 border border-stone-100 dark:border-stone-800/50 space-y-6">
                <div className="flex items-start gap-5">
                  <div className="bg-iim-blue/5 dark:bg-iim-blue/10 p-3 rounded-2xl text-iim-blue flex-shrink-0">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <h4 className="text-stone-900 dark:text-white font-bold text-sm tracking-tight mb-1">Secure Authentication</h4>
                    <p className="text-stone-500 dark:text-stone-400 text-xs leading-relaxed font-medium">
                      Your data is protected by enterprise-grade security and IIM Sirmaur's official SSO.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-5">
                  <div className="bg-iim-yellow/5 dark:bg-iim-yellow/10 p-3 rounded-2xl text-iim-yellow flex-shrink-0">
                    <Globe size={24} />
                  </div>
                  <div>
                    <h4 className="text-stone-900 dark:text-white font-bold text-sm tracking-tight mb-1">Campus-Wide Support</h4>
                    <p className="text-stone-500 dark:text-stone-400 text-xs leading-relaxed font-medium">
                      One portal for all your infrastructure and IT needs across the entire campus.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center pt-8">
              <p className="text-[9px] text-stone-400 font-bold uppercase tracking-[0.3em] leading-relaxed max-w-xs mx-auto opacity-60">
                By accessing this portal, you agree to the institute's IT policies and professional conduct guidelines.
              </p>
            </div>
          </div>

          <div className="mt-24 pt-12 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between">
            <p className="text-[10px] text-stone-300 dark:text-stone-700 font-bold tracking-[0.4em] uppercase">© 2026 IIM Sirmaur</p>
            <div className="flex gap-6">
              <span className="text-[10px] text-stone-300 dark:text-stone-700 font-bold tracking-widest uppercase hover:text-iim-blue cursor-pointer transition-colors">Privacy</span>
              <span className="text-[10px] text-stone-300 dark:text-stone-700 font-bold tracking-widest uppercase hover:text-iim-blue cursor-pointer transition-colors">Terms</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;

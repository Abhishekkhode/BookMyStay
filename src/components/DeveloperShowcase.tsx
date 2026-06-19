import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Github, Linkedin, Mail, Terminal, Cpu, Lock, Layers, X, ChevronUp, Sparkles } from 'lucide-react';

export const DeveloperShowcase: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  const developerInfo = {
    name: import.meta.env.VITE_DEVELOPER_NAME || 'Aura Systems Architect',
    role: import.meta.env.VITE_DEVELOPER_ROLE || 'Full-Stack Software Engineer',
    bio: import.meta.env.VITE_DEVELOPER_BIO || 'Specializing in high-performance stateless distributed architectures, concurrent transaction controls, and robust cloud integration patterns.',
    email: import.meta.env.VITE_DEVELOPER_EMAIL || 'demo@gmail.com',
    github: import.meta.env.VITE_DEVELOPER_GITHUB || 'https://github.com',
    linkedin: import.meta.env.VITE_DEVELOPER_LINKEDIN || 'https://www.linkedin.com/',
  };

  const coreFeatures = [
    { icon: <Lock className="w-4 h-4 text-amber-400" />, title: 'Atomic DB Locking', desc: 'Pessimistic write concurrency checks' },
    { icon: <Cpu className="w-4 h-4 text-emerald-400" />, title: 'Redis Lock Shield', desc: 'Stateless cache-level lease locks' },
    { icon: <Layers className="w-4 h-4 text-indigo-400" />, title: 'AWS S3 Direct Stream', desc: 'Secure local-bypass uploads' },
    { icon: <Terminal className="w-4 h-4 text-premium-gold" />, title: 'Stateless Auth', desc: 'HTTP-Only & Redis session store' },
  ];

  return (
    <div className="relative z-50">
      {/* Mini Bar at the bottom */}
      <div className="w-full bg-slate-950/90 backdrop-blur-lg border-t border-white/5 py-3 px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-light text-slate-400">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-premium-gold animate-pulse" />
          <span>Designed & Engineered By : <i>{developerInfo.name}</i></span>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1 bg-white/5 hover:bg-premium-gold hover:text-slate-950 text-slate-200 rounded-lg border border-white/10 hover:border-premium-gold/30 text-[10px] font-bold tracking-wider uppercase transition-all duration-300"
        >
          <ChevronUp className="w-3.5 h-3.5" />
          Show Developer Console
        </button>
      </div>

      {/* Expanded Modal Slide-Up Sheet */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Dark Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />

            {/* Slide-Up Panel */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 150 }}
              className="fixed bottom-0 left-0 right-0 max-h-[90vh] bg-slate-950/95 border-t border-premium-gold/20 backdrop-blur-xl z-50 rounded-t-3xl shadow-2xl p-6 md:p-8"
            >
              {/* Gold light glow accent */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-1 bg-gradient-to-r from-transparent via-premium-gold to-transparent opacity-60 rounded-full" />

              <div className="max-w-4xl mx-auto space-y-6">

                {/* Header Row */}
                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-premium-gold/10 border border-premium-gold/20 flex items-center justify-center relative flex-shrink-0">
                      <Terminal className="w-6 h-6 text-premium-gold" />
                      <span className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-emerald-500 rounded-full border-2 border-slate-950 flex items-center justify-center">
                        <Sparkles className="w-1.5 h-1.5 text-white animate-spin" />
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white font-display flex items-center gap-2">
                        {developerInfo.name}
                        {/* <span className="text-[10px] font-normal uppercase tracking-wider text-slate-500 bg-slate-900 border border-white/5 px-2 py-0.5 rounded-md">
                          Verified Architect
                        </span> */}
                      </h3>
                      <p className="text-xs text-premium-gold/80 font-medium">{developerInfo.role}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 rounded-lg bg-slate-900 border border-white/5 text-slate-400 hover:text-white transition-all active:scale-95"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* About & Bio */}
                <p className="text-xs text-slate-400 leading-relaxed font-light">
                  {developerInfo.bio}
                </p>

                {/* Core Architecture Implemented Grid */}
                <div>
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Core Engine Specifications</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {coreFeatures.map((feat, idx) => (
                      <div key={idx} className="bg-slate-900/50 border border-white/5 rounded-xl p-4 flex gap-3 items-start hover:border-premium-gold/20 transition-all duration-300">
                        <div className="p-2 bg-slate-950 border border-white/5 rounded-lg">
                          {feat.icon}
                        </div>
                        <div>
                          <h5 className="text-xs font-bold text-white mb-0.5">{feat.title}</h5>
                          <p className="text-[10px] text-slate-500 font-light">{feat.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Developer Handles footer */}
                <div className="flex flex-wrap items-center justify-between border-t border-white/5 pt-6 gap-4">
                  <div className="flex gap-3">
                    <a
                      href={developerInfo.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-3 py-2 bg-slate-900 border border-white/5 hover:border-premium-gold/30 rounded-xl text-slate-300 hover:text-white text-xs transition-all duration-300"
                    >
                      <Github className="w-4 h-4 text-premium-gold" />
                      GitHub
                    </a>
                    <a
                      href={developerInfo.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-3 py-2 bg-slate-900 border border-white/5 hover:border-premium-gold/30 rounded-xl text-slate-300 hover:text-white text-xs transition-all duration-300"
                    >
                      <Linkedin className="w-4 h-4 text-premium-gold" />
                      LinkedIn
                    </a>
                    <a
                      href={`mailto:${developerInfo.email}`}
                      className="flex items-center gap-2 px-3 py-2 bg-slate-900 border border-white/5 hover:border-premium-gold/30 rounded-xl text-slate-300 hover:text-white text-xs transition-all duration-300"
                    >
                      <Mail className="w-4 h-4 text-premium-gold" />
                      Email Architect
                    </a>
                  </div>
                  <span className="text-[10px] font-mono text-slate-600">Book-My-Stay Engine Cluster Console v1.0.0</span>
                </div>

              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

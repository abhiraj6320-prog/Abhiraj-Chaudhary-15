
import React, { useEffect } from 'react';
import { UserRole } from '../types';
import { sounds } from '../services/soundService';

interface LandingPageProps {
  onSelectRole: (role: UserRole) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onSelectRole }) => {
  useEffect(() => {
    sounds.startTheme('menu');
  }, []);

  return (
    <div className="relative h-screen w-full flex flex-col items-center justify-center overflow-hidden">
      {/* Floating Particles */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {[...Array(40)].map((_, i) => (
          <div
            key={i}
            className="absolute bg-white/40 rounded-full blur-[1px] animate-float"
            style={{
              width: Math.random() * 3 + 1 + 'px',
              height: Math.random() * 3 + 1 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              animationDuration: Math.random() * 15 + 10 + 's',
              animationDelay: Math.random() * 5 + 's',
              opacity: Math.random() * 0.4 + 0.1
            }}
          />
        ))}
      </div>

      <div className="z-10 text-center px-6 max-w-5xl animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <div className="inline-block px-8 py-3 mb-10 rounded-full glass border-white/10 shadow-2xl backdrop-blur-xl">
          <span className="text-[10px] md:text-xs font-black text-cyan-400 uppercase tracking-[0.6em]">Academy Link Established</span>
        </div>
        
        <h1 className="text-6xl md:text-8xl lg:text-[10rem] font-black font-display mb-10 tracking-tighter leading-none text-white drop-shadow-[0_20px_20px_rgba(0,0,0,0.8)]">
          MathClimb <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-violet-400 to-indigo-500">Academy</span>
        </h1>
        
        <p className="text-lg md:text-2xl text-slate-100 mb-16 max-w-3xl mx-auto leading-relaxed font-bold drop-shadow-lg opacity-90 tracking-wide italic">
          Master the cosmos through calculation. Your journey to mathematical sovereignty begins with a single selection.
        </p>

        <div className="flex flex-col sm:flex-row gap-8 justify-center items-center">
          <button 
            onClick={() => onSelectRole(UserRole.STUDENT)}
            className="group relative w-full sm:w-80 px-12 py-7 bg-white text-slate-950 font-black uppercase tracking-[0.3em] rounded-[35px] overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-3xl shadow-white/5 text-lg"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative z-10 group-hover:text-white flex items-center justify-center gap-4">
              Cosmic Navigator
              <svg className="w-7 h-7 transform group-hover:translate-x-2 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </span>
          </button>

          <button 
            onClick={() => onSelectRole(UserRole.TEACHER)}
            className="group w-full sm:w-80 px-12 py-7 bg-slate-900/60 border border-white/10 text-white font-black uppercase tracking-[0.3em] rounded-[35px] backdrop-blur-3xl transition-all hover:bg-slate-800/80 hover:border-violet-500/50 hover:scale-105 active:scale-95 flex items-center justify-center gap-4 text-lg"
          >
            Fleet Architect
            <svg className="w-7 h-7 text-slate-400 group-hover:text-violet-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes float { 0%, 100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-40px) rotate(8deg); } }
        .animate-float { animation: float linear infinite; }
      `}</style>
    </div>
  );
};

export default LandingPage;

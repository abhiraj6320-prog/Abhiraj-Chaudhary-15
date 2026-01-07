
import React, { useState, useEffect } from 'react';
import { sounds } from '../../services/soundService';

interface OnboardingProps {
  onComplete: () => void;
  userName: string;
  type?: 'student' | 'teacher';
}

const STUDENT_STEPS = [
  {
    title: "SYSTEM INITIALIZATION",
    content: "Commander Explorer, I am A.I.D.A. (Artificial Intelligence Didactic Assistant). Your neural interface is now synced with the Academy's mainframe.",
  },
  {
    title: "SECTOR 01: FLIGHT DECK",
    content: "Mathematical precision powers your thrusters. Correct answers generate 'Kinetic Thrust' to propel your ship through the orbital platforms.",
  },
  {
    title: "SECTOR 02: HULL INTEGRITY",
    content: "Calculative errors drain your energy shields. Seek out 'Repair Protocol' pods during ascent to perform emergency maintenance.",
  },
  {
    title: "SECTOR 03: HALL OF LEGENDS",
    content: "Compete with other top-tier navigators. Your rank in the Hall of Legends reflects your mastery of the mathematical cosmos.",
  },
  {
    title: "SECTOR 04: THE VAULT",
    content: "Unlock prestigious badges as you progress. Equip them in your personal Vault to display your accolades to the entire fleet.",
  },
  {
    title: "FINAL CLEARANCE",
    content: "All systems green. The Academy awaits your first flight sequence. Engage thrusters on your command, Commander.",
  }
];

const TEACHER_STEPS = [
  {
    title: "STAFF PROTOCOL 01",
    content: "Greetings, Professor. I am A.I.D.A., repurposed for curriculum architectural support. Welcome to the Command Builder interface.",
  },
  {
    title: "CURRICULUM INPUT",
    content: "Provide your assessment content—notes, CSVs, or raw text. Our Gemini neural core will parse this into structured game sectors.",
  },
  {
    title: "DIFFICULTY CALIBRATION",
    content: "Set the target difficulty. I will refine the mathematical complexity to align with specific Class 7 pedagogy standards.",
  },
  {
    title: "AI GENERATION",
    content: "Once you 'Create Level', our AI generates unique problems, hints, and feedback loops tailored to your source material.",
  },
  {
    title: "SECTOR DEPLOYMENT",
    content: "Review the generated steps in the preview panel. If satisfactory, commit the level to the Academy mainframe for student access.",
  },
  {
    title: "MISSION READY",
    content: "Your instructional path is ready for deployment. The next generation of explorers awaits your guidance.",
  }
];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete, userName, type = 'student' }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showContent, setShowContent] = useState(true);

  const steps = type === 'teacher' ? TEACHER_STEPS : STUDENT_STEPS;

  useEffect(() => {
    let i = 0;
    const rawContent = steps[currentStep].content;
    const fullText = rawContent.replace("Explorer", userName).replace("Professor", userName);
    setDisplayText("");
    setIsTyping(true);
    
    const interval = setInterval(() => {
      setDisplayText(fullText.substring(0, i));
      i++;
      if (i > fullText.length) {
        clearInterval(interval);
        setIsTyping(false);
      }
    }, 20);
    
    return () => clearInterval(interval);
  }, [currentStep, userName, type]);

  const handleNext = () => {
    sounds.playClick();
    if (currentStep < steps.length - 1) {
      setShowContent(false);
      setTimeout(() => {
        setCurrentStep(prev => prev + 1);
        setShowContent(true);
      }, 300);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/70 backdrop-blur-xl animate-in fade-in duration-1000">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(rgba(34,211,238,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.2) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-500/5 rounded-full blur-[150px] animate-pulse" />
      </div>

      <div className="w-full max-w-2xl glass rounded-[50px] p-8 md:p-14 border-cyan-500/30 shadow-[0_0_100px_rgba(34,211,238,0.15)] relative overflow-visible group">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-64 h-64 pointer-events-none">
           <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_0_30px_rgba(34,211,238,0.8)]">
             <defs>
               <filter id="glow">
                 <feGaussianBlur stdDeviation="3" result="blur" />
                 <feComposite in="SourceGraphic" in2="blur" operator="over" />
               </filter>
               <radialGradient id="coreGrad" cx="50%" cy="50%" r="50%">
                 <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.8" />
                 <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
               </radialGradient>
             </defs>
             <path d="M70 180 L130 180 L100 130 Z" fill="rgba(34,211,238,0.1)" className="animate-pulse" />
             <rect x="70" y="178" width="60" height="2" fill="#22d3ee" />
             <ellipse cx="100" cy="100" rx="80" ry="30" fill="none" stroke="#22d3ee" strokeWidth="0.5" strokeDasharray="10 5" className="opacity-40 animate-[spin_12s_linear_infinite]" />
             <ellipse cx="100" cy="100" rx="30" ry="80" fill="none" stroke="#22d3ee" strokeWidth="0.5" strokeDasharray="5 15" className="opacity-40 animate-[spin_8s_linear_infinite_reverse]" />
             <g className="animate-float">
               <circle cx="100" cy="100" r="40" fill="url(#coreGrad)" className="animate-pulse" />
               <path d="M80 85 Q100 70 120 85 L120 115 Q100 130 80 115 Z" fill="rgba(255,255,255,0.05)" stroke="#22d3ee" strokeWidth="2" filter="url(#glow)" />
               <rect x="88" y="94" width="6" height="6" rx="1" fill="#fff" className="animate-pulse" />
               <rect x="106" y="94" width="6" height="6" rx="1" fill="#fff" className="animate-pulse" />
               <line x1="100" y1="75" x2="100" y2="60" stroke="#22d3ee" strokeWidth="1" strokeDasharray="2 2" className="animate-bounce" />
               <circle cx="100" cy="55" r="3" fill="#22d3ee" className="animate-ping" />
             </g>
           </svg>
        </div>

        <div className={`mt-16 transition-all duration-500 ${showContent ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'}`}>
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-sm font-black uppercase tracking-[0.6em] text-cyan-400 flex items-center gap-4">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
              </span>
              {steps[currentStep].title}
            </h3>
            <div className="px-4 py-1.5 glass rounded-xl border-white/10">
              <span className="text-[10px] font-black text-cyan-200 tabular-nums tracking-tighter uppercase opacity-80">Link Stb: 99% // PKT: {currentStep + 1}</span>
            </div>
          </div>
          
          <div className="min-h-[160px] mb-12 flex items-center border-l-2 border-cyan-500/20 pl-8 bg-cyan-500/5 rounded-r-3xl">
            <p className="text-xl md:text-3xl font-bold leading-relaxed text-white/95 font-display italic">
              "{displayText}"
              {isTyping && <span className="inline-block w-4 h-10 bg-cyan-400 ml-2 animate-pulse shadow-[0_0_15px_#22d3ee]" />}
            </p>
          </div>

          <div className="flex gap-8">
            <button 
              onClick={handleNext}
              disabled={isTyping}
              className={`flex-1 py-6 rounded-2xl font-black uppercase tracking-[0.4em] text-sm transition-all shadow-2xl ${isTyping ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-white text-slate-950 hover:bg-cyan-50 hover:scale-[1.04] active:scale-95 shadow-cyan-500/20'}`}
            >
              {currentStep === steps.length - 1 ? "INITIALIZE PROTOCOL" : "NEXT PACKET"}
            </button>
            <button 
              onClick={onComplete}
              className="px-10 py-6 glass text-slate-400 rounded-2xl font-black uppercase tracking-widest text-xs hover:text-white transition-all hover:border-white/30"
            >
              SKIP
            </button>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes float { 0%, 100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-20px) rotate(2deg); } }
        .animate-float { animation: float 6s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default Onboarding;

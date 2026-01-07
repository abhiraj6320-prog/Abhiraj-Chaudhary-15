
import React, { useState } from 'react';
import { Question } from '../../types';
import { sounds } from '../../services/soundService';

interface QuestionModalProps {
  question: Question;
  onCorrect: () => void;
  onIncorrect?: () => void;
}

const QuestionModal: React.FC<QuestionModalProps> = ({ question, onCorrect, onIncorrect }) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isWrong, setIsWrong] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const isRepair = question.question.includes("Repair Protocol");

  const handleSelect = (idx: number) => {
    if (idx === question.correctAnswerIndex) {
      setSelectedIdx(idx);
      setIsWrong(false);
      setTimeout(onCorrect, 1000);
    } else {
      sounds.playIncorrect();
      setIsWrong(true);
      setSelectedIdx(idx);
      setShowHint(true);
      if (onIncorrect) onIncorrect();
      setTimeout(() => {
        setIsWrong(false);
        setSelectedIdx(null);
      }, 600);
    }
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center p-6 z-50">
      <div className={`w-full max-w-xl glass rounded-[40px] p-8 md:p-12 border-white/20 shadow-2xl transition-all duration-300 ${isWrong ? 'animate-shake border-red-500/50' : isRepair ? 'border-emerald-500/40 shadow-emerald-500/10' : ''}`}>
        <div className="flex justify-between items-center mb-8">
          <span className={`px-4 py-1.5 rounded-full text-xs font-bold border uppercase tracking-widest ${isRepair ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-violet-500/20 text-violet-300 border-violet-500/30'}`}>
            {isRepair ? 'Repair Protocol' : question.topic}
          </span>
          {showHint && (
            <div className="flex items-center gap-2 text-amber-400">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span className="text-xs font-bold">Hint Enabled</span>
            </div>
          )}
        </div>

        <h3 className="text-2xl md:text-3xl font-bold mb-10 leading-relaxed text-white">{question.question}</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {question.options.map((option, idx) => {
            const isCorrect = idx === question.correctAnswerIndex && selectedIdx === idx;
            const isIncorrect = idx !== question.correctAnswerIndex && selectedIdx === idx;
            return (
              <button key={idx} onClick={() => handleSelect(idx)} className={`group relative p-5 rounded-2xl border text-left font-bold transition-all duration-200 ${isCorrect ? 'bg-emerald-500 border-emerald-400 text-white scale-105 shadow-lg shadow-emerald-500/30' : isIncorrect ? 'bg-red-500 border-red-400 text-white' : 'bg-slate-900/50 border-slate-700 text-slate-300 hover:border-violet-500 hover:bg-slate-800'}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs transition-colors ${isCorrect ? 'bg-white/20' : isIncorrect ? 'bg-white/20' : 'bg-slate-800 group-hover:bg-violet-600'}`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span>{option}</span>
                </div>
              </button>
            );
          })}
        </div>

        {showHint && (
          <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-200 text-sm animate-fadeIn">
            <p><span className="font-bold">Pro Tip:</span> {question.hint}</p>
          </div>
        )}
      </div>
      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
        .animate-shake { animation: shake 0.2s cubic-bezier(.36,.07,.19,.97) both; animation-iteration-count: 2; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out; }
      `}</style>
    </div>
  );
};

export default QuestionModal;

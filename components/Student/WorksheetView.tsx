
import React, { useState } from 'react';
import { Worksheet, Question } from '../../types';
import { sounds } from '../../services/soundService';

interface WorksheetViewProps {
  worksheet: Worksheet;
  onComplete: (score: number, stats?: Record<string, { attempted: number; correct: number; total: number }>) => void;
  onCancel: () => void;
}

const WorksheetView: React.FC<WorksheetViewProps> = ({ worksheet, onComplete, onCancel }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(worksheet.questions.length).fill(null));
  const [showResults, setShowResults] = useState(false);

  const handleSelect = (idx: number) => {
    const newAnswers = [...answers];
    newAnswers[currentIdx] = idx;
    setAnswers(newAnswers);
    sounds.playClick();
  };

  const processResults = () => {
    let correct = 0;
    const stats: Record<string, { attempted: number; correct: number; total: number }> = {};
    
    worksheet.questions.forEach((q, idx) => {
      const isCorrect = answers[idx] === q.correctAnswerIndex;
      if (isCorrect) correct++;
      
      if (!stats[q.topic]) stats[q.topic] = { attempted: 0, correct: 0, total: 0 };
      stats[q.topic].attempted += 1;
      stats[q.topic].total += 1;
      if (isCorrect) stats[q.topic].correct += 1;
    });

    return {
      score: Math.round((correct / worksheet.questions.length) * 500),
      stats
    };
  };

  if (showResults) {
    const { score, stats } = processResults();
    const correctCount = answers.filter((ans, idx) => ans === worksheet.questions[idx].correctAnswerIndex).length;
    
    return (
      <div className="fixed inset-0 z-[300] bg-slate-950 flex items-center justify-center p-6 backdrop-blur-3xl">
        <div className="max-w-2xl w-full glass rounded-[60px] p-16 text-center border-white/10 shadow-3xl">
          <div className="text-7xl mb-8">📊</div>
          <h2 className="text-4xl font-black font-display mb-4 uppercase tracking-tighter">Diagnostic Complete</h2>
          <div className="flex justify-center gap-12 mb-12">
            <div>
              <p className="text-5xl font-black tabular-nums text-white">{correctCount}/{worksheet.questions.length}</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Accuracy</p>
            </div>
            <div>
              <p className="text-5xl font-black tabular-nums text-cyan-400">+{score}</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Neural XP</p>
            </div>
          </div>
          <button onClick={() => onComplete(score, stats)} className="w-full py-6 bg-cyan-600 hover:bg-cyan-500 text-white rounded-3xl font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-cyan-600/20">Finalize Report</button>
        </div>
      </div>
    );
  }

  const question = worksheet.questions[currentIdx];

  return (
    <div className="fixed inset-0 z-[300] bg-slate-950 flex flex-col p-6 animate-in fade-in">
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col">
        <div className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-4">
             <button onClick={onCancel} className="p-3 glass rounded-2xl text-slate-400 hover:text-white transition-colors">
               <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
             </button>
             <div>
               <h3 className="text-xl font-black uppercase tracking-tight">{worksheet.title}</h3>
               <p className="text-[9px] font-black text-cyan-400 uppercase tracking-widest">Neural Link Diagnostic // Sector: {question.topic}</p>
             </div>
          </div>
          <div className="text-right">
            <span className="text-xs font-black tabular-nums text-slate-500">Unit {currentIdx + 1} of {worksheet.questions.length}</span>
            <div className="w-48 h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-cyan-500 transition-all duration-500" style={{ width: `${((currentIdx + 1) / worksheet.questions.length) * 100}%` }} />
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center max-w-2xl mx-auto w-full">
          <div className="glass p-12 md:p-16 rounded-[60px] border-white/10 bg-slate-900/40 relative overflow-hidden group">
            <h2 className="text-3xl md:text-4xl font-black font-display mb-12 leading-tight text-white">{question.question}</h2>
            <div className="space-y-4">
              {question.options.map((opt, idx) => (
                <button key={idx} onClick={() => handleSelect(idx)} className={`w-full p-6 rounded-3xl border transition-all text-left font-bold flex items-center gap-5 group/opt ${answers[currentIdx] === idx ? 'bg-cyan-600 border-cyan-400 text-white scale-[1.02] shadow-xl' : 'bg-slate-950/50 border-white/5 text-slate-400 hover:border-cyan-500/50'}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs ${answers[currentIdx] === idx ? 'bg-white/20' : 'bg-slate-800 group-hover/opt:bg-cyan-900'}`}>{String.fromCharCode(65 + idx)}</div>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-between mt-12 mb-6">
          <button onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))} disabled={currentIdx === 0} className="px-10 py-5 glass rounded-3xl font-black uppercase tracking-widest text-[10px] disabled:opacity-30">Previous Unit</button>
          {currentIdx === worksheet.questions.length - 1 ? (
            <button onClick={() => setShowResults(true)} disabled={answers[currentIdx] === null} className="px-12 py-5 bg-white text-slate-950 rounded-3xl font-black uppercase tracking-widest text-[10px] hover:scale-105 active:scale-95 transition-all shadow-3xl">Submit Final Report</button>
          ) : (
            <button onClick={() => setCurrentIdx(prev => prev + 1)} disabled={answers[currentIdx] === null} className="px-12 py-5 bg-cyan-600 text-white rounded-3xl font-black uppercase tracking-widest text-[10px] hover:scale-105 active:scale-95 transition-all shadow-xl shadow-cyan-600/20">Next Unit &rarr;</button>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorksheetView;


import React, { useState, useEffect } from 'react';
import { parseAssessment } from '../services/geminiService';
import { GameLevel, Worksheet, Question, User, Badge, Title, UserRole } from '../types';
import Onboarding from './Student/Onboarding';
import { sounds } from '../services/soundService';

interface TeacherDashboardProps {
  user: User;
  onBack: () => void;
  onLevelCreated: (level: GameLevel) => void;
  onWorksheetCreated: (worksheet: Worksheet) => void;
  existingLevels: GameLevel[];
  existingWorksheets: Worksheet[];
  onUpdateUser: (user: User) => void;
  badges: Badge[];
  onAddBadge: (badge: Badge) => void;
  titles: Title[];
  onAddTitle: (title: Title) => void;
}

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ 
  user, onBack, onLevelCreated, onWorksheetCreated, existingLevels, existingWorksheets, onUpdateUser,
  badges, onAddBadge, titles, onAddTitle
}) => {
  const [activeTab, setActiveTab] = useState<'builder' | 'analytics' | 'achievements'>('builder');
  const [activeMode, setActiveMode] = useState<'game' | 'worksheet'>('game');
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewQuestions, setPreviewQuestions] = useState<Question[]>([]);
  const [showTutorial, setShowTutorial] = useState(false);
  const [students, setStudents] = useState<User[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);

  // Achievement Forms
  const [newBadge, setNewBadge] = useState({ name: '', icon: '', description: '', criteria: '', color: '#8b5cf6' });
  const [newTitle, setNewTitle] = useState({ name: '', minPoints: 0 });

  useEffect(() => {
    sounds.startTheme('menu');
    if (user.isFirstTime) setShowTutorial(true);
    
    // Load students
    const allUsers: User[] = JSON.parse(localStorage.getItem('mathclimb_users') || '[]');
    setStudents(allUsers.filter(u => u.role === UserRole.STUDENT));
  }, [user.isFirstTime, activeTab]);

  const handleGenerate = async () => {
    if (!content.trim() || !title.trim()) return;
    setIsProcessing(true);
    try {
      const questions = await parseAssessment(content, difficulty, activeMode);
      setPreviewQuestions(questions);
    } catch (err) {
      alert("Core synchronization failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirm = () => {
    if (previewQuestions.length === 0) return;
    if (activeMode === 'game') {
      onLevelCreated({ id: Math.random().toString(36).substr(2, 9), title, difficulty, questions: previewQuestions });
    } else {
      onWorksheetCreated({ id: Math.random().toString(36).substr(2, 9), title, subject: previewQuestions[0]?.topic || 'General Math', questions: previewQuestions, createdAt: Date.now() });
    }
    setTitle(''); setContent(''); setPreviewQuestions([]); sounds.playBoost();
  };

  const completeTutorial = () => {
    setShowTutorial(false); sounds.playBoost(); onUpdateUser({ ...user, isFirstTime: false });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 animate-in fade-in duration-700">
      {showTutorial && <Onboarding userName={user.name} type="teacher" onComplete={completeTutorial} />}
      
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-black font-display tracking-tight text-white">Fleet <span className="text-violet-400">Architect</span></h1>
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] mt-1 opacity-60">Command & Control Center</p>
        </div>
        <div className="flex items-center gap-6">
          <nav className="glass p-1.5 rounded-3xl flex gap-1">
            {(['builder', 'analytics', 'achievements'] as const).map(tab => (
              <button key={tab} onClick={() => { sounds.playClick(); setActiveTab(tab); }} className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-white text-slate-950 shadow-lg' : 'text-slate-400 hover:text-white'}`}>{tab}</button>
            ))}
          </nav>
          <button onClick={onBack} className="px-6 py-3 glass hover:bg-slate-800 transition-all rounded-2xl text-[10px] font-black uppercase tracking-widest border-white/5">Sign Off</button>
        </div>
      </div>

      {activeTab === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-1 space-y-6">
            <div className="glass rounded-[40px] p-8 border-slate-700/30 shadow-2xl bg-slate-950/40">
              <div className="flex gap-2 mb-6 p-1 glass rounded-xl">
                <button onClick={() => setActiveMode('game')} className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeMode === 'game' ? 'bg-violet-600 text-white' : 'text-slate-500'}`}>Expeditions</button>
                <button onClick={() => setActiveMode('worksheet')} className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeMode === 'worksheet' ? 'bg-cyan-600 text-white' : 'text-slate-500'}`}>Diagnostics</button>
              </div>
              <div className="space-y-6">
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-500 mb-2 tracking-widest">Title</label>
                  <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Integer Void" className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-violet-500 text-sm font-bold" />
                </div>
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-500 mb-2 tracking-widest">Complexity</label>
                  <div className="flex gap-2">
                    {(['Easy', 'Medium', 'Hard'] as const).map(d => (
                      <button key={d} onClick={() => setDifficulty(d)} className={`flex-1 py-3 rounded-xl text-[9px] font-black uppercase transition-all ${difficulty === d ? 'bg-white text-slate-950 shadow-xl' : 'bg-slate-900 text-slate-500 border border-white/5'}`}>{d}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-500 mb-2 tracking-widest">Material</label>
                  <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Paste curriculum content..." rows={6} className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-violet-500 text-sm font-medium resize-none" />
                </div>
                <button onClick={handleGenerate} disabled={isProcessing || !content || !title} className="w-full py-5 bg-gradient-to-r from-cyan-600 to-violet-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl text-[10px] disabled:opacity-50">
                  {isProcessing ? 'Synthesizing...' : 'Sync Mainframe'}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            {previewQuestions.length > 0 ? (
              <div className="space-y-8 animate-in slide-in-from-bottom-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-black font-display uppercase text-white">Result Preview</h3>
                  <button onClick={handleConfirm} className="px-10 py-4 bg-white text-slate-950 rounded-2xl font-black uppercase tracking-widest text-xs">Deploy Sector</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {previewQuestions.map((q, idx) => (
                    <div key={idx} className="glass p-8 rounded-[40px] border-white/5 bg-slate-950/40">
                      <div className="flex justify-between mb-4">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Unit {idx + 1}</span>
                        <span className="text-[9px] font-black text-violet-400 uppercase tracking-widest">{q.topic}</span>
                      </div>
                      <p className="font-bold text-slate-100 mb-6 italic leading-relaxed">"{q.question}"</p>
                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => (
                          <div key={oIdx} className={`p-4 rounded-xl border text-[10px] font-bold ${oIdx === q.correctAnswerIndex ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400' : 'bg-slate-950 border-white/5 text-slate-500'}`}>{opt}</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center glass rounded-[60px] border-dashed border-2 border-slate-800/50 text-slate-500 p-14">
                <h4 className="text-3xl font-black font-display mb-4 text-white uppercase tracking-tighter">Architect Idle</h4>
                <p className="max-w-md font-bold text-slate-400 leading-relaxed text-center uppercase tracking-widest text-[9px]">Awaiting curricular sync signals.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="glass rounded-[60px] p-12 border-white/5 bg-slate-950/40 animate-in zoom-in">
          <h2 className="text-4xl font-black font-display mb-10 tracking-tight text-white">Fleet <span className="text-cyan-400">Intelligence</span></h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {students.length === 0 ? (
              <p className="col-span-full text-center p-20 text-slate-500 uppercase font-black tracking-widest">No active navigators detected.</p>
            ) : students.map(student => (
              <div key={student.id} onClick={() => setSelectedStudent(student)} className="glass p-8 rounded-[40px] border-white/5 hover:border-cyan-500/30 transition-all cursor-pointer group">
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-16 h-16 rounded-[24px] bg-slate-800 flex items-center justify-center font-black text-2xl text-slate-500 border border-white/10 overflow-hidden">
                    {student.profilePicture ? <img src={student.profilePicture} className="w-full h-full object-cover" /> : student.name[0]}
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-white group-hover:text-cyan-400 transition-colors">{student.name}</h4>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{student.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5">
                    <p className="text-[8px] font-black text-slate-500 uppercase mb-1">XP Units</p>
                    <p className="text-lg font-black text-white">{student.totalScore}</p>
                  </div>
                  <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5">
                    <p className="text-[8px] font-black text-slate-500 uppercase mb-1">Sectors Clear</p>
                    <p className="text-lg font-black text-white">{student.completedLevels.length}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {selectedStudent && (
            <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-slate-950/95 backdrop-blur-3xl animate-in fade-in">
              <div className="w-full max-w-4xl glass rounded-[60px] p-12 border-white/10 max-h-[90vh] overflow-y-auto custom-scrollbar">
                <div className="flex justify-between items-start mb-12">
                  <div className="flex items-center gap-8">
                    <div className="w-24 h-24 rounded-[32px] bg-cyan-500/10 border-2 border-cyan-400 flex items-center justify-center font-black text-4xl text-cyan-400 overflow-hidden">
                      {selectedStudent.profilePicture ? <img src={selectedStudent.profilePicture} className="w-full h-full object-cover" /> : selectedStudent.name[0]}
                    </div>
                    <div>
                      <h3 className="text-4xl font-black font-display tracking-tight text-white">{selectedStudent.name}</h3>
                      <p className="text-[10px] font-black text-cyan-400 uppercase tracking-widest mt-1">Navigator Progress Dossier</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedStudent(null)} className="p-4 glass rounded-3xl hover:bg-white hover:text-slate-950 transition-all">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                   <div className="p-8 rounded-[40px] bg-slate-900/40 border border-white/5 text-center">
                     <p className="text-5xl font-black text-white">{Object.values(selectedStudent.topicStats).reduce((acc, s) => acc + s.attempted, 0)}</p>
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Questions Sync'd</p>
                   </div>
                   <div className="p-8 rounded-[40px] bg-slate-900/40 border border-white/5 text-center">
                     <p className="text-5xl font-black text-emerald-400">
                        {Math.round((Object.values(selectedStudent.topicStats).reduce((acc, s) => acc + s.correct, 0) / (Object.values(selectedStudent.topicStats).reduce((acc, s) => acc + s.attempted, 0) || 1)) * 100)}%
                     </p>
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Total Accuracy</p>
                   </div>
                   <div className="p-8 rounded-[40px] bg-slate-900/40 border border-white/5 text-center">
                     <p className="text-5xl font-black text-violet-400">{selectedStudent.completedWorksheets.length}</p>
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Diagnostics Run</p>
                   </div>
                </div>

                <h4 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-8 border-b border-white/5 pb-4">Topic Mastery Breakdown</h4>
                <div className="space-y-6">
                  {Object.entries(selectedStudent.topicStats).length === 0 ? (
                    <p className="text-center p-10 text-slate-600 font-bold italic">No topic data recorded yet.</p>
                  ) : Object.entries(selectedStudent.topicStats).map(([topic, stats]) => {
                    const accuracy = Math.round((stats.correct / (stats.attempted || 1)) * 100);
                    const completion = Math.round((stats.correct / (stats.totalAvailable || 1)) * 100);
                    return (
                      <div key={topic} className="p-8 rounded-[40px] bg-slate-900/40 border border-white/5">
                        <div className="flex justify-between items-center mb-6">
                          <h5 className="text-xl font-black text-white">{topic}</h5>
                          <div className="flex gap-4">
                            <span className="px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[9px] font-black uppercase">{accuracy}% Accuracy</span>
                            <span className="px-4 py-1.5 rounded-full bg-violet-500/10 text-violet-400 text-[9px] font-black uppercase">{stats.attempted} Attempts</span>
                          </div>
                        </div>
                        <div className="space-y-2">
                           <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                             <span className="text-slate-500">Mastery Progress</span>
                             <span className="text-white">{completion}% Complete</span>
                           </div>
                           <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-1000" style={{ width: `${completion}%` }} />
                           </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'achievements' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-in slide-in-from-bottom-8">
           <div className="glass rounded-[60px] p-12 border-white/10 bg-slate-950/40">
             <h3 className="text-3xl font-black font-display mb-10 text-white uppercase tracking-tight">Badge <span className="text-violet-400">Minting</span></h3>
             <div className="space-y-6">
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-[9px] font-black uppercase text-slate-500 mb-2 tracking-widest">Name</label>
                   <input type="text" value={newBadge.name} onChange={(e) => setNewBadge({...newBadge, name: e.target.value})} placeholder="Master of Logic" className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-violet-500 text-sm font-bold" />
                 </div>
                 <div>
                   <label className="block text-[9px] font-black uppercase text-slate-500 mb-2 tracking-widest">Icon (Emoji)</label>
                   <input type="text" value={newBadge.icon} onChange={(e) => setNewBadge({...newBadge, icon: e.target.value})} placeholder="🔥" className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-violet-500 text-sm font-bold" />
                 </div>
               </div>
               <div>
                 <label className="block text-[9px] font-black uppercase text-slate-500 mb-2 tracking-widest">Description</label>
                 <input type="text" value={newBadge.description} onChange={(e) => setNewBadge({...newBadge, description: e.target.value})} placeholder="Solve 10 problems without a single hint." className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-violet-500 text-sm font-bold" />
               </div>
               <div>
                 <label className="block text-[9px] font-black uppercase text-slate-500 mb-2 tracking-widest">Requirement Criteria</label>
                 <input type="text" value={newBadge.criteria} onChange={(e) => setNewBadge({...newBadge, criteria: e.target.value})} placeholder="Achievement Condition" className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-violet-500 text-sm font-bold" />
               </div>
               <button onClick={() => { onAddBadge({...newBadge, id: Date.now().toString()}); setNewBadge({ name: '', icon: '', description: '', criteria: '', color: '#8b5cf6' }); sounds.playBoost(); }} className="w-full py-5 bg-violet-600 text-white rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl text-[10px]">Mint Badge</button>
             </div>
             
             <div className="mt-12 space-y-4">
                <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Active Badge Registry</p>
                <div className="flex flex-wrap gap-4">
                  {badges.map(b => (
                    <div key={b.id} className="px-5 py-3 glass rounded-2xl border-white/5 flex items-center gap-3">
                      <span className="text-xl">{b.icon}</span>
                      <span className="text-[10px] font-black uppercase text-white">{b.name}</span>
                    </div>
                  ))}
                </div>
             </div>
           </div>

           <div className="glass rounded-[60px] p-12 border-white/10 bg-slate-950/40">
             <h3 className="text-3xl font-black font-display mb-10 text-white uppercase tracking-tight">Title <span className="text-cyan-400">Hierarchy</span></h3>
             <div className="space-y-6">
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-[9px] font-black uppercase text-slate-500 mb-2 tracking-widest">Title Name</label>
                   <input type="text" value={newTitle.name} onChange={(e) => setNewTitle({...newTitle, name: e.target.value})} placeholder="Void Walker" className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-violet-500 text-sm font-bold" />
                 </div>
                 <div>
                   <label className="block text-[9px] font-black uppercase text-slate-500 mb-2 tracking-widest">XP Threshold</label>
                   <input type="number" value={newTitle.minPoints} onChange={(e) => setNewTitle({...newTitle, minPoints: parseInt(e.target.value)})} placeholder="2500" className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-violet-500 text-sm font-bold" />
                 </div>
               </div>
               <button onClick={() => { onAddTitle({...newTitle, id: Date.now().toString()}); setNewTitle({ name: '', minPoints: 0 }); sounds.playBoost(); }} className="w-full py-5 bg-cyan-600 text-white rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl text-[10px]">Register Title</button>
             </div>

             <div className="mt-12 space-y-4">
                <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Rank Structure</p>
                <div className="space-y-3">
                  {titles.sort((a,b) => a.minPoints - b.minPoints).map(t => (
                    <div key={t.id} className="p-5 glass rounded-2xl border-white/5 flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase text-white">{t.name}</span>
                      <span className="text-[10px] font-black uppercase text-cyan-400">{t.minPoints} XP</span>
                    </div>
                  ))}
                </div>
             </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;

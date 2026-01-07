
import React, { useState, useEffect, useRef } from 'react';
import { User, GameLevel, Worksheet, Badge, UserRole, Title } from '../../types';
import { sounds } from '../../services/soundService';
import Onboarding from './Onboarding';
import WorksheetView from './WorksheetView';

interface StudentPortalProps {
  user: User;
  levels: GameLevel[];
  worksheets: Worksheet[];
  onStartLevel: (level: GameLevel) => void;
  onLogout: () => void;
  onBack: () => void;
  onEquipBadge: (badgeId: string) => void;
  onUpdateUser: (user: User) => void;
  onTriggerExternalEmail: (subject: string, body: React.ReactNode) => void;
  availableBadges: Badge[];
  availableTitles: Title[];
}

const StudentPortal: React.FC<StudentPortalProps> = ({ 
  user, levels, worksheets, onStartLevel, onLogout, onBack, onEquipBadge, onUpdateUser, onTriggerExternalEmail,
  availableBadges, availableTitles
}) => {
  const [activeTab, setActiveTab] = useState<'missions' | 'leaderboard' | 'vault' | 'profile'>('missions');
  const [missionSubTab, setMissionSubTab] = useState<'levels' | 'worksheets'>('levels');
  const [activeWorksheet, setActiveWorksheet] = useState<Worksheet | null>(null);
  const [leaderboard, setLeaderboard] = useState<User[]>([]);
  const [showTutorial, setShowTutorial] = useState(false);
  const [isWeeklyReportEnabled, setIsWeeklyReportEnabled] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (activeTab === 'missions') sounds.startTheme('menu');
    else if (activeTab === 'leaderboard') sounds.startTheme('leaderboard');
    else if (activeTab === 'vault') sounds.startTheme('reward');
    else if (activeTab === 'profile') sounds.startTheme('menu');
  }, [activeTab]);

  useEffect(() => {
    const allUsers: User[] = JSON.parse(localStorage.getItem('mathclimb_users') || '[]');
    const navigators = allUsers.filter(u => u.role === UserRole.STUDENT);
    setLeaderboard(navigators.sort((a, b) => b.totalScore - a.totalScore));
    
    if (user.isFirstTime === true) {
      setShowTutorial(true);
    }
  }, [activeTab, user.isFirstTime]);

  const getTitle = (score: number): string => {
    const sortedTitles = [...availableTitles].sort((a, b) => b.minPoints - a.minPoints);
    const matched = sortedTitles.find(t => score >= t.minPoints);
    return matched ? matched.name : 'Cosmic Drifter';
  };

  const handleWorksheetComplete = (score: number, stats?: Record<string, { attempted: number; correct: number; total: number }>) => {
    const updatedStats = { ...user.topicStats };
    if (stats) {
      Object.entries(stats).forEach(([topic, s]) => {
        updatedStats[topic] = {
          attempted: (updatedStats[topic]?.attempted || 0) + s.attempted,
          correct: (updatedStats[topic]?.correct || 0) + s.correct,
          totalAvailable: (updatedStats[topic]?.totalAvailable || 0) + s.total
        };
      });
    }

    const updatedUser = {
      ...user,
      totalScore: user.totalScore + score,
      completedWorksheets: Array.from(new Set([...(user.completedWorksheets || []), activeWorksheet!.id])),
      topicStats: updatedStats
    };
    
    onUpdateUser(updatedUser);
    setActiveWorksheet(null);
    sounds.playBoost();
  };

  const completeTutorial = () => {
    setShowTutorial(false);
    sounds.playBoost();
    onUpdateUser({ ...user, isFirstTime: false });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateUser({ ...user, profilePicture: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleManualVerificationRequest = () => {
    onTriggerExternalEmail(
      "Action Required: Verify Your MathClimb Academy Account",
      <div className="space-y-4">
        <p>Hi {user.name},</p>
        <p>We noticed your account isn't verified yet. Please confirm your neural link to enable Hall of Legends participation:</p>
        <div className="py-4">
          <button id="verify-link" className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold">Verify Neural Link</button>
        </div>
      </div>
    );
  };

  const VerificationBadge = ({ verified, label, onAction }: { verified: boolean, label: string, onAction?: () => void }) => (
    <div className={`flex items-center gap-3 px-4 py-2 rounded-2xl border transition-all ${verified ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400 cursor-pointer hover:bg-rose-500/20'}`} onClick={!verified ? onAction : undefined}>
      <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
      {verified ? (
        <svg className="w-5 h-5 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
      ) : (
        <div className="flex items-center gap-2">
           <svg className="w-5 h-5 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
           <span className="text-[9px] underline">Verify via Gmail</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 h-screen flex flex-col animate-in fade-in duration-700">
      {showTutorial && <Onboarding userName={user.name} onComplete={completeTutorial} />}
      {activeWorksheet && <WorksheetView worksheet={activeWorksheet} onComplete={handleWorksheetComplete} onCancel={() => setActiveWorksheet(null)} />}
      
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-8">
        <div className="flex items-center gap-6">
          <div className="relative group cursor-pointer" onClick={() => setActiveTab('profile')}>
            <div className="w-20 h-20 rounded-[28px] bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center font-black text-3xl shadow-[0_0_30px_rgba(34,211,238,0.3)] relative border-2 border-white/20 overflow-hidden transition-transform hover:scale-105 active:scale-95">
              {user.profilePicture ? (
                <img src={user.profilePicture} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                user.name[0]
              )}
            </div>
          </div>
          <div>
            <h1 className="text-4xl font-black font-display tracking-tight text-white">{user.name}</h1>
            <div className="flex items-center gap-4 mt-2">
              <p className="text-cyan-400 font-bold text-[10px] uppercase tracking-[0.4em]">{getTitle(user.totalScore)}</p>
              <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
              <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.4em]">{user.totalScore.toLocaleString()} XP Units</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <nav className="glass p-1.5 rounded-[30px] flex gap-1">
            {(['missions', 'leaderboard', 'vault', 'profile'] as const).map(tab => (
              <button key={tab} onClick={() => { sounds.playClick(); setActiveTab(tab); }} className={`px-7 py-3 rounded-[24px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-white text-slate-950 shadow-2xl scale-105' : 'text-slate-400 hover:text-white'}`}>{tab}</button>
            ))}
          </nav>
          <button onClick={onLogout} className="px-6 py-3 glass hover:bg-rose-500/20 text-rose-400 transition-all rounded-[24px] text-[10px] font-black uppercase tracking-widest border-rose-500/20">Sign Off</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pb-20 pr-4">
        {activeTab === 'missions' && (
          <div className="space-y-10 animate-in slide-in-from-bottom-8">
            <div className="flex items-center gap-4 p-1.5 glass w-fit rounded-2xl border-white/10">
              <button onClick={() => setMissionSubTab('levels')} className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${missionSubTab === 'levels' ? 'bg-violet-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Active Missions</button>
              <button onClick={() => setMissionSubTab('worksheets')} className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${missionSubTab === 'worksheets' ? 'bg-cyan-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Diagnostic Link</button>
            </div>

            {missionSubTab === 'levels' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {levels.length === 0 ? (
                  <p className="col-span-full p-20 glass rounded-[40px] border-dashed border-2 border-white/5 text-center text-slate-500 uppercase font-black tracking-widest">No orbital paths available.</p>
                ) : levels.map(level => (
                  <div key={level.id} onClick={() => onStartLevel(level)} className="glass group relative rounded-[60px] p-12 transition-all duration-500 hover:-translate-y-4 cursor-pointer border-white/5 hover:border-violet-500/40 bg-slate-950/40 shadow-xl">
                    <div className="flex justify-between items-start mb-10">
                      <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${level.difficulty === 'Hard' ? 'text-rose-400 border-rose-500/30' : 'text-emerald-400 border-emerald-500/30'}`}>{level.difficulty} Difficulty</div>
                      {user.completedLevels.includes(level.id) && <div className="text-emerald-400 font-black text-[10px] uppercase flex items-center gap-1"><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg></div>}
                    </div>
                    <h3 className="text-3xl font-black mb-12 font-display leading-tight">{level.title}</h3>
                    <div className="w-full py-6 bg-white/5 group-hover:bg-violet-600 rounded-[30px] font-black text-[10px] uppercase tracking-[0.3em] text-center transition-all">Launch Mission</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {worksheets.length === 0 ? (
                  <div className="col-span-full h-80 glass rounded-[60px] border-dashed border-2 border-slate-800 flex flex-col items-center justify-center text-slate-600 font-black uppercase tracking-widest">No diagnostics queued.</div>
                ) : worksheets.map(w => (
                  <div key={w.id} onClick={() => setActiveWorksheet(w)} className="glass group rounded-[60px] p-12 transition-all duration-500 hover:-translate-y-3 cursor-pointer border-white/5 hover:border-cyan-500/40 bg-slate-950/40 shadow-xl">
                    <div className="flex justify-between mb-10">
                      <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Diagnostic Hub</span>
                      {user.completedWorksheets?.includes(w.id) && <span className="text-emerald-400 text-[10px] font-black">SYNCED</span>}
                    </div>
                    <h3 className="text-2xl font-black mb-12 font-display">{w.title}</h3>
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase">
                      <span>{w.questions.length} CALIBRATIONS</span>
                      <span className="group-hover:text-cyan-400 transition-colors tracking-widest">ACCESS LINK &rarr;</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div className="glass rounded-[60px] p-12 border-white/5 bg-slate-950/40 animate-in zoom-in shadow-2xl">
             <h2 className="text-4xl font-black font-display mb-10 tracking-tight text-white">Elite <span className="text-cyan-400">Navigators</span></h2>
             <div className="space-y-4">
               {leaderboard.length === 0 ? (
                 <p className="text-slate-500 text-center font-bold uppercase tracking-widest p-20">Scanning for signals...</p>
               ) : leaderboard.map((entry, idx) => (
                 <div key={entry.id} className={`p-8 rounded-[40px] flex items-center justify-between border transition-all ${entry.id === user.id ? 'bg-violet-600/10 border-violet-500 shadow-[0_0_30px_rgba(139,92,246,0.1)]' : 'bg-slate-900/40 border-white/5'}`}>
                   <div className="flex items-center gap-8">
                     <span className={`text-2xl font-black w-10 text-center ${idx < 3 ? 'text-amber-400' : 'text-slate-600'}`}>{(idx + 1).toString().padStart(2, '0')}</span>
                     <div className="w-16 h-16 rounded-[24px] bg-slate-800 flex items-center justify-center font-black text-xl text-slate-500 relative border border-white/10 overflow-hidden">
                       {entry.profilePicture ? <img src={entry.profilePicture} className="w-full h-full object-cover" /> : entry.name[0]}
                     </div>
                     <div>
                       <p className="font-black text-xl tracking-tight text-white">{entry.name} {entry.id === user.id && <span className="ml-3 text-[9px] bg-cyan-400 text-slate-950 px-2.5 py-1 rounded-lg tracking-widest font-black uppercase">Host</span>}</p>
                       <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-1">{getTitle(entry.totalScore)}</p>
                     </div>
                   </div>
                   <div className="text-right">
                     <p className="text-4xl font-black text-white tabular-nums tracking-tighter">{entry.totalScore.toLocaleString()}</p>
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mt-1">XP Units</p>
                   </div>
                 </div>
               ))}
             </div>
          </div>
        )}

        {activeTab === 'vault' && (
          <div className="animate-in slide-in-from-bottom-8">
            <h2 className="text-4xl font-black font-display mb-12 text-center uppercase tracking-tighter text-white">The <span className="text-violet-400">Vault</span></h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {availableBadges.map(badge => {
                const isEarned = user.badges.includes(badge.id);
                const isEquipped = user.equippedBadgeId === badge.id;
                return (
                  <div key={badge.id} onClick={() => isEarned && onEquipBadge(badge.id)} className={`p-10 rounded-[60px] border transition-all flex flex-col items-center text-center relative overflow-hidden group ${isEarned ? 'glass cursor-pointer hover:border-violet-400 hover:scale-105' : 'bg-slate-950/20 border-white/5 opacity-40 grayscale'} ${isEquipped ? 'ring-4 ring-violet-500/20 border-violet-400 shadow-2xl' : ''}`}>
                    <div className="text-7xl mb-8 transform transition-transform group-hover:scale-125 duration-500">{badge.icon}</div>
                    <h4 className="text-xl font-black mb-3 uppercase tracking-tight text-white">{badge.name}</h4>
                    <p className="text-xs text-slate-500 font-bold mb-8 leading-relaxed px-4">{badge.description}</p>
                    <div className={`mt-auto px-6 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest ${isEquipped ? 'bg-violet-600 text-white' : isEarned ? 'bg-violet-600/10 text-violet-400' : 'bg-slate-900 text-slate-600'}`}>{isEquipped ? 'ACTIVE' : isEarned ? 'EQUIP' : badge.criteria}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="max-w-6xl mx-auto w-full animate-in slide-in-from-bottom-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-4 space-y-10">
                <div className="glass rounded-[60px] p-12 flex flex-col items-center text-center border-white/10 shadow-3xl relative overflow-hidden bg-slate-950/60 backdrop-blur-3xl">
                   <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
                   <div className="relative mb-10 group">
                      <div className="w-40 h-40 rounded-[50px] bg-slate-900 flex items-center justify-center font-black text-6xl relative border-4 border-white/5 overflow-hidden transition-all group-hover:border-cyan-500/50">
                        {user.profilePicture ? <img src={user.profilePicture} className="w-full h-full object-cover" /> : user.name[0]}
                      </div>
                      <button onClick={() => fileInputRef.current?.click()} className="absolute -bottom-3 -right-3 w-14 h-14 bg-white text-slate-950 rounded-[20px] flex items-center justify-center shadow-3xl hover:scale-110 active:scale-95 transition-all z-20 border-4 border-slate-950"><svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg></button>
                      <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
                   </div>
                   <h3 className="text-3xl font-black font-display tracking-tighter text-white mb-2">{user.name}</h3>
                   <span className="px-5 py-2 rounded-full bg-cyan-400 text-slate-950 text-[9px] font-black uppercase tracking-widest mb-10 shadow-[0_0_15px_rgba(34,211,238,0.4)]">Certified Navigator</span>
                   <div className="w-full grid grid-cols-2 gap-4 pt-10 border-t border-white/5">
                      <div className="text-center p-6 bg-slate-900/40 rounded-3xl border border-white/5">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">XP Units</p>
                        <p className="text-sm font-black text-white">{user.totalScore}</p>
                      </div>
                      <div className="text-center p-6 bg-slate-900/40 rounded-3xl border border-white/5">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Sector ID</p>
                        <p className="text-sm font-black text-violet-400">{user.id}</p>
                      </div>
                   </div>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-10">
                <div className="glass rounded-[60px] p-12 border-white/10 shadow-3xl bg-slate-950/40">
                  <h4 className="text-2xl font-black font-display text-white mb-10 flex items-center gap-4">Security <span className="text-cyan-400">Node</span></h4>
                  <div className="space-y-6">
                    <div className="p-8 rounded-[40px] bg-slate-900/50 border border-white/5 flex flex-col md:flex-row items-center justify-between gap-8 group">
                       <div className="flex items-center gap-6">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${user.isEmailVerified ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400 animate-pulse'}`}>
                            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                          </div>
                          <div><p className="text-lg font-black text-white">{user.email}</p><p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Primary Transmission Channel</p></div>
                       </div>
                       <VerificationBadge verified={user.isEmailVerified} label="Neural Auth" onAction={handleManualVerificationRequest} />
                    </div>
                  </div>
                </div>

                {/* Performance Analytics Section */}
                <div className="glass rounded-[60px] p-12 border-white/10 shadow-3xl bg-slate-950/40">
                  <h4 className="text-2xl font-black font-display text-white mb-10">Neural <span className="text-violet-400">Analytics</span></h4>
                  <div className="space-y-6">
                    {Object.entries(user.topicStats).length === 0 ? (
                      <p className="text-center p-10 text-slate-500 uppercase font-black text-[9px] tracking-widest border-2 border-dashed border-white/5 rounded-[40px]">No field data recorded.</p>
                    ) : Object.entries(user.topicStats).map(([topic, stats]) => {
                      const acc = Math.round((stats.correct / (stats.attempted || 1)) * 100);
                      const comp = Math.round((stats.correct / (stats.totalAvailable || 1)) * 100);
                      return (
                        <div key={topic} className="p-8 rounded-[40px] bg-slate-900/40 border border-white/5">
                           <div className="flex justify-between items-center mb-6">
                             <h5 className="text-lg font-black text-white">{topic}</h5>
                             <span className="text-[9px] font-black text-emerald-400 uppercase bg-emerald-500/10 px-4 py-1.5 rounded-full">{acc}% Accuracy</span>
                           </div>
                           <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-cyan-400 to-violet-500" style={{ width: `${comp}%` }} />
                           </div>
                           <div className="flex justify-between mt-3">
                             <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Mastery Status</span>
                             <span className="text-[8px] font-black text-white uppercase tracking-widest">{comp}% Sync'd</span>
                           </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentPortal;

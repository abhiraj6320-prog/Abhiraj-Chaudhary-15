
import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import TeacherDashboard from './components/TeacherDashboard';
import ClimberGame from './components/Game/ClimberGame';
import AuthModal from './components/Auth/AuthModal';
import StudentPortal from './components/Student/StudentPortal';
import ExternalMailOverlay from './components/External/ExternalMailOverlay';
import { UserRole, GameLevel, Worksheet, User, Badge, Title } from './types';
import { sounds } from './services/soundService';

const DEFAULT_BADGES: Badge[] = [
  { id: 'first-ascent', name: 'First Ascent', icon: '🚀', description: 'Completed your first math mission.', criteria: 'Complete 1 Level', color: '#10b981' },
  { id: 'perfect-shield', name: 'Perfect Shield', icon: '🛡️', description: 'Completed a mission with 100% hull integrity.', criteria: 'No Mistakes in 1 Level', color: '#3b82f6' },
];

const DEFAULT_TITLES: Title[] = [
  { id: 'novice', name: 'Novice Voyager', minPoints: 0 },
  { id: 'elite', name: 'Elite Navigator', minPoints: 1000 },
  { id: 'sovereign', name: 'Celestial Sovereign', minPoints: 5000 },
];

const EXAMPLE_WORKSHEET: Worksheet = {
  id: 'ws-foundation',
  title: 'Galactic Foundation: Fractions',
  subject: 'Fractions',
  createdAt: Date.now(),
  questions: [
    { id: 'f1', question: 'Which is larger: 2/3 or 3/4?', options: ['2/3', '3/4', 'They are equal', 'None of the above'], correctAnswerIndex: 1, hint: 'Find a common denominator (12).', topic: 'Fractions' },
    { id: 'f2', question: 'Simplify 12/18 to its lowest terms.', options: ['6/9', '2/3', '3/4', '1/2'], correctAnswerIndex: 1, hint: 'What is the largest number that divides both 12 and 18?', topic: 'Fractions' },
    { id: 'f3', question: 'Calculate: 1/2 + 1/4', options: ['2/6', '3/4', '1/6', '1/2'], correctAnswerIndex: 1, hint: '1/2 is the same as 2/4.', topic: 'Fractions' }
  ]
};

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.NONE);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [levels, setLevels] = useState<GameLevel[]>([]);
  const [worksheets, setWorksheets] = useState<Worksheet[]>([EXAMPLE_WORKSHEET]);
  const [activeLevel, setActiveLevel] = useState<GameLevel | null>(null);
  const [badges, setBadges] = useState<Badge[]>(DEFAULT_BADGES);
  const [titles, setTitles] = useState<Title[]>(DEFAULT_TITLES);
  
  const [pendingEmail, setPendingEmail] = useState<{ subject: string; body: React.ReactNode } | null>(null);
  const [showExternalInbox, setShowExternalInbox] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    const savedLevels = localStorage.getItem('mathclimb_levels');
    if (savedLevels) setLevels(JSON.parse(savedLevels));

    const savedWorksheets = localStorage.getItem('mathclimb_worksheets');
    if (savedWorksheets) {
      const parsed = JSON.parse(savedWorksheets);
      setWorksheets(parsed.some((w: Worksheet) => w.id === EXAMPLE_WORKSHEET.id) ? parsed : [EXAMPLE_WORKSHEET, ...parsed]);
    }

    const savedBadges = localStorage.getItem('mathclimb_badges');
    if (savedBadges) setBadges(JSON.parse(savedBadges));

    const savedTitles = localStorage.getItem('mathclimb_titles');
    if (savedTitles) setTitles(JSON.parse(savedTitles));

    const savedUser = localStorage.getItem('mathclimb_session');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        if (user && user.id) setCurrentUser(user);
      } catch (e) {
        localStorage.removeItem('mathclimb_session');
      }
    }
  }, []);

  const triggerExternalEmail = (subject: string, body: React.ReactNode) => {
    setPendingEmail({ subject, body });
    setNotification(subject);
    sounds.playTwinkle();
    setTimeout(() => setNotification(null), 8000);
  };

  const handleLevelCreated = (newLevel: GameLevel) => {
    const updated = [...levels, newLevel];
    setLevels(updated);
    localStorage.setItem('mathclimb_levels', JSON.stringify(updated));
  };

  const handleWorksheetCreated = (newWorksheet: Worksheet) => {
    const updated = [...worksheets, newWorksheet];
    setWorksheets(updated);
    localStorage.setItem('mathclimb_worksheets', JSON.stringify(updated));
  };

  const handleUpdateUser = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('mathclimb_session', JSON.stringify(updatedUser));
    const allUsers: User[] = JSON.parse(localStorage.getItem('mathclimb_users') || '[]');
    const idx = allUsers.findIndex(u => u.id === updatedUser.id);
    if (idx > -1) {
      allUsers[idx] = updatedUser;
      localStorage.setItem('mathclimb_users', JSON.stringify(allUsers));
    }
  };

  const handleAddBadge = (badge: Badge) => {
    const updated = [...badges, badge];
    setBadges(updated);
    localStorage.setItem('mathclimb_badges', JSON.stringify(updated));
  };

  const handleAddTitle = (title: Title) => {
    const updated = [...titles, title];
    setTitles(updated);
    localStorage.setItem('mathclimb_titles', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden selection:bg-violet-500/30 relative">
      {/* Background and Notifications same as before */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 scale-105 animate-slow-zoom" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1464802686167-b939a6910659?q=80&w=2560&auto=format&fit=crop")' }} />
      </div>

      {notification && (
        <div onClick={() => setShowExternalInbox(true)} className="fixed top-6 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-sm glass rounded-3xl p-5 border-white/20 shadow-2xl cursor-pointer animate-in slide-in-from-top-full">
           <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg"><img src="https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg" className="w-6 h-6" alt="Gmail" /></div>
            <div className="flex-1"><p className="text-sm font-black text-white truncate">{notification}</p></div>
          </div>
        </div>
      )}

      {showExternalInbox && pendingEmail && (
        <ExternalMailOverlay email={pendingEmail} onClose={() => setShowExternalInbox(false)} onVerify={() => { if (currentUser) { handleUpdateUser({ ...currentUser, isEmailVerified: true }); setNotification(null); setPendingEmail(null); setShowExternalInbox(false); sounds.playHeal(); } }} />
      )}

      <div className="relative z-10 w-full h-full">
        {role === UserRole.NONE && !activeLevel && <LandingPage onSelectRole={(r) => { sounds.init(); setRole(r); setShowAuth(true); }} />}
        
        {role === UserRole.TEACHER && currentUser && !activeLevel && (
          <TeacherDashboard 
            user={currentUser} 
            onBack={() => setRole(UserRole.NONE)} 
            onLevelCreated={handleLevelCreated} 
            onWorksheetCreated={handleWorksheetCreated} 
            existingLevels={levels} 
            existingWorksheets={worksheets} 
            onUpdateUser={handleUpdateUser}
            badges={badges}
            onAddBadge={handleAddBadge}
            titles={titles}
            onAddTitle={handleAddTitle}
          />
        )}

        {role === UserRole.STUDENT && currentUser && !activeLevel && (
          <StudentPortal 
            user={currentUser} 
            levels={levels} 
            worksheets={worksheets} 
            onStartLevel={setActiveLevel} 
            onLogout={() => { setCurrentUser(null); setRole(UserRole.NONE); localStorage.removeItem('mathclimb_session'); }} 
            onBack={() => setRole(UserRole.NONE)} 
            onEquipBadge={(id) => handleUpdateUser({...currentUser, equippedBadgeId: id})} 
            onUpdateUser={handleUpdateUser}
            onTriggerExternalEmail={triggerExternalEmail}
            availableBadges={badges}
            availableTitles={titles}
          />
        )}

        {activeLevel && (
          <ClimberGame 
            level={activeLevel} 
            onExit={(score, stats) => { 
              if (currentUser) {
                const updatedStats = { ...currentUser.topicStats };
                if (stats) {
                  Object.entries(stats).forEach(([topic, s]: [string, any]) => {
                    updatedStats[topic] = {
                      attempted: (updatedStats[topic]?.attempted || 0) + s.attempted,
                      correct: (updatedStats[topic]?.correct || 0) + s.correct,
                      totalAvailable: (updatedStats[topic]?.totalAvailable || 0) + s.total
                    };
                  });
                }
                handleUpdateUser({
                  ...currentUser, 
                  totalScore: currentUser.totalScore + (score || 0), 
                  completedLevels: [...currentUser.completedLevels, activeLevel.id],
                  topicStats: updatedStats
                });
              }
              setActiveLevel(null); 
            }} 
          />
        )}

        {showAuth && (
          <AuthModal 
            role={role} 
            onClose={() => { setShowAuth(false); if (!currentUser) setRole(UserRole.NONE); }} 
            onSuccess={(u) => { handleUpdateUser(u); setRole(u.role); setShowAuth(false); }} 
            onTriggerExternalEmail={triggerExternalEmail}
          />
        )}
      </div>
    </div>
  );
};

export default App;

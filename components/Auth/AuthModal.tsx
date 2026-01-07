
import React, { useState } from 'react';
import { User, UserRole } from '../../types';
import { sounds } from '../../services/soundService';

interface AuthModalProps {
  role: UserRole;
  onClose: () => void;
  onSuccess: (user: User) => void;
  onTriggerExternalEmail: (subject: string, body: React.ReactNode) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ role, onClose, onSuccess, onTriggerExternalEmail }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<User['gender']>('Prefer not to say');
  const [error, setError] = useState('');
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    sounds.playBoost();

    const allUsers: User[] = JSON.parse(localStorage.getItem('mathclimb_users') || '[]');

    if (isLogin) {
      const user = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (!user) {
        setError("Transponder signal not found. Please initialize a new account!");
        return;
      }

      if (user.role !== role) {
        setError(`Access Denied. This account is registered as a ${user.role === UserRole.TEACHER ? 'Fleet Architect' : 'Navigator'}.`);
        return;
      }

      onSuccess(user);
    } else {
      if (allUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        setError("Email already registered in the Academy database.");
        return;
      }

      const newUser: User = {
        id: Math.random().toString(36).substr(2, 6).toUpperCase(),
        name: name || (role === UserRole.TEACHER ? 'Fleet Architect' : 'Cosmic Navigator'),
        email: email.toLowerCase(),
        phoneNumber: phone,
        gender: gender,
        isEmailVerified: false, 
        isPhoneVerified: false,
        totalScore: 0,
        badges: [],
        completedLevels: [],
        completedWorksheets: [],
        role: role,
        isFirstTime: true,
        profilePicture: undefined,
        topicStats: {}
      };
      
      allUsers.push(newUser);
      localStorage.setItem('mathclimb_users', JSON.stringify(allUsers));
      
      onTriggerExternalEmail(
        "Action Required: Verify Your MathClimb Academy Account",
        <div className="space-y-4">
          <p>Hi {newUser.name},</p>
          <p>Welcome to the Academy. To complete your enrollment, please verify your neural link below:</p>
          <div className="py-4">
            <button id="verify-link" className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold">Verify Neural Link</button>
          </div>
          <p className="text-xs text-gray-500">If you didn't sign up for MathClimb, you can ignore this email.</p>
        </div>
      );

      setIsSent(true);
      setTimeout(() => {
        onSuccess(newUser);
      }, 3000);
    }
  };

  if (isSent) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95 backdrop-blur-3xl animate-in fade-in duration-300">
        <div className="text-center space-y-6">
          <div className="w-24 h-24 bg-cyan-500/20 rounded-full flex items-center justify-center mx-auto border border-cyan-500/30 animate-pulse">
            <svg className="w-12 h-12 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-3xl font-black font-display text-white">Transmission Sent</h2>
          <p className="text-slate-400 max-w-sm uppercase tracking-widest text-[10px] font-bold">A verification message was sent to <br/><span className="text-cyan-400">{email}</span>. <br/> Check your Gmail notification at the top of the screen.</p>
        </div>
      </div>
    );
  }

  const title = isLogin ? 'Neural Link Login' : 'New Enrollment';
  const roleName = role === UserRole.TEACHER ? 'Fleet Architect' : 'Cosmic Navigator';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 backdrop-blur-2xl animate-in fade-in duration-300 p-4">
      <div className="w-full max-w-lg glass rounded-[50px] p-8 md:p-12 border-white/10 shadow-[0_0_80px_rgba(0,0,0,0.5)] relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8">
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="mb-10 text-center">
          <h2 className="text-4xl font-black font-display mb-2 tracking-tight text-white">{title}</h2>
          <p className="text-cyan-400 text-[10px] font-black uppercase tracking-[0.4em]">Protocol: {roleName}</p>
        </div>

        {error && (
          <div className="mb-8 p-5 bg-rose-500/10 border border-rose-500/30 rounded-3xl text-rose-400 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-2 tracking-widest">Identification Name</label>
                <input required type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 focus:outline-none focus:border-cyan-500 transition-all text-sm font-bold" placeholder="Commander Nova" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-2 tracking-widest">Gender Orientation</label>
                <select value={gender} onChange={(e) => setGender(e.target.value as any)} className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 focus:outline-none focus:border-cyan-500 transition-all text-sm font-bold appearance-none">
                  <option>Male</option>
                  <option>Female</option>
                  <option>Non-binary</option>
                  <option>Other</option>
                  <option>Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-2 tracking-widest">Mobile Link</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 focus:outline-none focus:border-cyan-500 transition-all text-sm font-bold" placeholder="+1-XXX-XXX" />
              </div>
            </div>
          )}
          
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-2 tracking-widest">Universal Email</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 focus:outline-none focus:border-cyan-500 transition-all text-sm font-bold" placeholder="explorer@academy.io" />
          </div>
          
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-2 tracking-widest">Encryption Key</label>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 focus:outline-none focus:border-cyan-500 transition-all text-sm font-bold" placeholder="••••••••" />
          </div>

          <button type="submit" className="w-full py-6 bg-gradient-to-r from-cyan-600 to-violet-600 rounded-3xl font-black uppercase tracking-[0.2em] hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-violet-950/50 text-xs mt-4">
            {isLogin ? 'Initiate Link' : 'Secure Enrollment'}
          </button>
        </form>

        <p className="mt-10 text-center text-xs font-bold text-slate-500 uppercase tracking-widest">
          {isLogin ? "Neural interface missing?" : "Access key found?"}
          <button type="button" onClick={() => { setError(''); setIsLogin(!isLogin); }} className="ml-3 text-cyan-400 hover:text-white transition-colors underline underline-offset-8">
            {isLogin ? 'Apply Now' : 'Sync Portal'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthModal;

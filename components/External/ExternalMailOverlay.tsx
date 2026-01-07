
import React, { useEffect } from 'react';

interface ExternalMailOverlayProps {
  email: { subject: string; body: React.ReactNode };
  onClose: () => void;
  onVerify: () => void;
}

const ExternalMailOverlay: React.FC<ExternalMailOverlayProps> = ({ email, onClose, onVerify }) => {
  useEffect(() => {
    // Detect clicks on the simulated verify button inside the injected body
    const handleInjectedClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.id === 'verify-link' || target.closest('#verify-link'))) {
        onVerify();
      }
    };
    document.addEventListener('click', handleInjectedClick);
    return () => document.removeEventListener('click', handleInjectedClick);
  }, [onVerify]);

  return (
    <div className="fixed inset-0 z-[2000] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
      {/* Device Frame */}
      <div className="relative w-full max-w-[400px] h-[85vh] bg-[#121212] rounded-[60px] border-[8px] border-[#222] shadow-[0_0_100px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden">
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-8 bg-[#222] rounded-b-3xl z-10" />
        
        {/* Status Bar */}
        <div className="h-10 flex justify-between items-center px-10 pt-4 text-xs font-bold text-white/90">
          <span>9:41</span>
          <div className="flex gap-2">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 20.67l8.2-10.27a1 1 0 00-.06-1.32l-.04-.04a11 11 0 00-16.2 0l-.04.04a1 1 0 00-.06 1.32l8.2 10.27a1 1 0 001.54 0z"/></svg>
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M15.67 4H14V2h-4v2H8.33A1.33 1.33 0 007 5.33v15.34C7 21.4 7.6 22 8.33 22h7.34c.73 0 1.33-.6 1.33-1.33V5.33A1.33 1.33 0 0015.67 4z"/></svg>
          </div>
        </div>

        {/* Mock Gmail UI */}
        <div className="flex-1 bg-white text-gray-900 flex flex-col overflow-hidden">
          <header className="px-6 py-4 border-b flex items-center gap-4">
            <button onClick={onClose} className="p-2 -ml-2 text-gray-600">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <h1 className="text-xl font-bold flex-1 truncate">{email.subject}</h1>
            <div className="flex gap-3 text-gray-400">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </div>
          </header>

          <div className="p-6 overflow-y-auto">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold">A</div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <span className="font-bold truncate">Academy Command</span>
                  <span className="text-xs text-gray-500">9:41 AM</span>
                </div>
                <div className="text-xs text-gray-500 truncate">to me</div>
              </div>
            </div>

            <div className="text-gray-800 leading-relaxed text-sm">
              {email.body}
            </div>

            <div className="mt-12 border-t pt-8 flex gap-3 text-xs font-bold text-gray-500">
              <button className="flex-1 py-3 border rounded-full text-center">Reply</button>
              <button className="flex-1 py-3 border rounded-full text-center">Forward</button>
            </div>
          </div>
        </div>

        {/* Navigation Bar */}
        <div className="h-20 bg-gray-50 border-t flex items-center justify-around text-gray-400">
          <div className="flex flex-col items-center gap-1 text-red-600">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
            <span className="text-[10px] font-bold">Mail</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
            <span className="text-[10px] font-bold">Meet</span>
          </div>
        </div>

        {/* Indicator */}
        <div className="h-6 bg-gray-50 flex items-center justify-center">
          <div className="w-32 h-1 bg-gray-300 rounded-full" />
        </div>
      </div>

      <div className="absolute inset-0 z-[-1]" onClick={onClose} />
    </div>
  );
};

export default ExternalMailOverlay;

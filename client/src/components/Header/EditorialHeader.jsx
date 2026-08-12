import React from 'react';
import { Cpu, Headset, UserCheck, LogIn, Activity } from 'lucide-react';

export function EditorialHeader({ 
  isVoiceToVoiceActive, 
  onToggleVoiceToVoice, 
  user, 
  onOpenAuth 
}) {
  return (
    <header className="h-16 border-b border-white/10 tactile-panel px-6 flex items-center justify-between z-30 relative">
      
      {/* Brand Identity */}
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF5B22] to-[#FF8C38] p-[1px] shadow-amber-glow">
          <div className="w-full h-full rounded-xl bg-[#11131C] flex items-center justify-center">
            <Cpu className="w-4 h-4 text-[#FF5B22]" />
          </div>
        </div>
        <div>
          <h1 className="text-sm font-bold font-syne tracking-tight text-white flex items-center space-x-2">
            <span>AURA / OS.26</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FF5B22]/15 text-[#FF5B22] border border-[#FF5B22]/30 font-mono">
              MULTIMODAL
            </span>
          </h1>
          <p className="text-[11px] text-[#8E93A4]">Agency-Grade Assistant • Voice VAD & Vision Engine</p>
        </div>
      </div>

      {/* Header Tools */}
      <div className="flex items-center space-x-3">
        
        {/* Voice-to-Voice HUD Launcher */}
        <button
          onClick={onToggleVoiceToVoice}
          className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
            isVoiceToVoiceActive
              ? 'bg-[#FF5B22]/20 border-[#FF5B22] text-[#FF5B22] shadow-amber-glow animate-pulse'
              : 'bg-white/5 border-white/10 text-[#8E93A4] hover:text-white hover:border-white/20'
          }`}
        >
          <Headset className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {isVoiceToVoiceActive ? 'Voice-to-Voice Active' : 'Hands-Free V2V'}
          </span>
        </button>

        {/* Status Indicator */}
        <div className="hidden md:flex items-center space-x-2 px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs text-[#8E93A4]">
          <Activity className="w-3.5 h-3.5 text-[#00D26A]" />
          <span className="font-mono text-[11px] text-[#00D26A]">Gemini Flash</span>
        </div>

        {/* Optional Auth Trigger */}
        <button
          onClick={onOpenAuth}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-medium transition-all"
        >
          {user && !user.isGuest ? (
            <>
              <UserCheck className="w-3.5 h-3.5 text-[#00D26A]" />
              <span className="font-semibold text-white">{user.username}</span>
            </>
          ) : (
            <>
              <LogIn className="w-3.5 h-3.5 text-[#FF5B22]" />
              <span>Login / Register</span>
            </>
          )}
        </button>

      </div>

    </header>
  );
}

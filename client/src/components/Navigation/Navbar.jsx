import React from 'react';
import { Menu, UserCheck, LogIn, Headset, Sparkles, LogOut } from 'lucide-react';

export function Navbar({
  onToggleSidebar,
  isVoiceToVoiceActive,
  onToggleVoiceToVoice,
  user,
  onOpenAuth,
  onLogOut
}) {
  return (
    <header className="h-14 border-b border-white/10 bg-[#1A1A1A] px-3 sm:px-4 flex items-center justify-between z-30 relative lg:pl-64">

      {/* Left Brand Identity & Mobile Hamburger Menu */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors lg:hidden"
          title="Open Conversation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-full bg-[#10A37F] flex items-center justify-center font-bold text-white shadow-md flex-shrink-0">
            <Sparkles className="w-3.5 h-3.5 fill-white text-white" />
          </div>
          <span className="font-bold text-sm text-white tracking-tight hidden sm:inline">
            Aura AI
          </span>
        </div>
      </div>

      {/* Right Voice & Auth Actions */}
      <div className="flex items-center space-x-2 sm:space-x-2.5">

        {/* Voice-to-Voice Mode Launcher */}
        <button
          onClick={onToggleVoiceToVoice}
          className={`flex items-center space-x-1.5 sm:space-x-2 px-2.5 sm:px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all ${isVoiceToVoiceActive
              ? 'bg-emerald-600/30 border-emerald-500 text-emerald-400 shadow-md animate-pulse'
              : 'bg-emerald-950/60 border-emerald-500/50 text-emerald-400 hover:bg-emerald-900/60'
            }`}
        >
          <Headset className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span className="truncate">
            {isVoiceToVoiceActive ? '🟢 Voice Active' : '🎙️ Voice Mode'}
          </span>
        </button>

        {/* Auth Profile / Logout Button */}
        {user && !user.isGuest ? (
          <div className="flex items-center space-x-1.5">
            <div className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-zinc-800 border border-white/10 text-xs font-medium text-white max-w-[120px] sm:max-w-[180px] truncate">
              <UserCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span className="font-semibold truncate">{user.username || user.email?.split('@')[0]}</span>
            </div>
            <button
              onClick={onLogOut}
              className="p-2 rounded-xl bg-zinc-800 hover:bg-rose-500/20 hover:text-rose-400 border border-white/10 text-zinc-400 transition-colors"
              title="Log Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-xs font-medium text-white transition-colors"
          >
            <LogIn className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            <span>Login</span>
          </button>
        )}

      </div>

    </header>
  );
}

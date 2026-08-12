import React, { useState } from 'react';
import { Plus, MessageSquare, Trash2, X, Sparkles, Search, LogIn, LogOut, Lock, UserCheck, Mic, Eye, Cpu } from 'lucide-react';

export function Sidebar({ 
  isOpen, 
  onClose, 
  sessions, 
  activeSessionId, 
  onSelectSession, 
  onNewSession, 
  onDeleteSession,
  token,
  user,
  onOpenAuth,
  onLogout
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSessions = sessions.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose} 
          className="fixed inset-0 bg-black/70 z-40 lg:hidden"
        />
      )}

      <aside className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#171717] border-r border-white/10 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        
        {/* Top Header: New Chat & Mobile Close */}
        <div className="p-3 border-b border-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <button
              onClick={() => { onNewSession(); if (onClose) onClose(); }}
              className="flex-1 flex items-center justify-between px-3 py-2 rounded-xl border border-white/20 hover:bg-white/10 text-white text-xs font-semibold transition-all shadow-sm"
            >
              <div className="flex items-center space-x-2">
                <Plus className="w-4 h-4 text-emerald-400" />
                <span>New chat</span>
              </div>
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            </button>

            <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white lg:hidden">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search Bar (Only when logged in) */}
          {token && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-800/60 border border-white/5 text-white placeholder-zinc-500 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
          )}
        </div>

        {/* Sessions History List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin">
          
          {!token ? (
            <div className="p-4 text-center text-xs text-zinc-500 border border-dashed border-white/5 rounded-xl my-2">
              No recent conversations.
            </div>
          ) : (
            /* Authenticated User Saved Threads */
            <>
              <div className="px-2 py-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                Saved Conversations
              </div>

              {filteredSessions.length === 0 ? (
                <div className="p-4 text-center text-xs text-zinc-500 border border-dashed border-white/10 rounded-xl">
                  No saved threads yet. Start a new chat!
                </div>
              ) : (
                filteredSessions.map(s => {
                  const isActive = s.id === activeSessionId || s._id === activeSessionId;
                  return (
                    <div
                      key={s.id || s._id}
                      onClick={() => { onSelectSession(s.id || s._id); if (onClose) onClose(); }}
                      className={`group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer text-xs transition-colors ${
                        isActive 
                          ? 'bg-zinc-800 text-white font-medium' 
                          : 'text-[#E3E3E3] hover:text-white hover:bg-zinc-800/60'
                      }`}
                    >
                      <div className="flex items-center space-x-2 truncate pr-2">
                        <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-emerald-400' : 'text-zinc-500'}`} />
                        <span className="truncate">{s.title}</span>
                      </div>

                      <button
                        onClick={(e) => { e.stopPropagation(); onDeleteSession(s.id || s._id); }}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-rose-400 text-zinc-500 transition-opacity"
                        title="Delete chat thread"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </>
          )}

        </div>

        {/* Bottom Sidebar User Profile & Sign Out Footer */}
        {token && user && (
          <div className="p-3 border-t border-white/10 bg-zinc-900/60 flex items-center justify-between">
            <div className="flex items-center space-x-2.5 truncate pr-2">
              <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold text-xs">
                {(user.username || user.email || 'U')[0].toUpperCase()}
              </div>
              <div className="truncate">
                <p className="text-xs font-bold text-white truncate">{user.username || 'User'}</p>
                <p className="text-[10px] text-zinc-400 truncate">{user.email || 'Logged In'}</p>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}

      </aside>
    </>
  );
}

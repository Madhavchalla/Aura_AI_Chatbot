import React from 'react';
import { X } from 'lucide-react';

export function VoiceBanner({ 
  isActive, 
  isListening, 
  isSpeakingAI, 
  onClose 
}) {
  if (!isActive) return null;

  let statusText = '🟢 Voice-to-Voice Active: Listening for user speech...';
  let subText = 'Speak naturally. A 1.0s silence pause automatically triggers the AI response.';

  if (isSpeakingAI) {
    statusText = '🔊 Aura AI Speaking...';
    subText = 'Microphone will automatically reactivate after speech finishes.';
  } else if (!isListening) {
    statusText = '⚡ Processing response...';
    subText = 'Generating AI response...';
  }

  return (
    <div className="bg-emerald-950/60 border-b border-emerald-500/40 px-4 sm:px-6 py-2 flex items-center justify-between z-20 text-xs lg:pl-64">
      <div className="flex items-center space-x-3 truncate pr-2">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping flex-shrink-0" />
        <div className="truncate">
          <span className="font-bold text-white truncate block">{statusText}</span>
          <p className="text-[11px] text-zinc-400 truncate">{subText}</p>
        </div>
      </div>

      <button
        onClick={onClose}
        className="flex-shrink-0 flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white text-xs transition-colors"
      >
        <X className="w-3.5 h-3.5" />
        <span>Exit V2V</span>
      </button>
    </div>
  );
}

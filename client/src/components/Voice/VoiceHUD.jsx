import React from 'react';
import { Headset, X } from 'lucide-react';

export function VoiceHUD({
  isActive,
  isListening,
  isSpeakingAI,
  onClose
}) {
  if (!isActive) return null;

  let statusText = '🟢 Voice-to-Voice Active: Listening for user speech...';
  let subText = 'Speak naturally. A 1.2s silence pause automatically triggers the AI response.';

  if (isSpeakingAI) {
    statusText = '🔊 Aura AI Speaking...';
    subText = 'Microphone will automatically reactivate after speech finishes.';
  } else if (!isListening) {
    statusText = '⚡ Processing response...';
    subText = 'Generating AI response...';
  }

  return (
    <div className="glass-panel border-b border-[#FF5B22]/30 px-6 py-2.5 flex items-center justify-between z-20 bg-[#FF5B22]/10 text-xs">
      <div className="flex items-center space-x-3">
        <div className="relative flex items-center justify-center">
          <span className="w-3 h-3 rounded-full bg-[#FF5B22] animate-ping" />
        </div>
        <div>
          <span className="font-bold font-syne text-white">{statusText}</span>
          <p className="text-[11px] text-[#8E93A4]">{subText}</p>
        </div>
      </div>

      <button
        onClick={onClose}
        className="flex items-center space-x-1 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[#8E93A4] hover:text-white text-xs transition-colors"
      >
        <X className="w-3.5 h-3.5" />
        <span>Exit V2V</span>
      </button>
    </div>
  );
}

import React from 'react';
import { Headset, Image as ImageIcon, Sparkles, Code2, Zap, HelpCircle } from 'lucide-react';

export function ControlHub({ 
  isVoiceToVoiceActive, 
  isListening, 
  isSpeakingAI, 
  attachedImageFile, 
  onRemoveImage, 
  onSelectPrompt 
}) {
  return (
    <aside className="w-80 border-r border-white/10 tactile-panel hidden lg:flex flex-col justify-between p-5 space-y-6 z-20">
      
      {/* Top Section: Voice VAD Status & Active Image Dropzone */}
      <div className="space-y-5">
        
        {/* Voice VAD Telemetry Status Card */}
        <div className="p-4 rounded-2xl tactile-card space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs font-syne font-bold uppercase tracking-wider text-[#FF5B22]">
              <Headset className="w-4 h-4 animate-pulse" />
              <span>Voice VAD Engine</span>
            </div>
            <span className={`w-2 h-2 rounded-full ${
              isSpeakingAI 
                ? 'bg-[#00E5FF] animate-ping' 
                : isListening 
                ? 'bg-[#FF5B22] animate-pulse' 
                : 'bg-white/20'
            }`} />
          </div>

          <p className="text-xs text-[#8E93A4] leading-relaxed">
            {isSpeakingAI 
              ? '🔊 Aura AI Speaking... Mic will auto-reactivate when speech ends.' 
              : isListening 
              ? '🟢 Listening... 1.2s silence pause auto-triggers response.' 
              : 'Standby. Click Mic or activate Voice-to-Voice mode.'}
          </p>
        </div>

        {/* Attached Image Status */}
        {attachedImageFile && (
          <div className="p-3 rounded-2xl bg-[#FF5B22]/10 border border-[#FF5B22]/30 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2.5 truncate pr-2">
              <ImageIcon className="w-4 h-4 text-[#FF5B22] flex-shrink-0" />
              <span className="truncate font-semibold text-white">{attachedImageFile.name}</span>
            </div>
            <button
              onClick={onRemoveImage}
              className="text-[11px] text-[#FF5B22] hover:underline flex-shrink-0"
            >
              Remove
            </button>
          </div>
        )}

        {/* Prompt Templates */}
        <div className="space-y-2 pt-2">
          <div className="text-[11px] font-syne font-bold uppercase tracking-wider text-[#8E93A4] px-1">
            Featured Prompts
          </div>

          {[
            {
              icon: Code2,
              title: 'Analyze React Architecture',
              prompt: 'Review component patterns for performance bottlenecks and memory leaks.',
            },
            {
              icon: Zap,
              title: 'Multimodal Vision Check',
              prompt: 'Explain what structural components and UI elements are in the uploaded image.',
            },
            {
              icon: HelpCircle,
              title: 'ELI5 Quantum Computing',
              prompt: 'Explain the principles of quantum superposition and qubits simply.',
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                onClick={() => onSelectPrompt(item.prompt)}
                className="w-full text-left p-3 rounded-xl tactile-card hover:border-[#FF5B22]/50 transition-all group cursor-pointer space-y-1"
              >
                <div className="flex items-center space-x-2 text-xs font-semibold text-white group-hover:text-[#FF5B22] transition-colors">
                  <Icon className="w-3.5 h-3.5 text-[#FF5B22]" />
                  <span>{item.title}</span>
                </div>
                <p className="text-[11px] text-[#8E93A4] line-clamp-2 leading-relaxed font-sans">
                  {item.prompt}
                </p>
              </button>
            );
          })}
        </div>

      </div>

      {/* Bottom Telemetry Footer */}
      <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1.5 text-[11px] text-[#8E93A4]">
        <div className="flex justify-between font-mono">
          <span>Engine Status:</span>
          <span className="text-[#00D26A]">Connected</span>
        </div>
        <div className="flex justify-between font-mono">
          <span>VAD Pause Threshold:</span>
          <span className="text-[#FF5B22]">1.2s</span>
        </div>
      </div>

    </aside>
  );
}

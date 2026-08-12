import React from 'react';
import { Mic, MicOff, Volume2, Radio, Sparkles, X, ShieldAlert, Square, Loader2 } from 'lucide-react';

export function RightVoicePanel({
  isVoiceToVoiceActive,
  onToggleVoiceToVoice,
  voiceState = 'idle', // idle | listening | processing | speaking | error
  isListening,
  isSpeakingAI,
  isProcessing,
  errorMessage,
  onStopSpeaking,
  onToggleListening
}) {
  return (
    <>
      {/* 1. Mobile & Tablet Floating HUD Banner (Screen Width < 1280px) */}
      {isVoiceToVoiceActive && (
        <div className="xl:hidden fixed top-14 left-0 right-0 z-30 bg-[#12131A]/95 border-b border-emerald-500/30 backdrop-blur-md p-3 px-4 flex items-center justify-between shadow-2xl transition-all lg:pl-64">
          <div className="flex items-center space-x-3 truncate">
            {/* Pulsing Voice Indicator Orb */}
            <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
              isSpeakingAI 
                ? 'bg-amber-500/20 border border-amber-500/50 text-amber-400 animate-bounce' 
                : isListening 
                  ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 animate-pulse' 
                  : 'bg-purple-500/20 border border-purple-500/50 text-purple-400'
            }`}>
              {isSpeakingAI ? (
                <Volume2 className="w-4 h-4 text-amber-400" />
              ) : isListening ? (
                <Mic className="w-4 h-4 text-emerald-400" />
              ) : (
                <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
              )}
            </div>

            <div className="truncate">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-white truncate">
                  {isSpeakingAI ? 'Aura AI Speaking' : isListening ? 'Listening...' : 'Processing...'}
                </span>
                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  LIVE
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 truncate">
                {isSpeakingAI ? 'Synthesizing voice response...' : 'Speak into your mic. Pause auto-sends.'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 flex-shrink-0">
            <button
              onClick={onToggleListening}
              className={`p-2 rounded-lg border text-xs font-medium transition-colors ${
                isListening ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-zinc-800 border-white/10 text-zinc-400'
              }`}
              title={isListening ? 'Mute Mic' : 'Unmute Mic'}
            >
              {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>

            <button
              onClick={onToggleVoiceToVoice}
              className="p-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-400 text-xs transition-colors"
              title="Close Voice Mode"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. Desktop Right Panel Column (Screen Width >= 1280px) */}
      <aside className="hidden xl:flex w-72 bg-[#12131A] border-l border-white/10 flex-col h-full z-20 transition-all flex-shrink-0">

        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Radio className={`w-4 h-4 ${isVoiceToVoiceActive ? 'text-emerald-400 animate-pulse' : 'text-zinc-500'}`} />
            <span className="text-xs font-bold text-white tracking-wide uppercase">Voice-to-Voice AI</span>
          </div>
          <div className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${isVoiceToVoiceActive ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-zinc-800 text-zinc-400'
            }`}>
            {isVoiceToVoiceActive ? 'ACTIVE' : 'OFFLINE'}
          </div>
        </div>

        {/* Main HUD Audio Visualizer Circle */}
        <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-6 text-center">

          {/* Animated Audio Orb */}
          <div className="relative flex items-center justify-center">
            {isVoiceToVoiceActive && (
              <>
                <div className={`absolute inset-0 rounded-full blur-xl transition-all duration-300 ${isSpeakingAI
                    ? 'bg-amber-500/30 scale-150 animate-ping'
                    : isListening
                      ? 'bg-emerald-500/30 scale-125 animate-pulse'
                      : isProcessing
                        ? 'bg-purple-500/30 scale-125 animate-pulse'
                        : 'bg-emerald-500/10'
                  }`} />
                <div className={`absolute -inset-4 rounded-full border border-dashed transition-all duration-500 ${isSpeakingAI
                    ? 'border-amber-400/50 animate-spin-slow'
                    : isListening
                      ? 'border-emerald-400/50 animate-pulse'
                      : isProcessing
                        ? 'border-purple-400/50 animate-spin'
                        : 'border-white/10'
                  }`} />
              </>
            )}

            <div className={`w-28 h-28 rounded-full flex flex-col items-center justify-center border shadow-2xl transition-all ${voiceState === 'error'
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-400'
                : isSpeakingAI
                  ? 'bg-gradient-to-br from-amber-500/20 to-amber-700/20 border-amber-500/50 text-amber-300'
                  : isListening
                    ? 'bg-gradient-to-br from-emerald-500/20 to-emerald-700/20 border-emerald-500/50 text-emerald-300'
                    : isProcessing
                      ? 'bg-gradient-to-br from-purple-500/20 to-purple-700/20 border-purple-500/50 text-purple-300'
                      : isVoiceToVoiceActive
                        ? 'bg-zinc-800/80 border-emerald-500/30 text-emerald-400'
                        : 'bg-zinc-900 border-white/10 text-zinc-600'
              }`}>
              {voiceState === 'error' ? (
                <ShieldAlert className="w-10 h-10 text-rose-400 animate-pulse" />
              ) : isSpeakingAI ? (
                <Volume2 className="w-10 h-10 animate-bounce text-amber-400" />
              ) : isListening ? (
                <Mic className="w-10 h-10 animate-pulse text-emerald-400" />
              ) : isProcessing ? (
                <Loader2 className="w-10 h-10 animate-spin text-purple-400" />
              ) : isVoiceToVoiceActive ? (
                <Sparkles className="w-10 h-10 text-emerald-400" />
              ) : (
                <MicOff className="w-10 h-10 text-zinc-600" />
              )}
            </div>
          </div>

          {/* Live Status Description */}
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-white">
              {voiceState === 'error'
                ? 'Voice Error'
                : isSpeakingAI
                  ? 'Aura AI Speaking'
                  : isListening
                    ? 'Listening to Microphone'
                    : isProcessing
                      ? 'Processing Response...'
                      : isVoiceToVoiceActive
                        ? 'Voice Mode Ready'
                        : 'Voice Engine Disabled'}
            </h4>

            <p className="text-xs text-zinc-400 max-w-[200px] leading-relaxed">
              {errorMessage ? (
                <span className="text-rose-400 font-medium">{errorMessage}</span>
              ) : isSpeakingAI ? (
                'Synthesizing voice audio response...'
              ) : isListening ? (
                'Speak naturally into your microphone.'
              ) : isProcessing ? (
                'Generating response via Aura AI...'
              ) : isVoiceToVoiceActive ? (
                'Conversational voice mode is live.'
              ) : (
                'Activate voice mode to talk with Aura AI.'
              )}
            </p>
          </div>

          {/* Start / Stop Voice Mode Toggle Button */}
          <button
            onClick={onToggleVoiceToVoice}
            className={`w-full py-3 px-4 rounded-xl text-xs font-bold shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer ${isVoiceToVoiceActive
                ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/40'
              }`}
          >
            {isVoiceToVoiceActive ? (
              <>
                <X className="w-4 h-4" />
                <span>Disable Voice Mode</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>Enable Voice Mode</span>
              </>
            )}
          </button>

          {/* Secondary Mic Control Actions */}
          {isVoiceToVoiceActive && (
            <div className="grid grid-cols-2 gap-2 w-full pt-2">
              <button
                onClick={onToggleListening}
                className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors flex items-center justify-center space-x-1.5 ${isListening
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-zinc-800/60 border-white/10 text-zinc-400 hover:text-white'
                  }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>{isListening ? 'Mute' : 'Push-to-Talk'}</span>
              </button>

              <button
                onClick={onStopSpeaking}
                className="py-2 px-3 rounded-lg bg-zinc-800/60 hover:bg-zinc-800 border border-white/10 text-xs font-medium text-zinc-400 hover:text-white transition-colors flex items-center justify-center space-x-1.5"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Stop AI</span>
              </button>
            </div>
          )}

        </div>

        {/* Footer Info Box */}
        <div className="p-4 border-t border-white/10 bg-zinc-900/60 text-[11px] text-zinc-400 space-y-1">
          <div className="flex items-center space-x-1 text-zinc-300 font-semibold">
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span>Real-time Voice Features:</span>
          </div>
          <p className="text-zinc-500 leading-normal">
            Speech recognition (STT) + Web Speech Synthesis (TTS) for natural full-duplex conversations.
          </p>
        </div>

      </aside>
    </>
  );
}

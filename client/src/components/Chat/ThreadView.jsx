import React, { useRef, useEffect } from 'react';
import { Bot, Headset, Sparkles, Image as ImageIcon } from 'lucide-react';
import { MessageBubble } from './MessageBubble';

export function ThreadView({ 
  messages, 
  isLoading, 
  onSelectPrompt, 
  onSpeakMessage, 
  onTransformMessage 
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 max-w-4xl w-full mx-auto z-10 scrollbar-thin">
      
      {/* Empty Welcome Screen */}
      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
          
          <div className="relative flex items-center justify-center w-24 h-24">
            <div className="absolute inset-0 rounded-full border border-[#FF5B22]/40 animate-ping opacity-30" />
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FF5B22] to-[#FF8C38] p-[1px] shadow-amber-glow flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-[#11131C] flex items-center justify-center">
                <Bot className="w-10 h-10 text-[#FF5B22]" />
              </div>
            </div>
          </div>

          <div className="space-y-2 max-w-md">
            <h2 className="text-2xl font-bold font-syne text-white tracking-tight">
              Multimodal Voice & Vision Engine
            </h2>
            <p className="text-xs text-[#8E93A4] leading-relaxed">
              No registration mandatory. Speak naturally with 1.2s silence VAD pause detection, or attach an image to analyze charts and screenshots.
            </p>
          </div>

          {/* Quick Starter Prompts */}
          <div className="flex flex-wrap gap-2 justify-center pt-2">
            <button 
              onClick={() => onSelectPrompt('What structural details are in this image?')}
              className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-[#8E93A4] hover:text-white transition-all flex items-center space-x-1.5"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#FF5B22]" />
              <span>Analyze Uploaded Image</span>
            </button>
            <button 
              onClick={() => onSelectPrompt('Explain how Voice VAD pause detection works')}
              className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-[#8E93A4] hover:text-white transition-all flex items-center space-x-1.5"
            >
              <Headset className="w-3.5 h-3.5 text-[#FF5B22]" />
              <span>Voice VAD Engine</span>
            </button>
          </div>

        </div>
      ) : (
        /* Conversation Thread List */
        <div className="space-y-4">
          {messages.map((msg, idx) => (
            <MessageBubble 
              key={idx} 
              message={msg} 
              onSpeak={onSpeakMessage}
              onTransform={onTransformMessage}
            />
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex items-center space-x-3 my-4">
              <div className="w-8 h-8 rounded-xl bg-[#181A26] border border-[#FF5B22]/40 flex items-center justify-center shadow-amber-glow">
                <Bot className="w-4 h-4 text-[#FF5B22] animate-spin" />
              </div>
              <div className="px-4 py-3 rounded-2xl tactile-card flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-[#FF5B22] animate-pulse" />
                <span className="w-2 h-2 rounded-full bg-[#FF5B22] animate-pulse [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-[#FF5B22] animate-pulse [animation-delay:0.4s]" />
                <span className="text-xs font-mono text-[#8E93A4] ml-2">Aura AI synthesizing...</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      )}

    </div>
  );
}

import React, { useRef, useEffect } from 'react';
import { Bot, Sparkles } from 'lucide-react';
import { MessageCard } from './MessageCard';

export function ChatStream({ 
  messages, 
  isLoading, 
  onSpeakMessage, 
  onStopSpeakMessage,
  isSpeakingAI 
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 max-w-6xl w-full mx-auto z-10 scrollbar-thin">
      
      {/* Clean Welcome Screen */}
      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[65vh] text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#10A37F] flex items-center justify-center shadow-xl">
            <Bot className="w-8 h-8 text-white fill-white" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            How can Aura AI assist you today?
          </h2>
        </div>
      ) : (
        /* Conversation Thread */
        <div className="space-y-4">
          {messages.map((msg, idx) => (
            <MessageCard 
              key={idx} 
              message={msg} 
              onSpeak={onSpeakMessage}
              onStopSpeak={onStopSpeakMessage}
              isSpeakingAI={isSpeakingAI}
            />
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex items-center space-x-3 my-4">
              <div className="w-8 h-8 rounded-full bg-[#10A37F] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white fill-white animate-spin" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-[#2F2F2F] border border-white/10 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse [animation-delay:0.4s]" />
                <span className="text-xs font-mono text-zinc-400 ml-2">Aura AI thinking...</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      )}

    </div>
  );
}

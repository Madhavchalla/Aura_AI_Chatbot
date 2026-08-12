import React, { useRef } from 'react';
import { Paperclip, Mic, MicOff, Send, X } from 'lucide-react';

export function MultimodalInput({ 
  text, 
  setText, 
  onSend, 
  isListening, 
  onToggleMic, 
  attachedImageFile, 
  onAttachImage, 
  onRemoveImage 
}) {
  const fileInputRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onAttachImage(e.target.files[0]);
    }
  };

  return (
    <footer className="p-4 max-w-4xl w-full mx-auto z-20">
      
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {/* Image Preview Bar */}
      {attachedImageFile && (
        <div className="flex items-center justify-between p-2.5 mb-2 rounded-xl bg-[#11131C] border border-[#FF5B22]/40 text-xs">
          <div className="flex items-center space-x-3 truncate">
            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center font-mono text-[10px] text-[#FF5B22]">
              IMG
            </div>
            <div className="truncate">
              <p className="font-semibold text-white truncate">{attachedImageFile.name}</p>
              <p className="text-[10px] text-[#8E93A4]">{(attachedImageFile.size / 1024).toFixed(1)} KB</p>
            </div>
          </div>
          <button
            onClick={onRemoveImage}
            className="p-1 rounded-lg text-[#FF5C7A] hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Glass Input Bar */}
      <div className="tactile-input relative rounded-2xl overflow-hidden shadow-2xl p-2.5 flex items-center space-x-2">
        
        {/* Attach File Button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-2.5 rounded-xl text-[#8E93A4] hover:text-[#FF5B22] hover:bg-white/5 transition-all flex-shrink-0"
          title="Upload image for vision analysis"
        >
          <Paperclip className="w-5 h-5" />
        </button>

        {/* Voice Mic Button */}
        <div className="relative flex-shrink-0">
          <button
            type="button"
            onClick={onToggleMic}
            className={`p-2.5 rounded-xl transition-all ${
              isListening
                ? 'bg-[#FF5C7A]/20 text-[#FF5C7A] border border-[#FF5C7A]/40 animate-pulse'
                : 'text-[#8E93A4] hover:text-[#FF5B22] hover:bg-white/5'
            }`}
            title={isListening ? 'Mute Mic' : 'Activate Voice Speech-to-Text'}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Pulsing Wave Ring */}
          {isListening && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF5C7A] opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#FF5C7A]" />
            </span>
          )}
        </div>

        {/* Text Input */}
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? 'Listening to voice...' : 'Speak, type message, or attach image...'}
          className="w-full bg-transparent text-white placeholder-[#525666] focus:outline-none text-sm px-2"
        />

        {/* Send Button */}
        <button
          type="button"
          onClick={onSend}
          disabled={!text.trim() && !attachedImageFile}
          className={`p-2.5 rounded-xl flex-shrink-0 transition-all ${
            text.trim() || attachedImageFile
              ? 'bg-gradient-to-br from-[#FF5B22] to-[#FF8C38] text-white shadow-amber-glow hover:scale-105 active:scale-95 cursor-pointer'
              : 'bg-white/5 text-[#525666] cursor-not-allowed'
          }`}
          title="Send message (Enter)"
        >
          <Send className="w-5 h-5" />
        </button>

      </div>

    </footer>
  );
}

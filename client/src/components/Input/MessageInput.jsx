import React, { useRef, useState } from 'react';
import { Paperclip, Mic, MicOff, ArrowUp, X, Image as ImageIcon, Video as VideoIcon, FileText } from 'lucide-react';
import { useDictationEngine } from '../../hooks/useDictationEngine';

export function MessageInput({ 
  text, 
  setText, 
  onSend, 
  attachedFile, 
  onAttachFile, 
  onRemoveFile 
}) {
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const docInputRef = useRef(null);

  // Independent Dictation Mic for Speech-to-Text in Input Box
  const { isDictating, toggleDictation } = useDictationEngine({
    onDictationResult: (dictatedText) => {
      setText((prev) => (prev ? `${prev} ${dictatedText}` : dictatedText));
    }
  });

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const handleFileChange = (e, type) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      onAttachFile(file, type);
      setShowAttachMenu(false);
    }
  };

  const getFileBadge = () => {
    if (!attachedFile) return null;
    const type = attachedFile.fileType || 'IMG';
    switch (type) {
      case 'VID': return <VideoIcon className="w-4 h-4 text-[#00E5FF]" />;
      case 'DOC': return <FileText className="w-4 h-4 text-[#FF5B22]" />;
      default: return <ImageIcon className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <footer className="p-4 max-w-6xl w-full mx-auto z-20">
      
      {/* Hidden File Inputs for Different Formats */}
      <input
        type="file"
        ref={imageInputRef}
        onChange={(e) => handleFileChange(e, 'IMG')}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={videoInputRef}
        onChange={(e) => handleFileChange(e, 'VID')}
        accept="video/*"
        className="hidden"
      />
      <input
        type="file"
        ref={docInputRef}
        onChange={(e) => handleFileChange(e, 'DOC')}
        accept=".pdf,.txt,.docx,.doc"
        className="hidden"
      />

      {/* Attachment Preview Bar */}
      {attachedFile && (
        <div className="flex items-center justify-between p-2.5 mb-2 rounded-xl bg-[#2F2F2F] border border-white/10 text-xs">
          <div className="flex items-center space-x-3 truncate">
            <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center font-mono font-bold text-[10px]">
              {getFileBadge()}
            </div>
            <div className="truncate">
              <p className="font-semibold text-white truncate">{attachedFile.file.name}</p>
              <p className="text-[10px] text-zinc-400">
                {attachedFile.fileType} • {(attachedFile.file.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
          <button
            onClick={onRemoveFile}
            className="p-1 rounded-lg text-rose-400 hover:bg-zinc-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Input Dock */}
      <div className="bg-[#2F2F2F] border border-white/10 relative rounded-2xl p-2 flex items-center space-x-2 shadow-2xl focus-within:border-white/20 transition-all">
        
        {/* Paperclip Multi-Format Dropdown Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowAttachMenu(!showAttachMenu)}
            className="p-2.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors flex-shrink-0"
            title="Attach file (Images, Videos, Documents)"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          {showAttachMenu && (
            <div className="absolute left-0 bottom-12 z-30 w-52 rounded-xl bg-zinc-900 border border-white/15 p-1.5 shadow-2xl space-y-1">
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-800 text-xs text-white flex items-center space-x-2.5 transition-colors"
              >
                <ImageIcon className="w-4 h-4 text-emerald-400" />
                <div>
                  <p className="font-semibold">Upload Image</p>
                  <p className="text-[10px] text-zinc-400">PNG, JPG, WEBP</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-800 text-xs text-white flex items-center space-x-2.5 transition-colors"
              >
                <VideoIcon className="w-4 h-4 text-[#00E5FF]" />
                <div>
                  <p className="font-semibold">Upload Video</p>
                  <p className="text-[10px] text-zinc-400">MP4, WEBM</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => docInputRef.current?.click()}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-800 text-xs text-white flex items-center space-x-2.5 transition-colors"
              >
                <FileText className="w-4 h-4 text-[#FF5B22]" />
                <div>
                  <p className="font-semibold">Upload Document</p>
                  <p className="text-[10px] text-zinc-400">PDF, TXT, DOCX</p>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Independent Dictation Microphone Button */}
        <div className="relative flex-shrink-0">
          <button
            type="button"
            onClick={toggleDictation}
            className={`p-2.5 rounded-xl transition-colors ${
              isDictating
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-700'
            }`}
            title={isDictating ? 'Stop Voice Dictation' : 'Speech-to-Text Dictation (Text Box)'}
          >
            {isDictating ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Pulsing Recording Indicator */}
          {isDictating && (
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
            </span>
          )}
        </div>

        {/* Text Area */}
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isDictating ? 'Listening to voice dictation...' : 'Ask Aura AI anything...'}
          className="w-full bg-transparent text-white placeholder-zinc-400 focus:outline-none text-sm px-2"
        />

        {/* Arrow Send Button */}
        <button
          type="button"
          onClick={onSend}
          disabled={!text.trim() && !attachedFile}
          className={`p-2.5 rounded-xl flex-shrink-0 transition-all ${
            text.trim() || attachedFile
              ? 'bg-white text-black hover:bg-zinc-200 cursor-pointer shadow-md'
              : 'bg-zinc-700 text-zinc-500 cursor-not-allowed'
          }`}
          title="Send message (Enter)"
        >
          <ArrowUp className="w-4 h-4 font-bold" />
        </button>

      </div>

      <div className="pt-2 text-center text-[11px] text-zinc-500 font-sans">
        Aura AI can make mistakes. Verify important info.
      </div>

    </footer>
  );
}

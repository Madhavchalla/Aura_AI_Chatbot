import React, { useState } from 'react';
import { Bot, User, Copy, Check, Volume2, Square } from 'lucide-react';
import { CodeBlock } from './CodeBlock';
import { marked } from 'marked';

// Synchronous marked configuration
marked.setOptions({
  gfm: true,
  breaks: true,
  async: false
});

// Markdown to HTML Converter
function parseMarkdownToHtml(text) {
  if (!text) return '';

  // 1. Try Marked synchronous parse
  try {
    const markedResult = marked.parse(text, { async: false });
    if (typeof markedResult === 'string' && markedResult.trim().length > 0) {
      return markedResult;
    }
  } catch (err) {}

  // 2. Built-in Bulletproof Custom Markdown Parser
  let html = text;

  // Code inline
  html = html.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-white/10 text-[#FF8C38] font-mono text-xs border border-white/10">$1</code>');

  // Bold (**bold**)
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-white">$1</strong>');
  
  // Italic (*italic*)
  html = html.replace(/\*([^*]+)\*/g, '<em class="italic text-zinc-300">$1</em>');

  // Horizontal Rules (--- or *** or ___)
  html = html.replace(/^(?:---|[*]{3}|_{3})$/gm, '<hr class="my-4 border-t border-white/15" />');

  // Headings (#, ##, ###, ####)
  html = html.replace(/^#### (.*$)/gm, '<h4 class="text-sm font-bold text-white mt-3 mb-1">$1</h4>');
  html = html.replace(/^### (.*$)/gm, '<h3 class="text-base font-bold text-white mt-4 mb-2 flex items-center gap-1.5">$1</h3>');
  html = html.replace(/^## (.*$)/gm, '<h2 class="text-lg font-bold text-white mt-5 mb-2 border-b border-white/15 pb-1.5">$1</h2>');
  html = html.replace(/^# (.*$)/gm, '<h1 class="text-xl font-extrabold text-white mt-6 mb-3">$1</h1>');

  // Ordered Lists (1. Item)
  html = html.replace(/^\s*\d+\.\s+(.*$)/gm, '<li class="text-sm text-zinc-200 leading-relaxed my-1 pl-1">$1</li>');
  html = html.replace(/(<li class="text-sm text-zinc-200 leading-relaxed my-1 pl-1">.*<\/li>\n?)+/g, '<ol class="my-3 space-y-1 pl-5 list-decimal marker:text-[#FF5B22] marker:font-bold">$&</ol>');

  // Unordered Lists (* Item or - Item)
  html = html.replace(/^\s*[*-\+]\s+(.*$)/gm, '<li class="text-sm text-zinc-200 leading-relaxed my-1 pl-1">$1</li>');
  html = html.replace(/(<li class="text-sm text-zinc-200 leading-relaxed my-1 pl-1">.*<\/li>\n?)+/g, '<ul class="my-3 space-y-1 pl-5 list-disc marker:text-[#FF5B22]">$&</ul>');

  // Paragraphs / Line Breaks
  const blockElements = ['<h1', '<h2', '<h3', '<h4', '<hr', '<ol', '<ul', '<li', '<p', '<div', '<code'];
  const lines = html.split('\n');
  const processedLines = lines.map(line => {
    const trimmed = line.trim();
    if (!trimmed) return '<div class="h-2"></div>';
    if (blockElements.some(b => trimmed.startsWith(b))) return line;
    return `<p class="text-sm text-zinc-200 leading-relaxed my-1.5">${line}</p>`;
  });

  return processedLines.join('\n');
}

export function MessageCard({ message, onSpeak, onStopSpeak, isSpeakingAI }) {
  const [copied, setCopied] = useState(false);
  const [isPlayingThisMsg, setIsPlayingThisMsg] = useState(false);

  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleAudio = () => {
    if (isPlayingThisMsg || isSpeakingAI) {
      setIsPlayingThisMsg(false);
      if (onStopSpeak) onStopSpeak();
    } else {
      setIsPlayingThisMsg(true);
      if (onSpeak) onSpeak(message.content);
      setTimeout(() => setIsPlayingThisMsg(false), 8000);
    }
  };

  const renderContent = (content) => {
    if (!content) return null;
    const parts = content.split(/(```[\s\S]*?```)/g);

    return parts.map((part, idx) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const firstLineEnd = part.indexOf('\n');
        const lang = part.slice(3, firstLineEnd).trim() || 'text';
        const code = part.slice(firstLineEnd + 1, -3).trim();
        return <CodeBlock key={idx} language={lang} value={code} />;
      }

      const htmlContent = parseMarkdownToHtml(part);

      return (
        <div 
          key={idx} 
          className="text-sm leading-relaxed space-y-2 text-zinc-200
            [&_h1]:text-xl [&_h1]:font-extrabold [&_h1]:text-white [&_h1]:mt-5 [&_h1]:mb-2.5
            [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-white [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:border-b [&_h2]:border-white/10 [&_h2]:pb-1.5
            [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-white [&_h3]:mt-3.5 [&_h3]:mb-1.5
            [&_h4]:text-sm [&_h4]:font-bold [&_h4]:text-white [&_h4]:mt-3 [&_h4]:mb-1
            [&_p]:text-zinc-200 [&_p]:my-1.5 [&_p]:leading-relaxed
            [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ul]:space-y-1 [&_ul]:marker:text-[#FF5B22]
            [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2 [&_ol]:space-y-1 [&_ol]:marker:text-[#FF5B22] [&_ol]:marker:font-bold
            [&_li]:text-zinc-200 [&_li]:my-0.5 [&_li]:leading-relaxed
            [&_strong]:text-white [&_strong]:font-bold
            [&_em]:text-zinc-300 [&_em]:italic
            [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:mx-0.5 [&_code]:rounded [&_code]:bg-white/10 [&_code]:text-[#FF8C38] [&_code]:font-mono [&_code]:text-xs [&_code]:border [&_code]:border-white/10
            [&_hr]:border-white/10 [&_hr]:my-4"
          dangerouslySetInnerHTML={{ __html: htmlContent }}
        />
      );
    });
  };

  return (
    <div className={`flex w-full my-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[95%] sm:max-w-[90%] ${isUser ? 'flex-row-reverse space-x-reverse ml-auto' : 'flex-row'} space-x-3`}>
        
        {/* Avatar */}
        <div className="flex-shrink-0 mt-1">
          {isUser ? (
            <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-white">
              <User className="w-4 h-4" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#10A37F] flex items-center justify-center text-white shadow-md">
              <Bot className="w-4 h-4 text-white" />
            </div>
          )
          }
        </div>

        {/* Message Content */}
        <div className="flex flex-col space-y-1 flex-1 min-w-0">
          {/* Header Tag */}
          <div className={`flex items-center space-x-2 text-[11px] text-zinc-400 ${isUser ? 'justify-end' : 'justify-start'}`}>
            <span className="font-semibold text-zinc-200">{isUser ? 'You' : 'Aura AI'}</span>
            <span>•</span>
            <span className="font-mono text-[10px]">{message.timestamp || 'Just now'}</span>
          </div>

          {/* Bubble Container */}
          <div className={`p-4 rounded-2xl ${
            isUser 
              ? 'bg-[#2F2F2F] text-white rounded-tr-none' 
              : 'bg-[#2F2F2F]/60 text-zinc-100 border border-white/10 rounded-tl-none'
          }`}>
            
            {/* Attachment Preview */}
            {message.imageSrc && (
              <img 
                src={message.imageSrc} 
                alt="Attachment Preview" 
                className="max-w-xs max-h-48 rounded-xl mb-3 border border-white/20 object-cover" 
              />
            )}

            {/* Formatted Markdown Content */}
            {renderContent(message.content)}

            {/* Action Bar for AI Messages */}
            {!isUser && (
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/10 text-xs text-zinc-400">
                <div className="flex items-center space-x-3">
                  {/* Copy Button */}
                  <button
                    onClick={handleCopy}
                    className="p-1 rounded-lg hover:bg-zinc-700 hover:text-white transition-colors"
                    title="Copy message text"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>

                  {/* Play / Stop Audio Toggle Button */}
                  <button
                    onClick={handleToggleAudio}
                    className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg transition-all ${
                      isPlayingThisMsg
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                        : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-emerald-400 border border-white/5'
                    }`}
                    title={isPlayingThisMsg ? 'Stop reading aloud' : 'Read response aloud'}
                  >
                    {isPlayingThisMsg ? (
                      <>
                        <Square className="w-3 h-3 fill-rose-400 text-rose-400" />
                        <span className="text-[11px] font-semibold text-rose-400">Stop Reading</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-[11px]">Read Aloud</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}

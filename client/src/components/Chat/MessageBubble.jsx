import React, { useState } from 'react';
import { Bot, User, Copy, Check, Volume2, Wand2, Sparkles } from 'lucide-react';
import { CodeBlock } from './CodeBlock';
import { marked } from 'marked';

// Configure marked for ChatGPT-style Markdown Parsing
marked.setOptions({
  gfm: true,
  breaks: true,
  async: false
});

// Bulletproof Markdown to HTML Converter (ChatGPT Style)
function parseMarkdownToHtml(text) {
  if (!text) return '';

  // 1. Try Marked synchronous parse
  try {
    const markedResult = marked.parse(text, { async: false });
    if (typeof markedResult === 'string' && markedResult.trim().length > 0) {
      return markedResult;
    }
  } catch (err) {
    console.warn('Marked library parser error, using built-in fallback:', err);
  }

  // 2. Built-in Bulletproof Custom Markdown Parser
  let html = text;

  // Code inline
  html = html.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-white/10 text-[#FF8C38] font-mono text-xs border border-white/10">$1</code>');

  // Bold
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-white">$1</strong>');
  
  // Italic
  html = html.replace(/\*([^*]+)\*/g, '<em class="italic text-zinc-300">$1</em>');

  // Horizontal Rules (--- or *** or ___)
  html = html.replace(/^(?:---|[*]{3}|_{3})$/gm, '<hr class="my-4 border-t border-white/15" />');

  // Headings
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

export function MessageBubble({ message, onSpeak, onTransform }) {
  const [copied, setCopied] = useState(false);
  const [showTransformMenu, setShowTransformMenu] = useState(false);

  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Render text content and parse Markdown
  const renderFormattedContent = (content) => {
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
    <div className={`flex w-full my-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex ${isUser ? 'max-w-[85%] sm:max-w-[75%] flex-row-reverse space-x-reverse ml-auto' : 'w-full max-w-[98%] sm:max-w-[95%] flex-row'} space-x-3`}>
        
        {/* Avatar Ring */}
        <div className="flex-shrink-0 mt-1">
          {isUser ? (
            <div className="w-8 h-8 rounded-xl bg-[#FF5B22]/20 border border-[#FF5B22]/40 flex items-center justify-center shadow-amber-glow">
              <User className="w-4 h-4 text-[#FF5B22]" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF5B22] to-[#FF8C38] p-[1px] shadow-amber-glow">
              <div className="w-full h-full rounded-xl bg-[#11131C] flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#FF5B22]" />
              </div>
            </div>
          )}
        </div>

        {/* Message Bubble Body - Wide Container */}
        <div className="flex flex-col space-y-1.5 flex-1 min-w-0">
          {/* Header Tag */}
          <div className={`flex items-center space-x-2 text-[11px] text-[#8E93A4] ${isUser ? 'justify-end' : 'justify-start'}`}>
            <span className="font-bold font-syne text-white">{isUser ? 'You' : 'Aura AI'}</span>
            <span>•</span>
            <span className="font-mono text-[10px]">{message.timestamp || 'Just now'}</span>
          </div>

          {/* Glass Card */}
          <div className={`p-5 rounded-2xl tactile-card w-full ${
            isUser 
              ? 'bg-[#FF5B22]/10 border-[#FF5B22]/30 text-white' 
              : 'bg-[#181A26] border-white/10 text-[#F4F4F6]'
          }`}>
            
            {/* Image Attachment Preview */}
            {message.imageSrc && (
              <img 
                src={message.imageSrc} 
                alt="Attached Preview" 
                className="max-w-xs max-h-48 rounded-xl mb-3 border border-white/20 object-cover" 
              />
            )}

            {/* Main Content */}
            {renderFormattedContent(message.content)}

            {/* AI Action Tool Bar */}
            {!isUser && (
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/10 text-xs text-[#8E93A4]">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-lg hover:bg-white/10 hover:text-white transition-colors"
                    title="Copy response"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#00D26A]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    onClick={() => onSpeak(message.content)}
                    className="p-1.5 rounded-lg hover:bg-white/10 hover:text-[#FF5B22] transition-colors"
                    title="Read aloud"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Quick Transform Magic Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowTransformMenu(!showTransformMenu)}
                    className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#FF5B22]/10 text-[#FF5B22] hover:bg-[#FF5B22]/20 border border-[#FF5B22]/30 transition-all"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Transform</span>
                  </button>

                  {showTransformMenu && (
                    <div className="absolute right-0 bottom-8 z-30 w-44 rounded-xl tactile-panel border border-white/15 p-1.5 shadow-2xl space-y-1">
                      {[
                        { id: 'summarize', label: 'Summarize' },
                        { id: 'simplify', label: 'Simplify (ELI5)' },
                        { id: 'rewrite', label: 'Rewrite Professional' },
                        { id: 'explain', label: 'Explain Deeply' },
                        { id: 'translate', label: 'Translate' }
                      ].map(t => (
                        <button
                          key={t.id}
                          onClick={() => {
                            onTransform(message.content, t.id);
                            setShowTransformMenu(false);
                          }}
                          className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-white/10 text-xs text-white flex items-center space-x-2"
                        >
                          <Sparkles className="w-3 h-3 text-[#FF5B22]" />
                          <span>{t.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}

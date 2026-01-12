import React, { useEffect, useRef } from 'react';
import { marked } from 'marked';
import { Bold, Italic, Heading, List, Quote, Code, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';

interface EditorProps {
  title: string;
  content: string;
  onChangeTitle: (val: string) => void;
  onChangeContent: (val: string) => void;
  isPreviewMode: boolean;
}

const Editor: React.FC<EditorProps> = ({ title, content, onChangeTitle, onChangeContent, isPreviewMode }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current && !isPreviewMode) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [content, isPreviewMode]);

  const insertFormat = (prefix: string, suffix: string = '') => {
    if (!textareaRef.current) return;
    
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const text = textareaRef.current.value;
    
    const before = text.substring(0, start);
    const selection = text.substring(start, end);
    const after = text.substring(end);

    // If there is a selection, wrap it. If not, just insert.
    // Logic handles replacing the text and setting cursor inside.
    const newText = before + prefix + selection + suffix + after;
    
    onChangeContent(newText);

    // We need to wait for React to re-render with the new value to set selection
    setTimeout(() => {
        if (textareaRef.current) {
            textareaRef.current.focus();
            // If selection was empty, place cursor between tags. If not, select the wrapped text.
            if (start === end) {
                textareaRef.current.setSelectionRange(start + prefix.length, start + prefix.length);
            } else {
                textareaRef.current.setSelectionRange(start, end + prefix.length + suffix.length);
            }
        }
    }, 0);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-8 flex-1 flex flex-col overflow-y-auto custom-scrollbar relative">
      <div className="py-8 flex-1 flex flex-col">
        
        {/* Title is always editable/visible */}
        <input
          type="text"
          value={title}
          onChange={(e) => onChangeTitle(e.target.value)}
          placeholder="Untitled Entry"
          className="w-full bg-transparent text-4xl md:text-5xl font-semibold text-white placeholder-gray-700 outline-none border-none mb-6 font-sans"
          readOnly={isPreviewMode}
        />
        
        {/* Toolbar - Only visible in Edit Mode */}
        {!isPreviewMode && (
          <div className="flex items-center gap-1 mb-4 p-2 bg-white/5 rounded-lg border border-white/5 w-fit">
            <ToolbarBtn icon={<Heading size={16} />} onClick={() => insertFormat('## ')} tooltip="Heading" />
            <ToolbarBtn icon={<Bold size={16} />} onClick={() => insertFormat('**', '**')} tooltip="Bold" />
            <ToolbarBtn icon={<Italic size={16} />} onClick={() => insertFormat('*', '*')} tooltip="Italic" />
            <div className="w-px h-4 bg-white/10 mx-1" />
            <ToolbarBtn icon={<List size={16} />} onClick={() => insertFormat('- ')} tooltip="List" />
            <ToolbarBtn icon={<Quote size={16} />} onClick={() => insertFormat('> ')} tooltip="Quote" />
            <ToolbarBtn icon={<Code size={16} />} onClick={() => insertFormat('`', '`')} tooltip="Code" />
            <div className="w-px h-4 bg-white/10 mx-1" />
            <ToolbarBtn icon={<LinkIcon size={16} />} onClick={() => insertFormat('[', '](url)')} tooltip="Link" />
            <ToolbarBtn icon={<ImageIcon size={16} />} onClick={() => insertFormat('![alt text](', ')')} tooltip="Image" />
          </div>
        )}

        {/* Content Area */}
        {isPreviewMode ? (
          <div 
            className="prose prose-invert prose-lg max-w-none animate-in fade-in duration-300 prose-headings:font-sans prose-p:text-gray-300 prose-a:text-accent prose-img:rounded-xl prose-pre:bg-black/30 prose-pre:border prose-pre:border-white/10"
            dangerouslySetInnerHTML={{ __html: marked.parse(content) as string }} 
          />
        ) : (
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => onChangeContent(e.target.value)}
            placeholder="Start writing your thoughts... (Markdown supported)"
            className="w-full bg-transparent text-lg md:text-xl text-gray-300 placeholder-[#333] outline-none border-none resize-none min-h-[60vh] leading-relaxed font-sans font-light"
            spellCheck={false}
          />
        )}
      </div>
    </div>
  );
};

const ToolbarBtn: React.FC<{ icon: React.ReactNode, onClick: () => void, tooltip: string }> = ({ icon, onClick, tooltip }) => (
  <button 
    onClick={onClick}
    className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-md transition-colors"
    title={tooltip}
  >
    {icon}
  </button>
);

export default Editor;
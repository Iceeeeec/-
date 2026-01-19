import React, { useState, useEffect, useRef } from 'react';
import { marked } from 'marked';
import { Bold, Italic, Heading, List, Quote, Code, Link as LinkIcon, Image as ImageIcon, Mic, MicOff } from 'lucide-react';
import { Language } from '../types';

interface EditorProps {
  title: string;
  content: string;
  onChangeTitle: (val: string) => void;
  onChangeContent: (val: string) => void;
  isPreviewMode: boolean;
  language: Language;
}

// Simple ID generator for blocks
const generateBlockId = () => Math.random().toString(36).substr(2, 9);

interface Block {
    id: string;
    text: string;
}

// Helper to compress images before inserting to avoid LocalStorage limits
const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800; // Limit width to 800px
                const scaleSize = MAX_WIDTH / img.width;
                const newWidth = Math.min(img.width, MAX_WIDTH);
                const newHeight = img.width > MAX_WIDTH ? img.height * scaleSize : img.height;

                canvas.width = newWidth;
                canvas.height = newHeight;

                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    reject(new Error("Failed to get canvas context"));
                    return;
                }
                ctx.drawImage(img, 0, 0, newWidth, newHeight);
                // Compress to JPEG with 0.7 quality
                const dataUrl = canvas.toDataURL('image/jpeg', 0.7); 
                resolve(dataUrl);
            };
            img.onerror = (err) => reject(err);
        };
        reader.onerror = (err) => reject(err);
    });
};

const Editor: React.FC<EditorProps> = ({ 
  title, 
  content, 
  onChangeTitle, 
  onChangeContent, 
  isPreviewMode,
  language
}) => {
  // Initialize blocks from content string
  const [blocks, setBlocks] = useState<Block[]>(() => {
      if (!content) return [{ id: generateBlockId(), text: '' }];
      return content.split('\n\n').map(text => ({ id: generateBlockId(), text }));
  });

  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  
  // Ref to hold textarea elements for focus management
  const textareaRefs = useRef<Map<string, HTMLTextAreaElement>>(new Map());
  
  // Ref to control where the cursor should land on focus
  const shouldFocusEndRef = useRef(false);
  
  // Voice recognition state
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Sync content updates from parent (e.g. AI generation)
  useEffect(() => {
    const currentText = blocks.map(b => b.text).join('\n\n');
    if (content !== currentText) {
        if (!content) {
            setBlocks([{ id: generateBlockId(), text: '' }]);
            setActiveBlockId(null);
        } else {
            setBlocks(content.split('\n\n').map(text => ({ id: generateBlockId(), text })));
        }
    }
  }, [content]);

  // Propagate changes to parent
  const updateParentContent = (newBlocks: Block[]) => {
      setBlocks(newBlocks);
      onChangeContent(newBlocks.map(b => b.text).join('\n\n'));
  };

  const updateBlockText = (id: string, text: string) => {
      const newBlocks = blocks.map(b => b.id === id ? { ...b, text } : b);
      updateParentContent(newBlocks);
  };

  const handleBlockClick = (id: string) => {
      shouldFocusEndRef.current = true; // Click = Focus at end
      setActiveBlockId(id);
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number, id: string) => {
      const textarea = textareaRefs.current.get(id);
      const cursorPosition = textarea?.selectionStart || 0;
      const currentBlock = blocks[index];
      
      if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          
          const textBefore = currentBlock.text.slice(0, cursorPosition);
          const textAfter = currentBlock.text.slice(cursorPosition);
          
          // Check if current line is a list item
          const listMatch = textBefore.match(/^(\s*[-*+]\s+)(.*)$/);
          
          if (listMatch) {
              const listPrefix = listMatch[1]; // e.g., "- " or "  - "
              const listContent = listMatch[2]; // content after the list marker
              
              // If the list item is empty (only has the marker), exit list mode
              if (listContent.trim() === '' && textAfter.trim() === '') {
                  // Remove the list marker and create a normal block
                  const newBlockId = generateBlockId();
                  const newBlocks = [...blocks];
                  
                  newBlocks[index] = { ...currentBlock, text: textBefore.replace(/^(\s*[-*+]\s+)/, '') };
                  newBlocks.splice(index + 1, 0, { id: newBlockId, text: '' });
                  
                  updateParentContent(newBlocks);
                  shouldFocusEndRef.current = false;
                  setActiveBlockId(newBlockId);
                  return;
              }
              
              // Continue the list with the same prefix
              const newBlockId = generateBlockId();
              const updatedBlocks = [...blocks];
              
              updatedBlocks[index] = { ...currentBlock, text: textBefore };
              updatedBlocks.splice(index + 1, 0, { id: newBlockId, text: listPrefix + textAfter });
              
              updateParentContent(updatedBlocks);
              shouldFocusEndRef.current = true; // Focus at end (after list marker)
              setActiveBlockId(newBlockId);
              return;
          }
          
          // Normal enter behavior (not in a list)
          const newBlockId = generateBlockId();
          const newBlocks = [...blocks];
          
          // Update current block
          newBlocks[index] = { ...currentBlock, text: textBefore };
          // Insert new block
          newBlocks.splice(index + 1, 0, { id: newBlockId, text: textAfter });
          
          updateParentContent(newBlocks);
          
          shouldFocusEndRef.current = false; // Enter = Focus at start (of new block)
          setActiveBlockId(newBlockId);
      }
      
      if (e.key === 'Backspace') {
          if (currentBlock.text === '' && blocks.length > 1) {
              e.preventDefault();
              const newBlocks = blocks.filter(b => b.id !== id);
              updateParentContent(newBlocks);
              
              // Focus previous block
              const prevIndex = Math.max(0, index - 1);
              shouldFocusEndRef.current = true; // Backspace = Focus at end (of prev block)
              setActiveBlockId(blocks[prevIndex].id);
          }
      }
      
      // Handle ArrowUp - move to previous block when at the first line of current block
      if (e.key === 'ArrowUp') {
          const textBeforeCursor = currentBlock.text.slice(0, cursorPosition);
          const isAtFirstLine = !textBeforeCursor.includes('\n');
          
          if (isAtFirstLine && index > 0) {
              e.preventDefault();
              shouldFocusEndRef.current = true; // Focus at end of previous block
              setActiveBlockId(blocks[index - 1].id);
          }
      }
      
      // Handle ArrowDown - move to next block when at the last line of current block
      if (e.key === 'ArrowDown') {
          const textAfterCursor = currentBlock.text.slice(cursorPosition);
          const isAtLastLine = !textAfterCursor.includes('\n');
          
          if (isAtLastLine && index < blocks.length - 1) {
              e.preventDefault();
              shouldFocusEndRef.current = true; // Focus at end of next block
              setActiveBlockId(blocks[index + 1].id);
          }
      }
  };

  // Focus management
  useEffect(() => {
      if (activeBlockId && !isPreviewMode) {
          setTimeout(() => {
              const el = textareaRefs.current.get(activeBlockId);
              if (el) {
                  el.focus();
                  if (shouldFocusEndRef.current) {
                      const len = el.value.length;
                      el.setSelectionRange(len, len);
                  } else {
                      el.setSelectionRange(0, 0);
                  }
              }
          }, 10);
      }
  }, [activeBlockId, isPreviewMode]);


  // Toolbar logic
  const insertFormat = (prefix: string, suffix: string = '') => {
      if (!activeBlockId) return;
      
      const textarea = textareaRefs.current.get(activeBlockId);
      if (!textarea) return;
      
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const block = blocks.find(b => b.id === activeBlockId);
      
      if (!block) return;
      
      const text = block.text;
      const before = text.substring(0, start);
      const selection = text.substring(start, end);
      const after = text.substring(end);

      const newText = before + prefix + selection + suffix + after;
      updateBlockText(activeBlockId, newText);

      // Restore cursor/selection
      setTimeout(() => {
          if (textarea) {
              textarea.focus();
              const newCursorPos = start + prefix.length;
              textarea.setSelectionRange(newCursorPos, newCursorPos + selection.length);
          }
      }, 0);
  };

  // Voice recognition functions
  const startVoiceRecognition = () => {
    if (!activeBlockId) return;
    
    // Check browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(language === 'zh' ? '您的浏览器不支持语音识别' : 'Your browser does not support speech recognition');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language === 'zh' ? 'zh-CN' : 'en-US';

    let finalTranscript = '';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      // Update the current block with the recognized text
      const block = blocks.find(b => b.id === activeBlockId);
      if (block) {
        const textarea = textareaRefs.current.get(activeBlockId);
        const cursorPosition = textarea?.selectionStart || block.text.length;
        
        const textBefore = block.text.slice(0, cursorPosition);
        const textAfter = block.text.slice(cursorPosition);
        
        updateBlockText(activeBlockId, textBefore + finalTranscript + interimTranscript + textAfter);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopVoiceRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const toggleVoiceRecognition = () => {
    if (isListening) {
      stopVoiceRecognition();
    } else {
      startVoiceRecognition();
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  return (
    <div className="w-full max-w-5xl mx-auto px-8 flex-1 flex flex-col overflow-y-auto custom-scrollbar relative pb-20">
      <div className="py-8 flex-1 flex flex-col min-h-[50vh]" onClick={(e) => {
          // Clicking empty space at bottom adds new block
          if (e.target === e.currentTarget) {
              const newId = generateBlockId();
              updateParentContent([...blocks, { id: newId, text: '' }]);
              shouldFocusEndRef.current = true;
              setActiveBlockId(newId);
          }
      }}>
        
        {/* Title */}
        <input
          type="text"
          value={title}
          onChange={(e) => onChangeTitle(e.target.value)}
          placeholder={language === 'zh' ? "无标题日记" : "Untitled Entry"}
          className="w-full bg-transparent text-4xl md:text-5xl font-semibold text-white placeholder-gray-700 outline-none border-none mb-8 font-sans flex-shrink-0"
          readOnly={isPreviewMode}
        />
        
        {/* Toolbar - Sticky */}
        {!isPreviewMode && activeBlockId && (
          <div className="sticky top-0 z-20 flex items-center gap-1 mb-6 p-2 bg-[#050505]/80 backdrop-blur-md rounded-lg border border-white/5 w-fit shadow-xl transition-all animate-in fade-in slide-in-from-top-2">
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
            <div className="w-px h-4 bg-white/10 mx-1" />
            <ToolbarBtn 
              icon={isListening ? <MicOff size={16} /> : <Mic size={16} />} 
              onClick={toggleVoiceRecognition} 
              tooltip={isListening ? (language === 'zh' ? '停止录音' : 'Stop Recording') : (language === 'zh' ? '语音输入' : 'Voice Input')}
              className={isListening ? 'text-red-500 animate-pulse' : ''}
            />
          </div>
        )}

        {/* Blocks */}
        <div className="flex-1 flex flex-col gap-2">
            {blocks.map((block, index) => (
                <BlockRow 
                    key={block.id}
                    block={block}
                    isActive={activeBlockId === block.id && !isPreviewMode}
                    isPreviewMode={isPreviewMode}
                    language={language}
                    onActivate={() => handleBlockClick(block.id)}
                    onChange={(val) => updateBlockText(block.id, val)}
                    onKeyDown={(e) => handleKeyDown(e, index, block.id)}
                    textareaRef={(el) => {
                        if (el) textareaRefs.current.set(block.id, el);
                        else textareaRefs.current.delete(block.id);
                    }}
                />
            ))}
        </div>
      </div>
    </div>
  );
};

// Subcomponent for individual block rendering
const BlockRow: React.FC<{
    block: Block;
    isActive: boolean;
    isPreviewMode: boolean;
    language: Language;
    onActivate: () => void;
    onChange: (val: string) => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
    textareaRef: (el: HTMLTextAreaElement | null) => void;
}> = ({ block, isActive, isPreviewMode, language, onActivate, onChange, onKeyDown, textareaRef }) => {
    
    // Autosize textarea ref
    const internalRef = useRef<HTMLTextAreaElement | null>(null);

    useEffect(() => {
        if (isActive && internalRef.current) {
            internalRef.current.style.height = '0px';
            internalRef.current.style.height = internalRef.current.scrollHeight + 'px';
        }
    }, [block.text, isActive]);

    // Combine refs
    const setRefs = (el: HTMLTextAreaElement | null) => {
        internalRef.current = el;
        textareaRef(el);
    };

    const handlePaste = async (e: React.ClipboardEvent) => {
        const items = e.clipboardData.items;
        let hasImage = false;

        for (const item of items) {
            if (item.type.indexOf('image') === 0) {
                e.preventDefault();
                hasImage = true;
                
                const file = item.getAsFile();
                if (!file) continue;

                try {
                    // Show a temporary loading text or simply wait
                    // For better UX, we could insert a "Uploading..." placeholder, but keeping it simple here
                    const base64Image = await compressImage(file);
                    const imageMarkdown = `![Image](${base64Image})`;

                    const textarea = internalRef.current;
                    if (!textarea) return;

                    const start = textarea.selectionStart;
                    const end = textarea.selectionEnd;
                    const text = block.text;
                    
                    const before = text.substring(0, start);
                    const after = text.substring(end);
                    
                    const newText = before + imageMarkdown + after;
                    onChange(newText);
                    
                    // Note: Cursor positioning after async paste is tricky, 
                    // usually defaults to end or stays. 
                } catch (err) {
                    console.error("Failed to process image paste", err);
                    alert(language === 'zh' ? "图片处理失败" : "Failed to process image");
                }
            }
        }
    };

    if (isActive) {
        return (
            <textarea
                ref={setRefs}
                value={block.text}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={onKeyDown}
                onPaste={handlePaste}
                placeholder={language === 'zh' ? "输入内容... (支持粘贴图片)" : "Type something... (Paste images supported)"}
                className="w-full bg-transparent text-lg text-white placeholder-gray-700 outline-none border-none resize-none overflow-hidden leading-7 font-sans py-1 px-0"
                style={{ minHeight: '1.75rem' }}
                autoFocus
            />
        );
    }

    return (
        <div 
            onClick={(e) => {
                if (!isPreviewMode) {
                    onActivate();
                }
            }}
            className={`min-h-[1.75rem] py-1 px-0 transition-colors rounded-md
                ${!isPreviewMode ? 'cursor-text -mx-2 px-2' : ''}
                ${block.text.trim() === '' ? 'text-gray-700 italic' : 'text-gray-300'}
            `}
        >
            {block.text.trim() === '' ? (
                <span className="opacity-50">{language === 'zh' ? "空行" : "Empty block"}</span>
            ) : (
                <div 
                    className="prose prose-invert prose-lg max-w-none prose-p:my-0 prose-headings:mt-2 prose-headings:mb-1 prose-pre:my-2 prose-ul:my-1 prose-li:my-0 leading-7"
                    dangerouslySetInnerHTML={{ __html: marked.parse(block.text) as string }} 
                />
            )}
        </div>
    );
};

const ToolbarBtn: React.FC<{ icon: React.ReactNode, onClick: () => void, tooltip: string, className?: string }> = ({ icon, onClick, tooltip, className = '' }) => (
  <button 
    onMouseDown={(e) => {
        e.preventDefault(); // Prevent focus loss from textarea
        onClick();
    }}
    className={`p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-md transition-colors ${className}`}
    title={tooltip}
  >
    {icon}
  </button>
);

export default Editor;

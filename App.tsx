import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Editor from './components/Editor';
import StatusBar from './components/StatusBar';
import HistoryPanel from './components/HistoryPanel';
import { EditorStats, AIActionType, JournalEntry } from './types';
import { streamAIContent } from './services/geminiService';
import { X } from 'lucide-react';

const generateId = () => Math.random().toString(36).substr(2, 9);
const getFormattedDate = () => {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = { 
      month: 'long', day: 'numeric', year: 'numeric', 
      hour: '2-digit', minute: '2-digit' 
    };
    return now.toLocaleDateString('en-US', options) + " • " + now.toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit'}).split(' ')[0];
};

const App: React.FC = () => {
  // --- STATE ---
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [currentEntryId, setCurrentEntryId] = useState<string | null>(null);
  
  // UI State
  const [activeTab, setActiveTab] = useState<'editor' | 'history'>('editor');
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState("Saved just now");
  const [isAILoading, setIsAILoading] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [currentDateString, setCurrentDateString] = useState("");

  // --- INITIALIZATION & PERSISTENCE ---

  // Load from LocalStorage on mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('journal_entries');
    if (savedEntries) {
      try {
        const parsed = JSON.parse(savedEntries);
        if (parsed.length > 0) {
          setEntries(parsed);
          setCurrentEntryId(parsed[0].id); // Default to most recent/first
        } else {
            initNewEntry();
        }
      } catch (e) {
        console.error("Failed to parse local storage", e);
        initNewEntry();
      }
    } else {
      initNewEntry();
    }
  }, []);

  // Save to LocalStorage whenever entries change
  useEffect(() => {
    if (entries.length > 0) {
      localStorage.setItem('journal_entries', JSON.stringify(entries));
      setIsSaving(true);
      const timer = setTimeout(() => {
        setIsSaving(false);
        setLastSaved("Saved just now");
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [entries]);

  // Live Clock
  useEffect(() => {
    const updateDate = () => setCurrentDateString(getFormattedDate());
    updateDate();
    const interval = setInterval(updateDate, 60000);
    return () => clearInterval(interval);
  }, []);


  // --- HELPERS ---

  const initNewEntry = () => {
    const newEntry: JournalEntry = {
      id: generateId(),
      title: "",
      content: "",
      dateString: getFormattedDate(),
      timestamp: Date.now(),
      dayNumber: entries.length + 1
    };
    setEntries(prev => [newEntry, ...prev]);
    setCurrentEntryId(newEntry.id);
    if(window.innerWidth < 768) setActiveTab('editor'); // Auto close history on mobile
  };

  const updateCurrentEntry = (updates: Partial<JournalEntry>) => {
    if (!currentEntryId) return;
    setEntries(prev => prev.map(entry => 
      entry.id === currentEntryId 
        ? { ...entry, ...updates, timestamp: Date.now() } // Update timestamp to bump sort order if desired, or keep creation time
        : entry
    ));
  };

  const handleDeleteEntry = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this entry?")) {
      const newEntries = entries.filter(ent => ent.id !== id);
      setEntries(newEntries);
      if (currentEntryId === id) {
        if (newEntries.length > 0) {
          setCurrentEntryId(newEntries[0].id);
        } else {
          // If deleted last one, create a new blank one
          const newEntry: JournalEntry = {
            id: generateId(),
            title: "",
            content: "",
            dateString: getFormattedDate(),
            timestamp: Date.now(),
            dayNumber: 1
          };
          setEntries([newEntry]);
          setCurrentEntryId(newEntry.id);
        }
      }
    }
  };

  const handleSelectEntry = (id: string) => {
      setCurrentEntryId(id);
      // Optional: on mobile, switch back to editor view
      if(window.innerWidth < 1024) {
          setActiveTab('editor');
      }
  }

  // --- CURRENT ENTRY DATA ---
  const currentEntry = entries.find(e => e.id === currentEntryId) || {
    id: 'temp', title: '', content: '', dateString: '', timestamp: 0, dayNumber: 0
  };

  const stats: EditorStats = {
    words: currentEntry.content.trim() === '' ? 0 : currentEntry.content.trim().split(/\s+/).length,
    chars: currentEntry.content.length,
    lastSaved: lastSaved
  };

  // --- ACTIONS ---

  const handleAIAction = async (type: AIActionType) => {
    if (!currentEntry.content && type !== AIActionType.CONTINUE) return;
    
    setIsAILoading(true);
    let newContentPrefix = "";
    if (type === AIActionType.CONTINUE) {
      newContentPrefix = currentEntry.content + (currentEntry.content ? "\n\n" : "");
    } else if (type === AIActionType.SUMMARIZE) {
      newContentPrefix = currentEntry.content + "\n\n--- SUMMARY ---\n";
    } else {
      newContentPrefix = ""; 
      // Clear content for replacements (Grammar/Tone)
      updateCurrentEntry({ content: "" });
    }

    try {
      const stream = streamAIContent(currentEntry.content, type, currentEntry.title);
      let accumulatedText = "";
      
      for await (const chunk of stream) {
        accumulatedText += chunk;
        if (type === AIActionType.CONTINUE || type === AIActionType.SUMMARIZE) {
            updateCurrentEntry({ content: newContentPrefix + accumulatedText });
        } else {
            updateCurrentEntry({ content: accumulatedText });
        }
      }
    } catch (e) {
      alert("Failed to generate AI content. Please check your API key.");
    } finally {
      setIsAILoading(false);
    }
  };

  const handleInsertImage = () => {
    if (imageUrlInput) {
      const imageMarkdown = `\n![Image Description](${imageUrlInput})\n`;
      updateCurrentEntry({ content: currentEntry.content + imageMarkdown });
      setImageUrlInput("");
      setShowImageModal(false);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-white selection:bg-accent selection:text-black font-sans">
      
      {/* Sidebar */}
      <Sidebar 
        isVisible={!isFocusMode} 
        activeTab={activeTab}
        onTabChange={(tab) => {
            // Toggle logic: if clicking history while it's open, close it (go to editor default)
            if (tab === 'history' && activeTab === 'history') {
                setActiveTab('editor');
            } else {
                setActiveTab(tab);
            }
        }}
      />

      {/* History Panel (Sliding) */}
      <HistoryPanel 
        isOpen={activeTab === 'history' && !isFocusMode}
        entries={entries}
        currentId={currentEntryId || ''}
        onSelect={handleSelectEntry}
        onNew={initNewEntry}
        onDelete={handleDeleteEntry}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative transition-all duration-300 min-w-0">
        
        {/* Background Gradient */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-900/5 rounded-full blur-[100px] pointer-events-none" />

        <TopBar 
          dayNumber={currentEntry.dayNumber} 
          dateString={currentDateString}
          isFocusMode={isFocusMode}
          onToggleFocus={() => {
              setIsFocusMode(!isFocusMode);
              if (!isFocusMode) setActiveTab('editor'); // Force close panels on focus mode
          }}
        />

        <Editor 
          title={currentEntry.title} 
          content={currentEntry.content} 
          onChangeTitle={(val) => updateCurrentEntry({ title: val })}
          onChangeContent={(val) => updateCurrentEntry({ content: val })}
          isPreviewMode={isPreviewMode}
        />

        <StatusBar 
          stats={stats} 
          isSaving={isSaving} 
          onAIAction={handleAIAction}
          isAILoading={isAILoading}
          onInsertImage={() => setShowImageModal(true)}
          isPreviewMode={isPreviewMode}
          onTogglePreview={() => setIsPreviewMode(!isPreviewMode)}
        />
      </main>

      {/* Image Input Modal */}
      {showImageModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#1a1a1a] border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl relative">
            <button 
                onClick={() => setShowImageModal(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-white"
            >
                <X size={20} />
            </button>
            <h3 className="text-lg font-medium text-white mb-4">Insert Image</h3>
            <p className="text-sm text-gray-400 mb-4">Paste a direct URL to an image to embed it in your journal entry.</p>
            <input 
              type="text" 
              placeholder="https://example.com/image.jpg"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:border-accent focus:outline-none transition-colors mb-6 font-mono text-sm"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleInsertImage()}
              autoFocus
            />
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setShowImageModal(false)}
                className="px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleInsertImage}
                className="px-4 py-2 rounded-lg text-sm bg-accent text-black font-medium hover:bg-yellow-400 transition-colors"
              >
                Insert Image
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
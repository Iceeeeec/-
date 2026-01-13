export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  dateString: string; // Formatted date for display
  timestamp: number;  // For sorting
  dayNumber: number;
}

export interface EditorStats {
  words: number;
  chars: number;
  lastSaved: string;
}

export enum AIActionType {
  CONTINUE = 'CONTINUE',
  FIX_GRAMMAR = 'FIX_GRAMMAR',
  SUMMARIZE = 'SUMMARIZE',
  MAKE_PROFESSIONAL = 'MAKE_PROFESSIONAL',
  MAKE_CASUAL = 'MAKE_CASUAL'
}

export type Language = 'en' | 'zh';
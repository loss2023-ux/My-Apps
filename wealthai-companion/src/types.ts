export type Theme = 'light' | 'dark' | 'sakura' | 'ocean';

export type Emotion = 'happy' | 'guilty' | 'neutral' | 'sad';
export type NeedType = 'need' | 'want' | 'impulse';

export interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  note?: string;
  emotion?: Emotion;
  needType?: NeedType;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline?: string;
  autoSaveStrategy?: 'none' | 'round_up' | 'salary_split';
  splitPercentage?: number;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  action: string;
  details: string;
}

export interface SharedUser {
  id: string;
  name: string;
  role: 'owner' | 'editor' | 'viewer';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export type AIPersona = 'professional' | 'sarcastic' | 'gentle';

export interface AppState {
  transactions: Transaction[];
  goals: Goal[];
  logs: LogEntry[];
  theme: Theme;
  aiModel: string;
  aiPersona: AIPersona;
  isPremium: boolean;
  freeAiUses: number;
  sharedUsers: SharedUser[];
  chatMessages: ChatMessage[];
  lastInsight?: string;
  monthlyBudget?: number;
  validActivationCodes: string[];
}

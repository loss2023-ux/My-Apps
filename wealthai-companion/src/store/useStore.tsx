import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState, Goal, LogEntry, Transaction, SharedUser, Theme, ChatMessage, AIPersona } from '../types';
import { v4 as uuidv4 } from 'uuid';

const defaultState: AppState = {
  transactions: [],
  goals: [],
  logs: [],
  theme: 'dark',
  isPremium: false,
  freeAiUses: 0,
  aiModel: 'gemini-2.5-flash',
  aiPersona: 'professional',
  sharedUsers: [],
  chatMessages: [],
  validActivationCodes: []
};

interface StoreContextType {
  state: AppState;
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  addGoal: (goal: Omit<Goal, 'id' | 'current'>) => void;
  updateGoalProgress: (id: string, amount: number) => void;
  setTheme: (theme: Theme) => void;
  setAiModel: (model: string) => void;
  setAiPersona: (persona: AIPersona) => void;
  togglePremium: () => void;
  incrementFreeAiUses: () => void;
  exportData: () => void;
  exportCSV: () => void;
  importData: (jsonData: string) => void;
  clearData: () => void;
  addSharedUser: (user: Omit<SharedUser, 'id'>) => void;
  setLastInsight: (insight: string) => void;
  setMonthlyBudget: (budget: number) => void;
  addChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChat: () => void;
  generateActivationCode: () => string;
  validateActivationCode: (code: string) => boolean;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('wealthai_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...defaultState, ...parsed, chatMessages: parsed.chatMessages || [] };
      } catch (e) {
        return defaultState;
      }
    }
    return defaultState;
  });

  useEffect(() => {
    localStorage.setItem('wealthai_state', JSON.stringify(state));
    document.documentElement.className = state.theme;
  }, [state]);

  const addLog = (action: string, details: string) => {
    const log: LogEntry = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      action,
      details
    };
    return log;
  };

  const addTransaction = (tx: Omit<Transaction, 'id'>) => {
    setState(prev => ({
      ...prev,
      transactions: [{ ...tx, id: uuidv4() }, ...prev.transactions],
      logs: [addLog('Add Transaction', `Added ${tx.type}: ${tx.amount} for ${tx.category}`), ...prev.logs]
    }));
  };

  const deleteTransaction = (id: string) => {
    setState(prev => ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== id),
      logs: [addLog('Delete Transaction', `Deleted transaction ${id}`), ...prev.logs]
    }));
  };

  const addGoal = (goal: Omit<Goal, 'id' | 'current'>) => {
    setState(prev => ({
      ...prev,
      goals: [...prev.goals, { ...goal, id: uuidv4(), current: 0 }],
      logs: [addLog('Add Goal', `Added goal ${goal.name}`), ...prev.logs]
    }));
  };

  const updateGoalProgress = (id: string, amount: number) => {
    setState(prev => ({
      ...prev,
      goals: prev.goals.map(g => g.id === id ? { ...g, current: g.current + amount } : g),
      logs: [addLog('Update Goal', `Updated goal progress by ${amount}`), ...prev.logs]
    }));
  };

  const setTheme = (theme: Theme) => {
    setState(prev => ({ ...prev, theme }));
  };

  const setAiModel = (model: string) => {
    setState(prev => ({
      ...prev,
      aiModel: model,
      logs: [addLog('Set AI Model', `Changed AI model to ${model}`), ...prev.logs]
    }));
  };

  const setAiPersona = (persona: AIPersona) => {
    setState(prev => ({
      ...prev,
      aiPersona: persona,
      logs: [addLog('Set AI Persona', `Changed AI persona to ${persona}`), ...prev.logs]
    }));
  };

  const togglePremium = () => {
    setState(prev => ({
      ...prev,
      isPremium: !prev.isPremium,
      logs: [addLog('Toggle Premium', `Changed premium status to ${!prev.isPremium}`), ...prev.logs]
    }));
  };

  const incrementFreeAiUses = () => {
    setState(prev => ({
      ...prev,
      freeAiUses: (prev.freeAiUses || 0) + 1
    }));
  };

  const exportData = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wealthai_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setState(prev => ({
      ...prev,
      logs: [addLog('Export Data', 'Exported data to JSON file'), ...prev.logs]
    }));
  };

  const exportCSV = () => {
    const headers = ['ID', '日期', '类型', '分类', '金额', '备注'];
    const csvContent = [
      headers.join(','),
      ...state.transactions.map(t => 
        `${t.id},${t.date},${t.type === 'income' ? '收入' : '支出'},${t.category},${t.amount},"${t.note || ''}"`
      )
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wealthai_transactions_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setState(prev => ({
      ...prev,
      logs: [addLog('Export CSV', 'Exported transactions to CSV file'), ...prev.logs]
    }));
  };

  const importData = (jsonData: string) => {
    try {
      const parsed = JSON.parse(jsonData);
      // Basic validation
      if (parsed.transactions && parsed.goals) {
        setState({
          ...parsed,
          logs: [addLog('Import Data', 'Imported data from JSON file'), ...(parsed.logs || [])]
        });
        alert('数据导入成功！');
      } else {
        alert('无效的数据格式');
      }
    } catch (e) {
      alert('解析文件失败');
    }
  };

  const clearData = () => {
    if (confirm('确定要清除所有数据吗？此操作不可逆！')) {
      setState(defaultState);
    }
  };

  const addSharedUser = (user: Omit<SharedUser, 'id'>) => {
    setState(prev => ({
      ...prev,
      sharedUsers: [...prev.sharedUsers, { ...user, id: uuidv4() }],
      logs: [addLog('Add Shared User', `Invited user ${user.name}`), ...prev.logs]
    }));
  };

  const setLastInsight = (insight: string) => {
    setState(prev => ({ ...prev, lastInsight: insight }));
  };

  const setMonthlyBudget = (budget: number) => {
    setState(prev => ({ 
      ...prev, 
      monthlyBudget: budget,
      logs: [addLog('Update Budget', `Set monthly budget to ${budget}`), ...prev.logs]
    }));
  };

  const addChatMessage = (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    setState(prev => ({
      ...prev,
      chatMessages: [...(prev.chatMessages || []), { ...msg, id: uuidv4(), timestamp: Date.now() }]
    }));
  };

  const clearChat = () => {
    setState(prev => ({
      ...prev,
      chatMessages: []
    }));
  };

  const generateActivationCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = 'PRO-';
    for (let i = 0; i < 8; i++) {
      if (i === 4) code += '-';
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setState(prev => ({
      ...prev,
      validActivationCodes: [...(prev.validActivationCodes || []), code]
    }));
    return code;
  };

  const validateActivationCode = (code: string) => {
    const upperCode = code.trim().toUpperCase();
    
    const envCodes = ((import.meta as any).env.VITE_ACTIVATION_CODES || 'WEALTH888').split(',').map((c: string) => c.trim().toUpperCase());
    if (envCodes.includes(upperCode)) return true;

    if (state.validActivationCodes?.includes(upperCode)) {
       setState(prev => ({
         ...prev,
         validActivationCodes: (prev.validActivationCodes || []).filter(c => c !== upperCode)
       }));
       return true;
    }
    
    return false;
  };

  return (
    <StoreContext.Provider value={{
      state,
      addTransaction,
      deleteTransaction,
      addGoal,
      updateGoalProgress,
      setTheme,
      setAiModel,
      setAiPersona,
      togglePremium,
      incrementFreeAiUses,
      exportData,
      exportCSV,
      importData,
      clearData,
      addSharedUser,
      setLastInsight,
      setMonthlyBudget,
      addChatMessage,
      clearChat,
      generateActivationCode,
      validateActivationCode
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};

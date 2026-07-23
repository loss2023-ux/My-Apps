import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../lib/utils';
import { Plus, Trash2, Search, Filter, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';

export function Ledger() {
  const { state, addTransaction, deleteTransaction } = useStore();
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [emotion, setEmotion] = useState<'happy' | 'guilty' | 'neutral' | 'sad'>('neutral');
  const [needType, setNeedType] = useState<'need' | 'want' | 'impulse'>('need');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [aiInput, setAiInput] = useState('');
  const [isParsing, setIsParsing] = useState(false);

  const handleAiParse = () => {
    if (!aiInput.trim()) return;
    setIsParsing(true);
    
    setTimeout(() => {
      setIsParsing(false);
      
      // 提取金额 (匹配所有数字，支持小数)
      const amountMatch = aiInput.match(/\d+(\.\d+)?/);
      const parsedAmount = amountMatch ? amountMatch[0] : '0';
      
      // 匹配分类
      let parsedCategory = '其他';
      const input = aiInput.toLowerCase();
      if (/(打车|交通|地铁|公交|出租|车费|停车|加油|车)/.test(input)) parsedCategory = '交通';
      else if (/(吃|饭|餐|喝|奶茶|咖啡|水|外卖|零食)/.test(input)) parsedCategory = '餐饮';
      else if (/(买|衣服|鞋|包|购物|淘宝|京东)/.test(input)) parsedCategory = '购物';
      else if (/(玩|游戏|电影|娱乐|唱k|剧本杀)/.test(input)) parsedCategory = '娱乐';
      else if (/(房租|水电|煤气|宽带|居住|房贷)/.test(input)) parsedCategory = '居住';
      else if (/(超市|纸巾|牙膏|日用|生活用品)/.test(input)) parsedCategory = '日用';
      else if (/(工资|薪水|收入|收款|发工资)/.test(input)) parsedCategory = '工资';
      else if (/(理财|基金|股票|收息)/.test(input)) parsedCategory = '理财';
      
      const parsedType = /(工资|薪水|收入|收款|发工资|理财|基金赚|股票赚)/.test(input) ? 'income' : 'expense';

      setAmount(parsedAmount);
      setType(parsedType);
      setCategory(parsedCategory);
      setNote(aiInput);
      setEmotion('neutral');
      setNeedType('need');
      setAiInput('');
    }, 800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || !category || !date) return;
    
    addTransaction({
      amount: Number(amount),
      type,
      category,
      note,
      date: `${date} ${format(new Date(), 'HH:mm')}`,
      ...(type === 'expense' ? { emotion, needType } : {})
    });
    
    setAmount('');
    setCategory('');
    setNote('');
    setEmotion('neutral');
    setNeedType('need');
    setDate(format(new Date(), 'yyyy-MM-dd'));
  };

  const EXPENSE_CATEGORIES = ['餐饮', '交通', '购物', '娱乐', '居住', '日用'];
  const INCOME_CATEGORIES = ['工资', '理财', '兼职', '奖金', '转账'];
  const currentCategories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const filteredTransactions = state.transactions.filter(tx => {
    const matchType = filterType === 'all' || tx.type === filterType;
    const matchSearch = tx.category.includes(searchTerm) || (tx.note || '').includes(searchTerm);
    return matchType && matchSearch;
  });

  const EMOTION_EMOJI: Record<string, string> = {
    happy: '😊',
    neutral: '😐',
    guilty: '😅',
    sad: '😭'
  };

  const NEED_LABEL: Record<string, string> = {
    need: '刚需',
    want: '想要',
    impulse: '冲动'
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">记账本</h2>
        <p className="text-[hsl(var(--muted-foreground))]">记录每一笔收入与支出</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1 space-y-4">
          <form onSubmit={handleSubmit} className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm space-y-5 relative">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-lg">添加记录</h3>
              {!state.isPremium && (
                 <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] px-2.5 py-1 rounded-full font-bold flex items-center gap-1 cursor-help uppercase tracking-wider" title="升级高级版，解锁 AI 语音/文本极速记账">
                   <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                   AI 极速记账 PRO
                 </span>
              )}
            </div>
            
            {state.isPremium && (
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAiParse();
                    }
                  }}
                  placeholder="例如: 昨天打车花了 35 块钱"
                  className="flex-1 px-4 py-2.5 text-sm rounded-2xl border bg-[hsl(var(--muted))] outline-none focus:border-[hsl(var(--primary))] transition-colors border-transparent"
                />
                <button 
                  type="button"
                  disabled={isParsing || !aiInput.trim()}
                  className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-2xl text-sm font-bold hover:opacity-90 transition-opacity shrink-0 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-sm"
                  onClick={handleAiParse}
                >
                  {isParsing ? (
                    <>
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      解析中
                    </>
                  ) : (
                    '智能识别'
                  )}
                </button>
              </div>
            )}

            <div className="flex gap-1 p-1 bg-[hsl(var(--muted))]/60 rounded-2xl">
              <button 
                type="button"
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${type === 'expense' ? 'bg-[hsl(var(--background))] text-[hsl(var(--foreground))] shadow-sm' : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'}`}
                onClick={() => { setType('expense'); setCategory(''); }}
              >支出</button>
              <button 
                type="button"
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${type === 'income' ? 'bg-[hsl(var(--background))] text-[hsl(var(--foreground))] shadow-sm' : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'}`}
                onClick={() => { setType('income'); setCategory(''); }}
              >收入</button>
            </div>
            
            <div>
              <label className="text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-2 block">金额</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-[hsl(var(--muted-foreground))]">￥</span>
                <input 
                  type="number" 
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  className="w-full pl-12 pr-4 py-4 text-3xl font-bold rounded-3xl border bg-transparent outline-none focus:border-[hsl(var(--primary))] focus:ring-4 focus:ring-[hsl(var(--primary))]/10 transition-all placeholder:text-[hsl(var(--muted-foreground))]/40"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-2 block">分类</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {currentCategories.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-1.5 text-sm rounded-full border transition-all ${
                      category === cat 
                        ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] border-[hsl(var(--primary))] font-medium shadow-sm scale-105' 
                        : 'bg-transparent text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]/50 hover:bg-[hsl(var(--primary))]/5'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <input 
                type="text" 
                value={category}
                onChange={e => setCategory(e.target.value)}
                placeholder="或输入自定义分类..."
                className="w-full px-4 py-2.5 text-sm rounded-2xl border bg-transparent outline-none focus:border-[hsl(var(--primary))] transition-colors placeholder:text-[hsl(var(--muted-foreground))]/50"
                required
              />
            </div>
            
            <div>
              <label className="text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-2 block">备注 (可选)</label>
              <input 
                type="text" 
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="这一笔花了什么？"
                className="w-full px-4 py-2.5 text-sm rounded-2xl border bg-transparent outline-none focus:border-[hsl(var(--primary))] transition-colors placeholder:text-[hsl(var(--muted-foreground))]/50"
              />
            </div>

            {type === 'expense' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-2 block">消费心情</label>
                  <div className="relative">
                    <select 
                      value={emotion}
                      onChange={(e: any) => setEmotion(e.target.value)}
                      className="w-full pl-4 pr-10 py-2.5 text-sm rounded-2xl border bg-transparent outline-none focus:border-[hsl(var(--primary))] transition-colors appearance-none cursor-pointer"
                    >
                      <option value="happy">😊 爽快</option>
                      <option value="neutral">😐 平淡</option>
                      <option value="guilty">😅 内疚</option>
                      <option value="sad">😭 心痛</option>
                    </select>
                    <ChevronDown className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-2 block">必要程度</label>
                  <div className="relative">
                    <select 
                      value={needType}
                      onChange={(e: any) => setNeedType(e.target.value)}
                      className="w-full pl-4 pr-10 py-2.5 text-sm rounded-2xl border bg-transparent outline-none focus:border-[hsl(var(--primary))] transition-colors appearance-none cursor-pointer"
                    >
                      <option value="need">✅ 刚需</option>
                      <option value="want">💡 想要</option>
                      <option value="impulse">⚠️ 冲动</option>
                    </select>
                    <ChevronDown className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] pointer-events-none" />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-2 block">日期</label>
              <input 
                type="date" 
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-2xl border bg-transparent outline-none focus:border-[hsl(var(--primary))] transition-colors"
                required
              />
            </div>

            <button type="submit" className="w-full flex items-center justify-center gap-2 py-3.5 mt-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-2xl font-bold hover:opacity-90 transition-all shadow-md active:scale-[0.98]">
              <Plus className="w-5 h-5" /> 记一笔
            </button>
          </form>
        </div>

        <div className="md:col-span-2">
          <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm h-[calc(100vh-12rem)] flex flex-col">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
              <h3 className="font-semibold">交易流水</h3>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-48">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
                  <input 
                    type="text" 
                    placeholder="搜索分类或备注..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border bg-[hsl(var(--muted))] outline-none focus:border-[hsl(var(--primary))] transition-colors border-transparent"
                  />
                </div>
                <select 
                  value={filterType}
                  onChange={e => setFilterType(e.target.value as any)}
                  className="px-3 py-1.5 text-sm rounded-lg border bg-[hsl(var(--muted))] outline-none focus:border-[hsl(var(--primary))] transition-colors border-transparent"
                >
                  <option value="all">全部</option>
                  <option value="expense">支出</option>
                  <option value="income">收入</option>
                </select>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto pr-2 space-y-3">
              {filteredTransactions.map(tx => (
                <div key={tx.id} className="flex justify-between items-center p-4 border border-[hsl(var(--border))] shadow-sm rounded-2xl">
                  <div>
                    <div className="font-medium flex items-center gap-2">
                      {tx.category} 
                      {tx.note && <span className="text-xs text-[hsl(var(--muted-foreground))] font-normal bg-[hsl(var(--muted))] px-2 py-0.5 rounded-full">{tx.note}</span>}
                    </div>
                    <div className="text-xs text-[hsl(var(--muted-foreground))] mt-1 flex items-center gap-2">
                      <span>{tx.date}</span>
                      {tx.type === 'expense' && tx.emotion && (
                        <span className="opacity-80">{EMOTION_EMOJI[tx.emotion]}</span>
                      )}
                      {tx.type === 'expense' && tx.needType && (
                        <span className={`px-1.5 py-0.5 rounded-sm text-[10px] ${
                          tx.needType === 'need' ? 'bg-blue-500/10 text-blue-600' :
                          tx.needType === 'want' ? 'bg-amber-500/10 text-amber-600' :
                          'bg-rose-500/10 text-rose-600'
                        }`}>{NEED_LABEL[tx.needType]}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`font-semibold ${tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                    <button 
                      onClick={() => deleteTransaction(tx.id)}
                      className="p-2 text-[hsl(var(--muted-foreground))] hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {filteredTransactions.length === 0 && (
                <div className="text-center text-[hsl(var(--muted-foreground))] py-12">
                  没有找到匹配的记录
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

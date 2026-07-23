import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Lock, ArrowRight, Sparkles, Trash2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Link } from 'react-router';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';

const QUICK_PROMPTS = [
  "我这个月在外卖上花了多少钱？",
  "帮我制定一个省钱计划",
  "本月支出最多的类别是什么？"
];

export function Chat() {
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { state, addChatMessage, clearChat } = useStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const chatMessages = state.chatMessages || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !state.isPremium) return;

    const userMsg = inputMessage.trim();
    setInputMessage('');
    addChatMessage({ role: 'user', content: userMsg });
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...chatMessages, { role: 'user', content: userMsg }],
          transactions: state.transactions,
          goals: state.goals,
          aiModel: state.aiModel,
          aiPersona: state.aiPersona,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get reply');
      }

      addChatMessage({ role: 'assistant', content: data.reply });
    } catch (error: any) {
      addChatMessage({ role: 'assistant', content: `[错误]: ${error.message}` });
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    if (!state.isPremium) return;
    setInputMessage(prompt);
  };

  return (
    <div className="h-[calc(100vh-6rem)] md:h-[calc(100vh-2rem)] flex flex-col bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm rounded-3xl overflow-hidden relative">
      {/* Header */}
      <div className="h-16 border-b border-[hsl(var(--border))] flex items-center justify-between px-6 bg-gradient-to-r from-[hsl(var(--muted))]/80 to-[hsl(var(--muted))]/30 backdrop-blur z-10 relative">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[hsl(var(--primary))] to-purple-500 flex items-center justify-center text-white shadow-sm">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base flex items-center gap-1">Pro 智能助手 <Sparkles className="w-4 h-4 text-purple-500" /></h3>
            <div className="text-xs text-[hsl(var(--muted-foreground))]">基于您的实时财务数据提供专业建议</div>
          </div>
        </div>
        <div className="flex items-center">
          {chatMessages.length > 0 && state.isPremium && (
            <button 
              onClick={clearChat} 
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))] transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              清除记录
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-gradient-to-b from-transparent to-[hsl(var(--muted))]/20 relative z-0">
        {!state.isPremium ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 space-y-6">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-2xl text-white mb-2 relative overflow-hidden">
              <div className="absolute inset-0 bg-white/20 blur-xl rounded-full animate-pulse" />
              <Lock className="w-12 h-12 relative z-10" />
            </div>
            <div className="max-w-sm space-y-3">
              <h4 className="font-bold text-2xl text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-500">
                Pro 专属智能助手
              </h4>
              <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
                升级至 Pro 版本，解锁全天候 AI 对话助手。直接向 AI 提问，了解您的消费习惯、获取个性化省钱建议。
              </p>
            </div>
            <Link 
              to="/pricing"
              className="mt-4 flex items-center justify-center gap-2 w-full max-w-xs py-4 bg-[hsl(var(--foreground))] text-[hsl(var(--background))] rounded-3xl font-bold text-lg hover:opacity-90 transition-all active:scale-[0.98] shadow-xl shadow-black/10"
            >
              去升级 <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto w-full pb-4">
            {chatMessages.length === 0 ? (
              <div className="h-[50vh] flex flex-col items-center justify-center text-center p-4">
                <div className="w-20 h-20 rounded-full bg-[hsl(var(--muted))] flex items-center justify-center mb-8 shadow-inner">
                  <Bot className="w-10 h-10 text-[hsl(var(--muted-foreground))]" />
                </div>
                <h4 className="text-xl font-bold mb-2">有什么我可以帮您的？</h4>
                <p className="text-sm font-medium mb-8 text-[hsl(var(--muted-foreground))]">您可以尝试询问以下问题：</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                  {QUICK_PROMPTS.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => handleQuickPrompt(prompt)}
                      className="p-4 text-sm text-left bg-[hsl(var(--background))] border border-[hsl(var(--border))] shadow-sm hover:border-[hsl(var(--primary))] hover:shadow-md hover:text-[hsl(var(--primary))] rounded-3xl transition-all flex items-center justify-between group"
                    >
                      <span className="font-medium">"{prompt}"</span>
                      <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-1" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {chatMessages.map((msg, index) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={index} 
                    className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                      msg.role === 'user' ? 'bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]' : 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                    }`}>
                      {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                    </div>
                    <div className={`max-w-[80%] rounded-3xl px-6 py-4 text-sm md:text-base shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-[hsl(var(--foreground))] text-[hsl(var(--background))] rounded-tr-sm' 
                        : 'bg-[hsl(var(--background))] text-[hsl(var(--foreground))] border border-[hsl(var(--border))] shadow-sm rounded-tl-sm'
                    }`}>
                      {msg.role === 'user' ? (
                        msg.content
                      ) : (
                        <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-[hsl(var(--muted))] prose-pre:border prose-pre:border-[hsl(var(--border))] break-all w-full overflow-x-hidden whitespace-pre-wrap">
                          <ReactMarkdown>{msg.content?.replace(/^```[a-zA-Z]*\n?/i, '').replace(/```$/s, '').trim()}</ReactMarkdown>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
            
            {loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4 mt-6">
                <div className="w-10 h-10 rounded-full bg-[hsl(var(--primary))] flex items-center justify-center shrink-0 text-[hsl(var(--primary-foreground))] shadow-sm">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="bg-[hsl(var(--background))] border border-[hsl(var(--border))] shadow-sm rounded-3xl rounded-tl-sm px-6 py-5 flex items-center gap-2">
                  <div className="w-2 h-2 bg-[hsl(var(--muted-foreground))] rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-[hsl(var(--muted-foreground))] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-[hsl(var(--muted-foreground))] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        )}
      </div>

      {/* Footer Input */}
      {state.isPremium && (
        <div className="p-4 md:p-6 bg-[hsl(var(--card))] border-t border-[hsl(var(--border))] z-10">
          <form onSubmit={handleSendMessage} className="relative flex items-center max-w-3xl mx-auto">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="输入您的财务问题..."
              className="w-full bg-[hsl(var(--muted))] text-base rounded-full pl-6 pr-14 py-4 outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/50 transition-shadow shadow-inner"
              disabled={loading}
            />
            <button 
              type="submit"
              disabled={!inputMessage.trim() || loading}
              className="absolute right-2 p-3 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-full hover:opacity-90 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all shadow-md"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

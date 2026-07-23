import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Sparkles, AlertCircle, Bot, Zap, Lock, ArrowRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Link } from 'react-router';

export function Insights() {
  const { state, setLastInsight, incrementFreeAiUses } = useStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canUseAI = state.isPremium || (state.freeAiUses || 0) < 1;

  const fetchInsights = async () => {
    if (!canUseAI) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactions: state.transactions,
          goals: state.goals,
          aiModel: state.aiModel || 'gemini-2.5-flash',
          aiPersona: state.aiPersona
        })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch insights');
      
      setLastInsight(data.analysis);
      if (!state.isPremium) {
        incrementFreeAiUses();
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">高级 AI 伴跑</h2>
          <p className="text-[hsl(var(--muted-foreground))]">专属财务健康报告与深度消费吐槽</p>
        </div>
      </div>

      <div className="space-y-6">
        {!canUseAI ? (
          <div className="p-8 rounded-3xl border border-[hsl(var(--border))] shadow-sm bg-[hsl(var(--card))] flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden ">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-indigo-500/5" />
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-white shrink-0">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold">试用次数已用完</h3>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  升级至 WealthAI Pro，无限制获取最新的财务分析报告。
                </p>
              </div>
            </div>
            <Link 
              to="/pricing"
              className="shrink-0 flex items-center gap-2 px-6 py-2.5 bg-[hsl(var(--foreground))] text-[hsl(var(--background))] rounded-2xl font-medium hover:opacity-90 transition-opacity relative z-10"
            >
              升级至 Pro <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="flex gap-4">
            <button
              onClick={fetchInsights}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-2xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  正在生成分析...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  生成最新财务体检报告 {(!state.isPremium) && <span className="text-xs opacity-80">(免费试用 1 次)</span>}
                </>
              )}
            </button>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
            <div>
              <div className="font-semibold mb-1">获取分析失败</div>
              <div className="text-sm opacity-90">{error}</div>
            </div>
          </div>
        )}

        {state.lastInsight && (
          <div className="p-8 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
              <Bot className="w-64 h-64" />
            </div>
            <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="w-10 h-10 rounded-full bg-[hsl(var(--primary))] flex items-center justify-center text-[hsl(var(--primary-foreground))]">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg">AI 财务顾问洞察</h3>
                <div className="text-xs text-[hsl(var(--muted-foreground))]">基于您当时的账单数据</div>
              </div>
            </div>
            
            <div className="text-[hsl(var(--foreground))] space-y-4 leading-relaxed relative z-10 break-all w-full overflow-x-hidden whitespace-pre-wrap">
              <ReactMarkdown
                components={{
                  h1: ({node, ...props}) => <h1 className="text-xl font-bold mt-6 mb-4" {...props} />,
                  h2: ({node, ...props}) => <h2 className="text-lg font-bold mt-5 mb-3" {...props} />,
                  h3: ({node, ...props}) => <h3 className="text-base font-bold mt-4 mb-2 text-[hsl(var(--primary))]" {...props} />,
                  p: ({node, ...props}) => <p className="mb-4 text-sm break-all whitespace-pre-wrap" {...props} />,
                  ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-4 text-sm space-y-1" {...props} />,
                  ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-4 text-sm space-y-1" {...props} />,
                  li: ({node, ...props}) => <li className="break-all whitespace-pre-wrap" {...props} />,
                  strong: ({node, ...props}) => <strong className="font-semibold text-[hsl(var(--primary))]" {...props} />,
                }}
              >
                {state.lastInsight?.replace(/^```[a-zA-Z]*\n?/i, '').replace(/```$/s, '').trim()}
              </ReactMarkdown>
            </div>
          </div>
        )}
        
        {!state.lastInsight && !loading && !error && canUseAI && (
          <div className="p-12 text-center border border-dashed rounded-3xl text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))]">
            <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>点击上方按钮，让 AI 为您生成一份深度报告。</p>
          </div>
        )}
      </div>
    </div>
  );
}

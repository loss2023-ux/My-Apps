import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { formatCurrency, cn } from '../lib/utils';
import { Plus, Target, Rocket, Users, Lock } from 'lucide-react';

export function Goals() {
  const { state, addGoal, updateGoalProgress } = useStore();
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [autoSaveStrategy, setAutoSaveStrategy] = useState<'none' | 'round_up' | 'salary_split'>('none');
  const [splitPercentage, setSplitPercentage] = useState('10');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !target || isNaN(Number(target))) return;
    
    addGoal({
      name,
      target: Number(target),
      autoSaveStrategy: state.isPremium ? autoSaveStrategy : 'none',
      splitPercentage: state.isPremium && autoSaveStrategy === 'salary_split' ? Number(splitPercentage) : undefined
    });
    
    setName('');
    setTarget('');
    setAutoSaveStrategy('none');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">目标与自动化</h2>
          <p className="text-[hsl(var(--muted-foreground))]">设立存钱目标，让自动化策略帮你完成</p>
        </div>
        {!state.isPremium && (
          <div className="bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] text-xs px-3 py-1.5 rounded-full flex items-center gap-1">
            <Lock className="w-3 h-3" /> 升级解锁自动化定投
          </div>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1 space-y-4">
          <form onSubmit={handleSubmit} className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm space-y-4">
            <h3 className="font-semibold">新建目标</h3>
            
            <div>
              <label className="text-sm font-medium mb-1 block">目标名称</label>
              <input 
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="例如: 日本游, 换电脑"
                className="w-full px-3 py-2 rounded-lg border bg-transparent outline-none focus:border-[hsl(var(--primary))]"
                required
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-1 block">目标金额</label>
              <input 
                type="number" 
                value={target}
                onChange={e => setTarget(e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-2 rounded-lg border bg-transparent outline-none focus:border-[hsl(var(--primary))]"
                required
              />
            </div>

            <div className={cn("space-y-3", !state.isPremium && "opacity-50 pointer-events-none")}>
              <label className="text-sm font-medium block">自动化策略 (高级版)</label>
              <div className="grid gap-2">
                <button 
                  type="button"
                  onClick={() => setAutoSaveStrategy('none')}
                  className={cn("text-left p-3 border rounded-2xl transition-colors", autoSaveStrategy === 'none' ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5' : '')}
                >
                  <div className="font-medium text-sm">手动存入</div>
                  <div className="text-xs text-[hsl(var(--muted-foreground))]">需要手动打卡更新进度</div>
                </button>
                <button 
                  type="button"
                  onClick={() => setAutoSaveStrategy('round_up')}
                  className={cn("text-left p-3 border rounded-2xl transition-colors", autoSaveStrategy === 'round_up' ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5' : '')}
                >
                  <div className="font-medium text-sm flex items-center gap-1"><Rocket className="w-4 h-4 text-[hsl(var(--primary))]" /> 零头自动存入</div>
                  <div className="text-xs text-[hsl(var(--muted-foreground))]">每笔支出的零头自动汇入目标</div>
                </button>
                <button 
                  type="button"
                  onClick={() => setAutoSaveStrategy('salary_split')}
                  className={cn("text-left p-3 border rounded-2xl transition-colors", autoSaveStrategy === 'salary_split' ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5' : '')}
                >
                  <div className="font-medium text-sm">工资截留</div>
                  <div className="text-xs text-[hsl(var(--muted-foreground))]">发薪日自动截留指定比例</div>
                </button>
              </div>

              {autoSaveStrategy === 'salary_split' && (
                <div>
                  <label className="text-sm font-medium mb-1 block">截留比例 (%)</label>
                  <input 
                    type="number" 
                    value={splitPercentage}
                    onChange={e => setSplitPercentage(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border bg-transparent outline-none focus:border-[hsl(var(--primary))]"
                    min="1" max="100"
                  />
                </div>
              )}
            </div>

            <button type="submit" className="w-full flex items-center justify-center gap-2 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg font-medium hover:opacity-90 transition-opacity mt-4">
              <Plus className="w-4 h-4" /> 创建目标
            </button>
          </form>

          {/* Shared Ledger Teaser */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-[hsl(var(--primary))]/5 to-[hsl(var(--primary))]/10 border border-[hsl(var(--primary))]/20 space-y-3">
            <div className="flex items-center gap-2 font-semibold">
              <Users className="w-5 h-5 text-[hsl(var(--primary))]" />
              伴侣/家庭共享账本
            </div>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
              想和TA一起攒结婚基金？开通高级版即可邀请成员共同记账。
            </p>
            <button className="w-full py-2 bg-[hsl(var(--background))] text-[hsl(var(--foreground))] rounded-lg text-sm font-medium shadow-sm border mt-2">
              {state.isPremium ? '邀请成员' : '解锁高级版'}
            </button>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="space-y-4">
            {state.goals.map(goal => {
              const progress = Math.min((goal.current / goal.target) * 100, 100);
              return (
                <div key={goal.id} className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-lg">{goal.name}</h3>
                      <div className="text-sm text-[hsl(var(--muted-foreground))] flex gap-2 items-center mt-1">
                        <Target className="w-4 h-4" /> 目标: {formatCurrency(goal.target)}
                        {goal.autoSaveStrategy !== 'none' && (
                          <span className="bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] px-2 py-0.5 rounded-full text-xs font-medium ml-2">
                            {goal.autoSaveStrategy === 'round_up' ? '开启零头自动存' : `自动截留 ${goal.splitPercentage}%`}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold">{formatCurrency(goal.current)}</div>
                      <div className="text-sm font-medium text-[hsl(var(--primary))]">{progress.toFixed(1)}%</div>
                    </div>
                  </div>

                  <div className="h-3 bg-[hsl(var(--muted))] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[hsl(var(--primary))] transition-all duration-1000 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap justify-end gap-2 pt-2">
                    {[10, 50, 100, 500].map(amount => (
                      <button 
                        key={amount}
                        onClick={() => updateGoalProgress(goal.id, amount)}
                        className="px-3 py-1.5 bg-[hsl(var(--muted))] hover:bg-[hsl(var(--accent))] rounded-lg text-sm font-medium transition-colors"
                      >
                        +￥{amount}
                      </button>
                    ))}
                    <button 
                      onClick={() => {
                        const amount = prompt('请输入要存入的金额：');
                        if (amount && !isNaN(Number(amount))) {
                          updateGoalProgress(goal.id, Number(amount));
                        }
                      }}
                      className="px-4 py-1.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
                    >
                      自定义
                    </button>
                  </div>
                </div>
              );
            })}
            
            {state.goals.length === 0 && (
              <div className="p-12 text-center rounded-3xl border border-dashed border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]">
                <Target className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>还没有设立任何目标</p>
                <p className="text-sm mt-1">定个小目标，比如先存它一万块！</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

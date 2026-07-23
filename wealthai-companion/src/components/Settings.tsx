import React, { useRef, useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { Download, Upload, Trash2, Crown, Palette, Activity, MonitorSmartphone } from 'lucide-react';
import { format } from 'date-fns';
import { Theme } from '../types';

export function Settings() {
  const { state, setTheme, togglePremium, exportData, exportCSV, importData, clearData, setMonthlyBudget, setAiModel, setAiPersona, validateActivationCode, generateActivationCode } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [activationCode, setActivationCode] = useState('');
  const [devClicks, setDevClicks] = useState(0);
  const [showDevPanel, setShowDevPanel] = useState(false);
  const [newDevCode, setNewDevCode] = useState('');

  const handleTitleClick = () => {
    if (showDevPanel) return;
    const newClicks = devClicks + 1;
    setDevClicks(newClicks);
    if (newClicks >= 5) {
      setShowDevPanel(true);
    }
  };

  const handleGenerateDevCode = () => {
    const code = generateActivationCode();
    setNewDevCode(code);
  };

  const handleUnlock = () => {
    if (validateActivationCode(activationCode)) {
      if (!state.isPremium) togglePremium();
      alert('解锁成功！欢迎使用高级版！');
      setActivationCode('');
    } else {
      alert('无效的激活码，请检查后重试或重新生成。');
    }
  };

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        importData(content);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const themes: { value: Theme; label: string; color: string }[] = [
    { value: 'light', label: '默认亮色', color: 'bg-zinc-100' },
    { value: 'dark', label: '深邃暗色', color: 'bg-zinc-950' },
    { value: 'sakura', label: '樱花粉红', color: 'bg-pink-100' },
    { value: 'ocean', label: '深海湛蓝', color: 'bg-blue-100' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 
          className="text-2xl font-bold tracking-tight select-none cursor-default"
          onClick={handleTitleClick}
        >
          设置 & 备份
        </h2>
        <p className="text-[hsl(var(--muted-foreground))]">管理您的数据和应用偏好</p>
      </div>

      {showDevPanel && (
        <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-purple-600 dark:text-purple-400">🛠 开发者工具 (仅本地可见)</h3>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">生成一次性专属 Pro 激活码，发放给付款用户。</p>
            </div>
            <button
              onClick={handleGenerateDevCode}
              className="px-4 py-2 bg-purple-500 text-white rounded-lg text-sm font-medium hover:bg-purple-600 transition-colors"
            >
              生成新激活码
            </button>
          </div>
          {newDevCode && (
            <div className="p-3 bg-background rounded-lg border border-purple-500/30 flex items-center justify-between">
              <span className="font-mono font-bold tracking-wider">{newDevCode}</span>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(newDevCode);
                  alert('已复制到剪贴板！');
                }}
                className="text-xs text-purple-500 hover:underline font-medium"
              >
                复制
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 max-w-5xl">
        {/* 左列 */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm space-y-6">
            <div className="flex items-center gap-2 font-semibold">
              <Palette className="w-5 h-5 text-indigo-500" />
              主题外观
            </div>
            <div className="grid grid-cols-2 gap-3">
              {themes.map(t => (
                <button
                  key={t.value}
                  onClick={() => setTheme(t.value)}
                  className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${
                    state.theme === t.value 
                      ? 'border-[hsl(var(--primary))] ring-1 ring-[hsl(var(--primary))]' 
                      : 'border-[hsl(var(--border))] hover:border-[hsl(var(--muted-foreground))]'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full border border-black/10 ${t.color}`} />
                  <span className="text-sm font-medium">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm space-y-4">
            <div className="flex items-center gap-2 font-semibold">
              <Activity className="w-5 h-5 text-emerald-500" />
              预算设置
            </div>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
              设置每月预算，以便在概览中跟踪您的支出进度。
            </p>
            <div className="flex gap-2">
              <input 
                type="number"
                placeholder="例如: 5000"
                defaultValue={state.monthlyBudget}
                onBlur={(e) => {
                  const val = Number(e.target.value);
                  if (!isNaN(val) && val > 0) {
                    setMonthlyBudget(val);
                  }
                }}
                className="flex-1 px-3 py-2 rounded-lg border bg-[hsl(var(--muted))] outline-none focus:border-[hsl(var(--primary))] transition-colors border-transparent"
              />
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm space-y-4">
            <div className="flex items-center gap-2 font-semibold">
              <Crown className="w-5 h-5 text-blue-500" />
              AI 性格设置
            </div>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
              选择 AI 助手的性格设定，获得不同风格的财务洞察与对话体验。
            </p>

            <div className="pt-2 space-y-4">
              <div>
                <label className="text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-2 block">AI 助手性格</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    onClick={() => setAiPersona('professional')}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      state.aiPersona === 'professional' || !state.aiPersona
                        ? 'border-[hsl(var(--primary))] ring-1 ring-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5' 
                        : 'border-[hsl(var(--border))] hover:border-[hsl(var(--muted-foreground))]'
                    }`}
                  >
                    <div className="text-sm font-bold mb-1">🧐 专业管家</div>
                    <div className="text-[10px] text-[hsl(var(--muted-foreground))]">客观、专业、冷静</div>
                  </button>
                  <button
                    onClick={() => setAiPersona('sarcastic')}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      state.aiPersona === 'sarcastic'
                        ? 'border-[hsl(var(--primary))] ring-1 ring-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5' 
                        : 'border-[hsl(var(--border))] hover:border-[hsl(var(--muted-foreground))]'
                    }`}
                  >
                    <div className="text-sm font-bold mb-1">😈 毒舌教练</div>
                    <div className="text-[10px] text-[hsl(var(--muted-foreground))]">犀利吐槽、恨铁不成钢</div>
                  </button>
                  <button
                    onClick={() => setAiPersona('gentle')}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      state.aiPersona === 'gentle'
                        ? 'border-[hsl(var(--primary))] ring-1 ring-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5' 
                        : 'border-[hsl(var(--border))] hover:border-[hsl(var(--muted-foreground))]'
                    }`}
                  >
                    <div className="text-sm font-bold mb-1">🌸 知心伴侣</div>
                    <div className="text-[10px] text-[hsl(var(--muted-foreground))]">温柔鼓励、情绪价值</div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 右列 */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold">
                <Crown className={`w-5 h-5 ${state.isPremium ? 'text-amber-500' : 'text-[hsl(var(--muted-foreground))]'}`} />
                订阅状态
              </div>
              <span className={`px-2 py-1 text-xs font-bold rounded-full ${state.isPremium ? 'bg-amber-500/10 text-amber-500' : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'}`}>
                {state.isPremium ? 'PRO 会员' : '免费版'}
              </span>
            </div>
            
            {state.isPremium ? (
              <div className="space-y-4">
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  您已解锁高级版，享有所有 AI 洞察与专业功能。
                </p>
                <button
                  onClick={togglePremium}
                  className="w-full py-2.5 rounded-lg font-medium transition-colors bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))]"
                >
                  取消订阅 (测试用)
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  输入专属激活码以解锁高级版功能。如果您没有激活码，请在“升级至 Pro”页面了解详情。
                </p>
                <div className="flex flex-col xl:flex-row gap-2">
                  <input 
                    type="text"
                    placeholder="输入激活码"
                    value={activationCode}
                    onChange={(e) => setActivationCode(e.target.value)}
                    className="flex-1 px-3 py-2.5 rounded-lg border bg-[hsl(var(--muted))] outline-none focus:border-amber-500 transition-colors border-transparent text-sm uppercase"
                  />
                  <button
                    onClick={handleUnlock}
                    className="px-4 py-2.5 rounded-lg font-medium transition-colors bg-amber-500 text-white hover:bg-amber-600 shrink-0"
                  >
                    验证解锁
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm space-y-4">
            <div className="flex items-center gap-2 font-semibold">
              <Activity className="w-5 h-5 text-rose-500" />
              数据安全与备份
            </div>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
              您的所有数据均安全地保存在本地设备中。为了防止数据丢失，建议定期导出备份。
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={exportData}
                className="flex items-center justify-center gap-2 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg font-medium hover:opacity-90 transition-opacity text-sm"
              >
                <Download className="w-4 h-4" /> 导出 JSON
              </button>

              <button
                onClick={() => {
                  if (!state.isPremium) {
                    alert("导出 CSV 是 Pro 版本专属功能，请先升级！");
                    return;
                  }
                  exportCSV();
                }}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium transition-colors text-sm border ${
                  state.isPremium 
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white border-emerald-500/20' 
                    : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))] opacity-70 cursor-not-allowed'
                }`}
              >
                <Download className="w-4 h-4" /> 导出 CSV {!state.isPremium && <span className="text-[10px] ml-1 px-1 bg-yellow-500/20 text-yellow-600 rounded">Pro</span>}
              </button>
              
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 py-2.5 border border-[hsl(var(--border))] shadow-sm bg-[hsl(var(--card))] hover:bg-[hsl(var(--accent))] rounded-lg font-medium transition-colors text-sm col-span-2"
              >
                <Upload className="w-4 h-4" /> 导入恢复
              </button>
              <input 
                type="file" 
                accept=".json"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
            
            <div className="pt-4 mt-4 border-t border-[hsl(var(--border))] space-y-3">
              {deferredPrompt && (
                <button
                  onClick={handleInstallClick}
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white rounded-lg font-medium transition-colors text-sm border border-emerald-500/20"
                >
                  <MonitorSmartphone className="w-4 h-4" /> 安装应用到设备
                </button>
              )}
              <button
                onClick={clearData}
                className="flex items-center justify-center gap-2 w-full py-2.5 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-lg font-medium transition-colors text-sm"
              >
                <Trash2 className="w-4 h-4" /> 清除数据
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

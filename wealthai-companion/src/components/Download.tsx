import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Download as DownloadIcon, Share, PlusSquare, Apple, Smartphone, Sparkles, ChevronRight, CheckCircle2, MonitorPlay } from 'lucide-react';
import { cn } from '../lib/utils';

export function DownloadPage() {
  const navigate = useNavigate();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);
  const [showDesktopInstructions, setShowDesktopInstructions] = useState(false);

  useEffect(() => {
    // If already in standalone mode, redirect to dashboard
    if (window.matchMedia('(display-mode: standalone)').matches) {
      navigate('/dashboard', { replace: true });
      return;
    }

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      navigate('/dashboard', { replace: true });
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [navigate]);

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowIOSInstructions(true);
      return;
    }

    if (!deferredPrompt) {
      setShowDesktopInstructions(true);
      return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] -mt-4 md:-mt-8 py-8 px-4 relative flex flex-col items-center">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-purple-500/10 to-transparent -z-10" />
      
      <div className="w-full max-w-md mx-auto space-y-8 pt-8">
        {/* Header App Info */}
        <div className="flex gap-5 items-center">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-2xl shadow-purple-500/30 flex-shrink-0">
            <Sparkles className="w-12 h-12 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold tracking-tight">WealthAI</h1>
            <p className="text-[hsl(var(--muted-foreground))] text-sm font-medium mt-1">智能财务与财富管理</p>
            <div className="flex items-center gap-1 mt-2">
              {[1,2,3,4,5].map(i => (
                <svg key={i} className="w-4 h-4 text-amber-400 fill-current" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
              <span className="text-xs text-[hsl(var(--muted-foreground))] ml-1">4.9万个评分</span>
            </div>
          </div>
        </div>

        {/* Install Button */}
        <div className="w-full space-y-4">
          <button 
            onClick={handleInstallClick}
            className="w-full py-4 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-3xl font-bold text-lg shadow-xl hover:opacity-90 transition-all flex items-center justify-center gap-2"
          >
            <DownloadIcon className="w-5 h-5" />
            {isIOS ? '获取 iOS App' : '免费下载安装'}
          </button>
          
          <button 
            onClick={() => {
              localStorage.setItem('hideDownloadApp', 'true');
              window.dispatchEvent(new Event('hideDownloadAppChanged'));
              navigate('/dashboard');
            }}
            className="w-full py-4 bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] rounded-3xl font-bold text-lg hover:bg-[hsl(var(--accent))] transition-all flex items-center justify-center gap-2"
          >
            <MonitorPlay className="w-5 h-5" />
            网页端直接使用
          </button>
          
          <p className="text-center text-xs text-[hsl(var(--muted-foreground))] flex items-center justify-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            安全无毒 • 无需应用商店 • 占用空间小
          </p>
        </div>

        {/* Features Preview */}
        <div className="space-y-4 pt-6">
          <h2 className="text-lg font-bold">新功能特性</h2>
          
          <div className="grid gap-3">
            <FeatureCard 
              title="🤖 专属 AI 理财顾问"
              desc="根据你的收支情况，全天候提供智能存钱与投资建议。"
            />
            <FeatureCard 
              title="🎯 智能存钱目标"
              desc="自动跟进攒钱进度，告别月光，实现财富自由。"
            />
            <FeatureCard 
              title="🔒 数据本地安全"
              desc="你的财务数据只保存在你的设备中，安全可靠。"
            />
          </div>
        </div>
      </div>

      {/* iOS Instructions Modal */}
      {showIOSInstructions && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[hsl(var(--background))] w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 fade-in duration-300">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-500 mb-2">
                <Apple className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold">在 iOS 上安装</h3>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                由于苹果系统限制，请按照以下两步将应用安装到手机：
              </p>
              
              <div className="w-full space-y-3 mt-4">
                <div className="flex items-center gap-4 bg-[hsl(var(--muted))] p-4 rounded-2xl text-left">
                  <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center font-bold text-sm shadow">1</div>
                  <div className="flex-1 text-sm">
                    点击浏览器底部的 <Share className="inline w-4 h-4 mx-1" /> <strong>分享</strong> 按钮
                  </div>
                </div>
                
                <div className="flex items-center gap-4 bg-[hsl(var(--muted))] p-4 rounded-2xl text-left">
                  <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center font-bold text-sm shadow">2</div>
                  <div className="flex-1 text-sm">
                    在菜单中下拉选择 <PlusSquare className="inline w-4 h-4 mx-1" /> <strong>添加到主屏幕</strong>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => {
                  setShowIOSInstructions(false);
                  localStorage.setItem('hideDownloadApp', 'true');
                  window.dispatchEvent(new Event('hideDownloadAppChanged'));
                  navigate('/dashboard', { replace: true });
                }}
                className="w-full py-3.5 bg-[hsl(var(--foreground))] text-[hsl(var(--background))] rounded-2xl font-bold mt-4"
              >
                我知道了，进入应用
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop/Edge Instructions Modal */}
      {showDesktopInstructions && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[hsl(var(--background))] w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 fade-in duration-300">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center text-green-500 mb-2">
                <MonitorPlay className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold">在 Edge/Chrome 安装</h3>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                当前预览环境或浏览器不支持一键安装。请按照以下方法操作：
              </p>
              
              <div className="w-full space-y-3 mt-4 text-left">
                <div className="bg-[hsl(var(--muted))] p-4 rounded-2xl text-sm leading-relaxed">
                  <p className="font-semibold mb-2">方法 1: 使用新标签页打开安装</p>
                  <p>1. 点击平台右上角的 <strong>在新标签页中打开</strong> (🔗 图标)</p>
                  <p>2. 在新打开的网页地址栏右侧，点击 <strong>应用可用</strong> 或 <strong>安装应用</strong> (➕) 图标。</p>
                </div>
                
                <div className="bg-[hsl(var(--muted))] p-4 rounded-2xl text-sm leading-relaxed">
                  <p className="font-semibold mb-2">方法 2: 浏览器菜单安装</p>
                  <p>点击浏览器右上角的 <strong>...</strong> 菜单，选择 <strong>应用 (Apps)</strong> -&gt; <strong>将此站点作为应用安装 (Install this site as an app)</strong>。</p>
                </div>
              </div>

              <button 
                onClick={() => {
                  setShowDesktopInstructions(false);
                  localStorage.setItem('hideDownloadApp', 'true');
                  window.dispatchEvent(new Event('hideDownloadAppChanged'));
                  navigate('/dashboard', { replace: true });
                }}
                className="w-full py-3.5 bg-[hsl(var(--foreground))] text-[hsl(var(--background))] rounded-2xl font-bold mt-4"
              >
                我知道了，进入应用
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-3xl p-4 flex gap-4 items-start shadow-sm">
      <div className="flex-1">
        <h4 className="font-semibold text-[hsl(var(--foreground))] mb-1">{title}</h4>
        <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

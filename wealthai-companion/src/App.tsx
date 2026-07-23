import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router';
import { 
  Home, 
  Wallet, 
  Target, 
  Sparkles, 
  Settings as SettingsIcon,
  Users
} from 'lucide-react';
import { StoreProvider } from './store/useStore';
import { cn } from './lib/utils';
import { Dashboard } from './components/Dashboard';
import { Ledger } from './components/Ledger';
import { Goals } from './components/Goals';
import { Insights } from './components/Insights';
import { Settings } from './components/Settings';
import { Pricing } from './components/Pricing';
import { Chat } from './components/Chat';
import { DownloadPage } from './components/Download';
import { useStore } from './store/useStore';
import { MessageSquare, Download as DownloadIcon } from 'lucide-react';

function Layout({ children }: { children: React.ReactNode }) {
  const { state } = useStore();
  const [isStandalone, setIsStandalone] = React.useState(false);
  const [hideDownload, setHideDownload] = React.useState(false);

  React.useEffect(() => {
    const checkStandalone = () => {
      setIsStandalone(
        window.matchMedia('(display-mode: standalone)').matches || 
        ('standalone' in window.navigator && (window.navigator as any).standalone)
      );
    };
    
    const checkHideDownload = () => {
      setHideDownload(localStorage.getItem('hideDownloadApp') === 'true');
    };
    
    checkStandalone();
    checkHideDownload();
    
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    mediaQuery.addEventListener('change', checkStandalone);
    window.addEventListener('hideDownloadAppChanged', checkHideDownload);
    
    return () => {
      mediaQuery.removeEventListener('change', checkStandalone);
      window.removeEventListener('hideDownloadAppChanged', checkHideDownload);
    };
  }, []);
  
  return (
    <div className={cn(
      "h-screen w-full overflow-hidden flex items-center justify-center transition-colors duration-500",
      isStandalone ? "bg-[hsl(var(--background))]" : "bg-[hsl(var(--muted))] sm:p-4 md:p-6 lg:p-8"
    )}>
      <div className={cn(
        "flex h-full w-full max-w-[1600px] overflow-hidden bg-[hsl(var(--background))] relative transition-all duration-500",
        !isStandalone && "sm:rounded-[2rem] md:rounded-[2.5rem] sm:shadow-2xl sm:border border-[hsl(var(--border))]"
      )}>
        {/* Sidebar */}
      <nav className="w-64 border-r border-[hsl(var(--border))] bg-[hsl(var(--card))] hidden md:flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold text-[hsl(var(--foreground))] flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[hsl(var(--primary))]" />
            WealthAI
            {state.isPremium && (
              <span className="text-[10px] bg-gradient-to-r from-amber-200 to-yellow-400 text-yellow-900 px-1.5 py-0.5 rounded font-black tracking-wider uppercase ml-1">
                Pro
              </span>
            )}
          </h1>
        </div>
        <div className="flex-1 px-4 space-y-2">
          <NavItem to="/dashboard" icon={<Home className="w-5 h-5" />} label="概览" />
          <NavItem to="/ledger" icon={<Wallet className="w-5 h-5" />} label="记账" />
          <NavItem to="/goals" icon={<Target className="w-5 h-5" />} label="目标 & 自动化" />
          <NavItem to="/insights" icon={<Sparkles className="w-5 h-5" />} label="AI 洞察" />
          <NavItem to="/chat" icon={<MessageSquare className="w-5 h-5" />} label="AI 助手" />
          {(!isStandalone && !hideDownload) && (
            <NavItem to="/" icon={<DownloadIcon className="w-5 h-5" />} label="下载 App" />
          )}
          <NavItem to="/settings" icon={<SettingsIcon className="w-5 h-5" />} label="设置 & 备份" />
        </div>
        
        {!state.isPremium && (
          <div className="p-4">
            <NavLink
              to="/pricing"
              className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-2xl font-medium hover:opacity-90 transition-opacity"
            >
              <Sparkles className="w-4 h-4" />
              升级至 Pro
            </NavLink>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-4 md:p-8 pb-24 md:pb-8">
          {children}
        </div>
      </main>

      {/* Mobile Nav */}
      <nav className="fixed bottom-0 w-full border-t border-[hsl(var(--border))] bg-[hsl(var(--card))] md:hidden flex justify-around p-3 pb-safe z-50 overflow-x-auto gap-2">
        <MobileNavItem to="/dashboard" icon={<Home className="w-5 h-5" />} label="概览" />
        <MobileNavItem to="/ledger" icon={<Wallet className="w-5 h-5" />} label="记账" />
        <MobileNavItem to="/goals" icon={<Target className="w-5 h-5" />} label="目标" />
        <MobileNavItem to="/insights" icon={<Sparkles className="w-5 h-5" />} label="洞察" />
        <MobileNavItem to="/chat" icon={<MessageSquare className="w-5 h-5" />} label="助手" />
        {(!isStandalone && !hideDownload) && (
          <MobileNavItem to="/" icon={<DownloadIcon className="w-5 h-5" />} label="下载" />
        )}
        <MobileNavItem to="/settings" icon={<SettingsIcon className="w-5 h-5" />} label="设置" />
      </nav>
      </div>
    </div>
  );
}

function NavItem({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => cn(
        "flex items-center gap-3 px-4 py-3 rounded-2xl transition-colors font-medium",
        isActive 
          ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]" 
          : "text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--accent-foreground))]"
      )}
    >
      {icon}
      {label}
    </NavLink>
  );
}

function MobileNavItem({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => cn(
        "flex flex-col items-center gap-1 p-2 rounded-2xl transition-colors",
        isActive 
          ? "text-[hsl(var(--primary))]" 
          : "text-[hsl(var(--muted-foreground))]"
      )}
    >
      {icon}
      <span className="text-[10px] font-medium">{label}</span>
    </NavLink>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DownloadPage />} />
          <Route path="/*" element={
            <Layout>
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/ledger" element={<Ledger />} />
                <Route path="/goals" element={<Goals />} />
                <Route path="/insights" element={<Insights />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/pricing" element={<Pricing />} />
              </Routes>
            </Layout>
          } />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}

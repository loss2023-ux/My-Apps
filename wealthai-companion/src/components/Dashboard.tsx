import React from 'react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../lib/utils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { ArrowDownRight, ArrowUpRight, Wallet, Plus } from 'lucide-react';
import { Link } from 'react-router';

export function Dashboard() {
  const { state } = useStore();
  const { transactions, monthlyBudget } = state;

  const currentMonth = new Date().toISOString().slice(0, 7); // 'yyyy-MM'
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
  const balance = totalIncome - totalExpense;
  
  const currentMonthExpense = transactions
    .filter(t => t.type === 'expense' && t.date.startsWith(currentMonth))
    .reduce((acc, curr) => acc + curr.amount, 0);
  const budgetProgress = monthlyBudget ? Math.min(100, (currentMonthExpense / monthlyBudget) * 100) : 0;

  const expensesByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);

  const pieData = Object.entries(expensesByCategory).map(([name, value]) => ({ name, value }));
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#ffc658'];

  const trendData = transactions.reduce((acc, curr) => {
    // extract date without time
    const dateStr = curr.date.split(' ')[0];
    if (!acc[dateStr]) {
      acc[dateStr] = { date: dateStr, income: 0, expense: 0 };
    }
    if (curr.type === 'income') {
      acc[dateStr].income += curr.amount;
    } else {
      acc[dateStr].expense += curr.amount;
    }
    return acc;
  }, {} as Record<string, { date: string, income: number, expense: number }>);

  // sort by date ascending
  const sortedTrendData = Object.values(trendData).sort((a, b) => a.date.localeCompare(b.date)).slice(-7); // Last 7 days with data

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">财务概览</h2>
        <p className="text-[hsl(var(--muted-foreground))]">掌握您的整体财务状况</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm">
          <div className="flex items-center gap-2 text-[hsl(var(--muted-foreground))] mb-2">
            <Wallet className="w-4 h-4" />
            <span>总资产净值</span>
          </div>
          <div className="text-3xl font-bold">{formatCurrency(balance)}</div>
        </div>
        <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm">
          <div className="flex items-center gap-2 text-[hsl(var(--muted-foreground))] mb-2">
            <ArrowDownRight className="w-4 h-4 text-emerald-500" />
            <span>总收入</span>
          </div>
          <div className="text-3xl font-bold text-emerald-500">{formatCurrency(totalIncome)}</div>
        </div>
        <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm">
          <div className="flex items-center gap-2 text-[hsl(var(--muted-foreground))] mb-2">
            <ArrowUpRight className="w-4 h-4 text-rose-500" />
            <span>总支出</span>
          </div>
          <div className="text-3xl font-bold text-rose-500">{formatCurrency(totalExpense)}</div>
        </div>
      </div>

      {monthlyBudget && (
        <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm">
          <div className="flex justify-between items-end mb-2">
            <div className="flex items-center gap-2 text-[hsl(var(--muted-foreground))]">
              <span className="font-semibold text-[hsl(var(--foreground))]">本月预算</span>
              <span>{formatCurrency(currentMonthExpense)} / {formatCurrency(monthlyBudget)}</span>
            </div>
            <div className={`text-sm font-medium ${budgetProgress > 90 ? 'text-rose-500' : 'text-emerald-500'}`}>
              {budgetProgress >= 100 ? '已超支' : `剩余 ${formatCurrency(monthlyBudget - currentMonthExpense)}`}
            </div>
          </div>
          <div className="h-3 w-full bg-[hsl(var(--muted))] rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${budgetProgress > 90 ? 'bg-rose-500' : budgetProgress > 75 ? 'bg-amber-500' : 'bg-emerald-500'}`}
              style={{ width: `${budgetProgress}%` }}
            />
          </div>
        </div>
      )}

      {sortedTrendData.length > 0 && (
        <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm h-[350px] flex flex-col">
          <h3 className="font-semibold mb-4">最近收支趋势 (最近 7 天活跃数据)</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sortedTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(val) => `￥${val}`} />
                <Tooltip 
                  cursor={{ fill: 'hsl(var(--muted))' }}
                  contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="income" name="收入" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="expense" name="支出" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* We will add Wealth Projection before the pie chart on desktop, making it full width or part of a new row */}
      </div>

      <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm relative overflow-hidden">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">PRO</span>
              AI 财富健康预测
            </h3>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">基于您的收支习惯，预测未来一年的资产走势</p>
          </div>
        </div>
        
        {!state.isPremium ? (
          <div className="relative h-[250px] w-full rounded-2xl bg-gradient-to-r from-emerald-500/10 to-blue-500/10 flex items-center justify-center overflow-hidden border border-dashed border-[hsl(var(--border))]">
            {/* Blurry background simulation */}
            <div className="absolute inset-0 opacity-40 blur-sm flex flex-col items-center justify-end pb-8">
              <svg viewBox="0 0 100 20" className="w-full h-full preserve-3d" preserveAspectRatio="none">
                <path d="M0,20 L0,15 Q25,0 50,10 T100,5 L100,20 Z" fill="currentColor" className="text-emerald-500/20" />
              </svg>
            </div>
            
            <div className="relative z-10 text-center space-y-4 bg-white/90 dark:bg-black/80 p-6 rounded-3xl shadow-lg border border-[hsl(var(--border))] backdrop-blur-md max-w-sm mx-4">
              <div className="mx-auto w-12 h-12 bg-amber-100 dark:bg-amber-900/30 text-amber-500 rounded-full flex items-center justify-center mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
              </div>
              <h4 className="font-bold text-lg">解锁专业财务预测</h4>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                升级至高级版，获取基于 AI 模型驱动的资产增长预测、消费漏洞预警与专属理财建议。
              </p>
              <Link to="/pricing" className="inline-block mt-2 w-full py-2.5 bg-amber-500 text-white rounded-lg font-medium hover:bg-amber-600 transition-colors shadow-sm">
                升级高级版
              </Link>
            </div>
          </div>
        ) : (
          <div className="h-[250px] w-full mt-4 flex items-center justify-center border border-[hsl(var(--border))] shadow-sm rounded-2xl bg-[hsl(var(--muted)/0.3)]">
            <div className="text-center">
               <div className="text-emerald-500 mb-2">
                 <svg className="w-12 h-12 mx-auto" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
               </div>
               <h4 className="font-medium text-lg">资产稳步增长中</h4>
               <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1 max-w-md mx-auto">
                 根据您目前的储蓄率（约 {totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0}%），预计在未来 12 个月内，您的净资产将额外增长 {formatCurrency((totalIncome - totalExpense) * 12)}。继续保持！
               </p>
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm h-[400px] flex flex-col">
          <h3 className="font-semibold mb-4">支出分类统计</h3>
          {pieData.length > 0 ? (
            <div className="flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-[hsl(var(--muted-foreground))]">
              暂无支出数据
            </div>
          )}
        </div>

        <div className="p-6 rounded-3xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">最近交易</h3>
            <Link 
              to="/ledger" 
              className="text-xs font-medium text-[hsl(var(--primary))] hover:underline flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> 记一笔
            </Link>
          </div>
          <div className="flex-1 overflow-y-auto space-y-4">
            {transactions.slice(0, 5).map(tx => (
              <div key={tx.id} className="flex justify-between items-center p-3 hover:bg-[hsl(var(--muted))] rounded-lg transition-colors">
                <div>
                  <div className="font-medium">{tx.category}</div>
                  <div className="text-xs text-[hsl(var(--muted-foreground))]">{tx.date}</div>
                </div>
                <div className={`font-semibold ${tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                </div>
              </div>
            ))}
            {transactions.length === 0 && (
              <div className="text-center text-[hsl(var(--muted-foreground))] py-8 flex flex-col items-center">
                <p className="mb-3">暂无交易记录</p>
                <Link to="/ledger" className="px-4 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-full text-sm font-medium hover:opacity-90 transition-opacity">
                  去记账
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

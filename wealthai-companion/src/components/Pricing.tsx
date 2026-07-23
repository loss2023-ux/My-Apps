import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Check, Sparkles, Zap, Shield, ArrowRight, X, QrCode, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';

export function Pricing() {
  const { state, togglePremium, generateActivationCode } = useStore();
  const navigate = useNavigate();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [plan, setPlan] = useState<'month' | 'year'>('month');
  const [paymentMethod, setPaymentMethod] = useState<'wechat' | 'alipay'>('wechat');
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const handleSubscribeClick = () => {
    if (state.isPremium) {
      navigate('/insights');
      return;
    }
    setShowPaymentModal(true);
  };

  const developerQrCode = (import.meta as any).env.VITE_PAYMENT_QR_CODE;

  const handleCreateOrder = async () => {
    setLoading(true);
    try {
      // 模拟调用接口获取二维码
      await new Promise(resolve => setTimeout(resolve, 800));
      setQrCode("mock_qr_code");
    } catch (error) {
      alert("支付请求失败，请检查网络连接");
    } finally {
      setLoading(false);
    }
  };

  const handlePaid = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setPaymentSuccess(true);
    }, 1000);
  };

  const handleCopyAndGo = () => {
    setShowPaymentModal(false);
    setPaymentSuccess(false);
    setQrCode(null);
    navigate('/settings');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="text-center space-y-4 pt-8">
        <h2 className="text-4xl font-bold tracking-tight">升级至 WealthAI Pro</h2>
        <p className="text-lg text-[hsl(var(--muted-foreground))]">
          解锁高级 AI 财务洞察与专业功能，加速您的财富积累之旅。
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Free Tier */}
        <div className="p-8 rounded-3xl border border-[hsl(var(--border))] shadow-sm bg-[hsl(var(--card))] flex flex-col">
          <div className="mb-8">
            <h3 className="text-2xl font-bold mb-2">基础版</h3>
            <div className="text-[hsl(var(--muted-foreground))]">适合个人日常记账使用</div>
            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-bold">￥0</span>
              <span className="text-[hsl(var(--muted-foreground))]">/ 永久免费</span>
            </div>
          </div>
          
          <ul className="space-y-4 mb-8 flex-1">
            <FeatureItem text="无限量本地记账与数据存储" />
            <FeatureItem text="基础存钱目标管理" />
            <FeatureItem text="基础可视化数据图表" />
            <FeatureItem text="JSON 格式数据导入与导出" />
            <FeatureItem text="PWA 离线桌面版支持" />
            <FeatureItem text="AI 洞察试用 (1次)" />
          </ul>

          <button 
            disabled
            className="w-full py-3 rounded-2xl border border-[hsl(var(--border))] shadow-sm bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] font-medium cursor-not-allowed"
          >
            当前版本
          </button>
        </div>

        {/* Pro Tier */}
        <div className="p-8 rounded-3xl border-2 border-[hsl(var(--primary))] bg-[hsl(var(--card))] relative flex flex-col shadow-xl shadow-[hsl(var(--primary))]/5">
          <div className="absolute top-0 right-8 -translate-y-1/2">
            <span className="bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] px-3 py-1 rounded-full text-sm font-bold tracking-wide shadow-sm flex items-center gap-1">
              <Sparkles className="w-4 h-4" /> 最受欢迎
            </span>
          </div>

          <div className="mb-8">
            <h3 className="text-2xl font-bold mb-2">Pro 专业版</h3>
            <div className="text-[hsl(var(--muted-foreground))]">完整的 AI 财务伴跑管家</div>
            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-bold">￥29</span>
              <span className="text-[hsl(var(--muted-foreground))]">/ 月</span>
            </div>
            <div className="text-sm text-[hsl(var(--muted-foreground))] mt-1">或 ￥299/年 (省 14%)</div>
          </div>
          
          <ul className="space-y-4 mb-8 flex-1">
            <FeatureItem text="包含基础版所有功能" />
            <FeatureItem text="无限制获取 AI 财务健康体检报告" highlight />
            <FeatureItem text="定制化 AI 存钱策略与消费吐槽" highlight />
            <FeatureItem text="一键导出为 CSV (Excel 支持)" highlight />
            <FeatureItem text="多模型支持 (Gemini, DeepSeek 等)" />
            <FeatureItem text="多设备实时云端同步 (即将推出)" />
          </ul>

          <button 
            onClick={handleSubscribeClick}
            className="w-full py-3 rounded-2xl bg-[hsl(var(--foreground))] text-[hsl(var(--background))] hover:opacity-90 font-medium transition-opacity flex items-center justify-center gap-2"
          >
            {state.isPremium ? '已订阅 Pro (管理订阅)' : '立即订阅 Pro'} <ArrowRight className="w-5 h-5" />
          </button>
          
          {!state.isPremium && (
            <p className="text-xs text-center text-[hsl(var(--muted-foreground))] mt-4">
              支持 微信支付 / 支付宝
            </p>
          )}
        </div>
      </div>
      
      <div className="p-6 rounded-3xl bg-[hsl(var(--muted))] border border-[hsl(var(--border))] shadow-sm text-sm text-[hsl(var(--muted-foreground))] flex items-start gap-4">
        <Shield className="w-6 h-6 shrink-0 text-[hsl(var(--primary))]" />
        <div>
          <h4 className="font-semibold text-[hsl(var(--foreground))] mb-1">给开发者的商业化建议 (如何接真实支付)</h4>
          <p className="mb-2">本项目前端已支持完整的 Pro 状态管理。若您需要上线此项目并产生真实收入：</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>国内用户</strong>：建议对接<strong>支付宝当面付</strong>或<strong>微信支付 Native</strong>，后端可通过 Node.js SDK 监听回调并修改数据库中的 Pro 状态。</li>
            <li><strong>海外用户</strong>：建议在 <code>handleSubscribe</code> 中调用 <strong>Stripe Checkout</strong> 接口，使用 Stripe Webhooks 验证支付成功。</li>
          </ul>
        </div>
      </div>

      {/* 支付弹窗 */}
      <AnimatePresence>
        {showPaymentModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-[hsl(var(--background))] w-full max-w-md rounded-3xl p-6 shadow-2xl relative border border-[hsl(var(--border))] overflow-hidden"
            >
              {!paymentSuccess && (
                <button 
                  onClick={() => { setShowPaymentModal(false); setQrCode(null); }}
                  className="absolute right-6 top-6 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] z-10"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
              
              <AnimatePresence mode="wait">
                {paymentSuccess ? (
                  <motion.div 
                    key="success"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-8 space-y-4 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", bounce: 0.5 }}
                      className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-white mb-2 shadow-lg shadow-blue-500/30"
                    >
                      <Shield className="w-8 h-8" />
                    </motion.div>
                    <h3 className="text-2xl font-bold text-[hsl(var(--foreground))]">最后一步：获取激活码</h3>
                    <p className="text-[hsl(var(--muted-foreground))] mb-2">感谢您的支持！请联系开发者并发送支付截图，我们将为您手动发放 Pro 激活码。</p>
                    
                    <div className="bg-[hsl(var(--muted))] border border-[hsl(var(--border))] shadow-sm rounded-2xl p-4 w-full text-left space-y-3 mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[hsl(var(--muted-foreground))]">开发者微信号</span>
                        <span className="font-medium font-mono select-all">{(import.meta as any).env.VITE_DEV_WECHAT || '18771668270'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[hsl(var(--muted-foreground))]">开发者邮箱</span>
                        <span className="font-medium select-all">{(import.meta as any).env.VITE_DEV_EMAIL || 'loss2023@163.com'}</span>
                      </div>
                    </div>
                    
                    <p className="text-xs text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-md text-left w-full mb-6 leading-relaxed">
                      由于此版本未连接自动发卡后端，需要人工确认，请您耐心等待。
                    </p>
                    
                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleCopyAndGo}
                      className="w-full py-3.5 rounded-2xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-semibold transition-all shadow-md flex items-center justify-center gap-2"
                    >
                      好的，前往设置页面
                    </motion.button>
                  </motion.div>
                ) : !qrCode ? (
                  <motion.div key="checkout" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <Shield className="w-5 h-5 text-[hsl(var(--primary))]" /> 收银台
                    </h3>
                    <div className="space-y-3">
                  <div className="text-sm font-semibold text-[hsl(var(--muted-foreground))]">选择套餐</div>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => setPlan('month')}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${plan === 'month' ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10' : 'border-[hsl(var(--border))] bg-transparent'}`}
                    >
                      <div className="font-bold text-lg mb-1">￥29<span className="text-sm text-[hsl(var(--muted-foreground))]">/月</span></div>
                      <div className="text-xs text-[hsl(var(--muted-foreground))]">月度会员</div>
                    </button>
                    <button 
                      onClick={() => setPlan('year')}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${plan === 'year' ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10' : 'border-[hsl(var(--border))] bg-transparent'}`}
                    >
                      <div className="font-bold text-lg mb-1">￥299<span className="text-sm text-[hsl(var(--muted-foreground))]">/年</span></div>
                      <div className="text-xs text-emerald-500 font-medium">省 14% (约 ￥25/月)</div>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-semibold text-[hsl(var(--muted-foreground))]">支付方式</div>
                  <div className="space-y-2">
                    <button 
                      onClick={() => setPaymentMethod('wechat')}
                      className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${paymentMethod === 'wechat' ? 'border-emerald-500 bg-emerald-500/10' : 'border-[hsl(var(--border))] bg-transparent'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white">微信</div>
                        <span className="font-medium">微信支付</span>
                      </div>
                      {paymentMethod === 'wechat' && <Check className="w-5 h-5 text-emerald-500" />}
                    </button>
                    <button 
                      onClick={() => setPaymentMethod('alipay')}
                      className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${paymentMethod === 'alipay' ? 'border-blue-500 bg-blue-500/10' : 'border-[hsl(var(--border))] bg-transparent'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">支</div>
                        <span className="font-medium">支付宝</span>
                      </div>
                      {paymentMethod === 'alipay' && <Check className="w-5 h-5 text-blue-500" />}
                    </button>
                  </div>
                </div>

                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCreateOrder}
                    disabled={loading}
                    className="w-full py-4 rounded-2xl bg-[hsl(var(--foreground))] text-[hsl(var(--background))] hover:opacity-90 font-semibold text-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 relative overflow-hidden"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> 
                        处理中...
                      </div>
                    ) : `确认支付 ￥${plan === 'year' ? '299' : '29'}`}
                  </motion.button>
                </motion.div>
              ) : (
                <motion.div key="qrcode" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-center space-y-6 py-4">
                  <div className="text-lg font-medium">请使用 {paymentMethod === 'wechat' ? '微信' : '支付宝'} 扫码支付</div>
                  <div className="w-48 h-48 mx-auto bg-white rounded-2xl flex items-center justify-center border-4 border-[hsl(var(--muted))] p-2 relative shadow-sm overflow-hidden">
                    {developerQrCode ? (
                      <img src={developerQrCode} alt="Payment QR Code" className="w-full h-full object-contain" />
                    ) : (
                      <>
                        <QrCode className="w-full h-full text-gray-800 opacity-20" />
                        <div className="absolute inset-0 flex items-center justify-center flex-col">
                          <span className="text-xs text-gray-500 font-bold bg-white/90 px-3 py-1.5 rounded-full shadow-sm text-center">开发者的收款码<br/>请在 .env 中配置<br/>VITE_PAYMENT_QR_CODE</span>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="text-3xl font-bold text-[hsl(var(--foreground))] mb-4">￥{plan === 'year' ? '299.00' : '29.00'}</div>
                  
                  <div className="flex flex-col gap-3">
                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handlePaid}
                      disabled={loading}
                      className="w-full py-3.5 rounded-2xl bg-emerald-500 text-white font-semibold transition-all shadow-md flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : '我已完成支付'}
                    </motion.button>
                    
                    <button 
                      onClick={() => setQrCode(null)}
                      disabled={loading}
                      className="text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
                    >
                      返回重新选择
                    </button>
                  </div>
                </motion.div>
              )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FeatureItem({ text, highlight = false }: { text: string, highlight?: boolean }) {
  return (
    <li className="flex items-start gap-3">
      <div className={`mt-0.5 rounded-full p-1 ${highlight ? 'bg-[hsl(var(--primary))]/20 text-[hsl(var(--primary))]' : 'bg-emerald-500/10 text-emerald-500'}`}>
        <Check className="w-3 h-3" />
      </div>
      <span className={highlight ? 'font-medium' : ''}>{text}</span>
    </li>
  );
}

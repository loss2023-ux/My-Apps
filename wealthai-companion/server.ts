import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import { AlipaySdk } from "alipay-sdk";
import fs from "fs";

// 微信支付 Node.js v3 SDK
// import WxPay from "wechatpay-node-v3"; // 如果有微信私钥和证书则取消注释

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // 初始化支付宝 SDK (需填写你的商户信息)
  const alipaySdk = new AlipaySdk({
    appId: process.env.ALIPAY_APP_ID || "你的支付宝APPID",
    privateKey: process.env.ALIPAY_PRIVATE_KEY || "你的应用私钥",
    alipayPublicKey: process.env.ALIPAY_PUBLIC_KEY || "支付宝公钥",
    gateway: "https://openapi.alipay.com/gateway.do" // 沙箱环境可改为 dev 结尾
  });

  // 初始化微信支付 SDK (示例)
  // const wxpay = new WxPay({
  //   appid: process.env.WXPAY_APP_ID,
  //   mchid: process.env.WXPAY_MCH_ID,
  //   publicKey: fs.readFileSync('./apiclient_cert.pem'),
  //   privateKey: fs.readFileSync('./apiclient_key.pem'),
  // });

  // AI Insight API Endpoint
  app.post("/api/analyze", async (req, res) => {
    try {
      const { transactions, goals, aiPersona } = req.body;
      const openaiApiKey = process.env.OPENAI_API_KEY;
      const openaiBaseUrl = process.env.OPENAI_BASE_URL || "https://api.siliconflow.cn/v1";
      const modelToUse = process.env.AI_MODEL || "deepseek-ai/DeepSeek-V3";
      
      const personaName = aiPersona || "professional";
      
      if (!openaiApiKey) {
        return res.status(400).json({ error: "未配置 OPENAI_API_KEY 环境变量。" });
      }
      
      let personaDescription = "既专业又客观的财务顾问";
      if (personaName === "sarcastic") {
        personaDescription = "毒舌且苛刻的财务批评家（恨铁不成钢的语气，会吐槽用户的不良消费习惯）";
      } else if (personaName === "gentle") {
        personaDescription = "温柔知心的理财伴侣（充满鼓励和同理心，给用户情绪价值）";
      }
      
      const prompt = `
作为一位${personaDescription}，请分析以下用户的财务数据，并给出一份专属的财务健康报告。
报告需要包含：
1. 对用户消费习惯的点评（请绝对贴合你【${personaDescription}】的人设语气）。
2. 具体的财务优化建议（如何省钱、如何更好地达成目标）。
3. 整体财务健康评分（0-100）。

用户近期账单数据：
${JSON.stringify(transactions.slice(0, 50))}

用户设定的财务目标：
${JSON.stringify(goals)}

请使用Markdown格式输出。
`;

      const openai = new OpenAI({
        apiKey: openaiApiKey,
        baseURL: openaiBaseUrl,
      });
      const response = await openai.chat.completions.create({
        model: modelToUse,
        messages: [{ role: "user", content: prompt }],
      });
      let insightText = response.choices[0]?.message?.content || "";
      
      // Remove markdown code block wrappers if the model returns them
      insightText = insightText.trim();
      insightText = insightText.replace(/^```[a-zA-Z]*\s*/i, '');
      insightText = insightText.replace(/```$/s, '');
      insightText = insightText.trim();
      
      res.json({ analysis: insightText });
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: e.message || "Failed to generate AI insight" });
    }
  });

  // AI Chat API Endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, transactions, goals, aiPersona } = req.body;
      const openaiApiKey = process.env.OPENAI_API_KEY;
      const openaiBaseUrl = process.env.OPENAI_BASE_URL || "https://api.siliconflow.cn/v1";
      const modelToUse = process.env.AI_MODEL || "deepseek-ai/DeepSeek-V3";
      
      const personaName = aiPersona || "professional";
      
      if (!openaiApiKey) {
        return res.status(400).json({ error: "未配置 OPENAI_API_KEY 环境变量。" });
      }
      
      let personaDescription = "专业的私人财务顾问";
      if (personaName === "sarcastic") {
        personaDescription = "毒舌且苛刻的财务伴跑（说话犀利、恨铁不成钢，专门打击过度消费）";
      } else if (personaName === "gentle") {
        personaDescription = "温柔知心的理财伴侣（总是提供情绪价值、鼓励用户的微小进步）";
      }

      const systemPrompt = `你是一个${personaDescription}。
这里是用户的财务数据上下文：
【账单记录】：${JSON.stringify(transactions.slice(0, 50))}
【存钱目标】：${JSON.stringify(goals)}

请根据这些数据回答用户。你的语气必须严格符合【${personaDescription}】的设定。`;

      const openai = new OpenAI({
        apiKey: openaiApiKey,
        baseURL: openaiBaseUrl,
      });
         
      const openaiMessages = [
        { role: "system", content: systemPrompt },
        ...messages.map((m: any) => ({ role: m.role, content: m.content }))
      ];

      const response = await openai.chat.completions.create({
        model: modelToUse,
        messages: openaiMessages as any,
      });
      let replyText = response.choices[0]?.message?.content || "";

      // Remove markdown code block wrappers if the model returns them
      replyText = replyText.trim();
      replyText = replyText.replace(/^```[a-zA-Z]*\s*/i, '');
      replyText = replyText.replace(/```$/s, '');
      replyText = replyText.trim();

      res.json({ reply: replyText });
    } catch (e: any) {
      console.error("Chat API Error:", e);
      res.status(500).json({ error: e.message || "Failed to generate AI reply" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // =========================================================================
  // 商业化：国内支付对接（微信支付 / 支付宝）核心流程
  // =========================================================================

  // 1. 创建订单接口 (由 App/前端 点击购买时调用)
  app.post("/api/pay/create", async (req, res) => {
    try {
      const { paymentMethod, plan } = req.body; // 'alipay' | 'wechat', plan: 'month' | 'year'
      
      const outTradeNo = `ORDER_${Date.now()}`;
      const amount = plan === 'year' ? '299.00' : '29.00';
      const subject = `WealthAI Pro - ${plan === 'year' ? '年度' : '月度'}会员`;

      if (paymentMethod === 'alipay') {
        // 调用支付宝当面付 (扫码支付)
        const alipayResult = await alipaySdk.exec("alipay.trade.precreate", {
          bizContent: {
            outTradeNo: outTradeNo,
            totalAmount: amount,
            subject: subject,
          },
          notifyUrl: "https://your-domain.com/api/pay/alipay-notify" // 替换为你的线上域名
        });
        
        // 支付宝会返回 qr_code，供前端生成二维码
        return res.json({
          success: true,
          orderId: outTradeNo,
          qrCode: alipayResult.qrCode || "https://example.com/mock-alipay-qr", // mock
          message: "支付宝订单创建成功，请扫码支付"
        });
      } else if (paymentMethod === 'wechat') {
        // 调用微信 Native 支付 (扫码支付)
        /*
        const wxResult = await wxpay.transactions_native({
          description: subject,
          out_trade_no: outTradeNo,
          notify_url: 'https://your-domain.com/api/pay/wechat-notify',
          amount: { total: amount * 100, currency: 'CNY' } // 微信金额单位是分
        });
        */
        
        return res.json({
          success: true,
          orderId: outTradeNo,
          qrCode: "weixin://wxpay/bizpayurl?pr=mock123", // mock wx result.code_url
          message: "微信订单创建成功，请扫码支付"
        });
      }

      res.status(400).json({ error: "Unsupported payment method" });
    } catch (e: any) {
      console.error("Pay Create Error:", e);
      res.status(500).json({ error: e.message || "订单创建失败" });
    }
  });

  // 2. 支付宝 Webhook 回调通知
  app.post("/api/pay/alipay-notify", express.urlencoded({ extended: true }), (req, res) => {
    const postData = req.body;
    console.log("【支付宝回调】收到支付结果:", postData);
    
    // 验证签名:
    // const ok = alipaySdk.checkNotifySign(postData);
    // if (!ok) {
    //   return res.status(400).send("sign verification failed");
    // }

    // if (postData.trade_status === 'TRADE_SUCCESS') {
    //   // 1. 在数据库中更新订单为 "已支付"
    //   // 2. 更新对应 User 为 isPremium = true
    // }
    
    res.send("success"); // 必须返回纯文本 success
  });

  // 3. 微信支付 Webhook 回调通知
  app.post("/api/pay/wechat-notify", async (req, res) => {
    console.log("【微信支付回调】收到支付结果:", req.body);
    
    // 验证签名与解密报文
    // try {
    //   const result = await wxpay.verifySign(req.headers, req.body);
    //   const decrypted = wxpay.decipher_gcm(result.resource.ciphertext, result.resource.associated_data, result.resource.nonce);
    //   if (decrypted.trade_state === 'SUCCESS') {
    //     // 1. 更新订单为 "已支付"
    //     // 2. 更新 User 为 isPremium = true
    //   }
    //   res.status(200).json({ code: "SUCCESS", message: "成功" });
    // } catch(err) {
    //   res.status(401).json({ code: "FAIL", message: "失败" });
    // }
    
    res.json({ code: "SUCCESS", message: "模拟成功" });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

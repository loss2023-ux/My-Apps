# WealthAI Companion (AI伴跑财务管家)

这是一款支持离线运行、带有高级AI财务洞察和数据备份功能的个人/家庭财务管家。

## 安装与运行指南

用户拿到这份代码后，有以下两种方式来安装和使用：

### 方法一：作为桌面应用安装 (PWA - 推荐)
本项目已完整配置了 PWA（渐进式 Web 应用）支持，您可以直接将其“安装”到 Windows 或 Linux 系统中，像普通软件一样离线使用。

1. **启动服务**：按照下面“方法二”的步骤将项目在本地运行起来，或者将其部署到任何一台服务器上。
2. **在浏览器中打开**：使用 Chrome 或 Edge 浏览器访问应用的地址（例如：`http://localhost:3000`）。
3. **点击安装**：
   - 在浏览器地址栏的右侧，您会看到一个类似于“安装 WealthAI Companion”的图标。
   - 或者，在浏览器的右上角菜单（三个点）中选择“安装应用”或“应用 -> 安装”。
4. **离线使用**：安装完成后，您的桌面/开始菜单中会出现该软件的快捷方式。以后您可以直接双击图标打开，甚至在**完全断网**的情况下也能正常记账和查看基础统计。

---

### 方法二：本地源码部署 (适合自己掌控数据)

如果您想在自己的 Windows 或 Linux 电脑上运行这个服务端程序，请按照以下步骤操作：

#### 1. 环境准备
- 下载并安装 **Node.js** (推荐 v18 或更高版本)：前往 [Node.js 官网](https://nodejs.org/) 下载对应操作系统的安装包。
- 验证安装成功：打开命令行终端（Windows 的 cmd/PowerShell，或 Linux 的 Terminal），输入 `node -v` 和 `npm -v`，若显示版本号则说明安装成功。

#### 2. 下载并解压代码
- 从 AI Studio 导出项目（ZIP格式）并解压到您的电脑上的某个文件夹中。

#### 3. 配置环境变量
- 在项目根目录下，复制 `.env.example` 文件并重命名为 `.env`。
- 打开 `.env` 文件，根据你想使用的AI模型填入对应的 API Key：

**选项 1：使用 Google Gemini (默认)**
```env
GEMINI_API_KEY="您的_GEMINI_API_KEY"
```

**选项 2：使用中国大模型 (如 DeepSeek, Kimi, 通义千问, 智谱等)**
```env
OPENAI_API_KEY="您的模型 API KEY"
OPENAI_BASE_URL="对应模型的 API 地址" # 例如 DeepSeek: https://api.deepseek.com/v1
```

*(注：只有“AI 洞察”功能需要联网和 API Key，日常记账完全离线运行且不需要 Key)*

#### 4. 安装依赖并启动
打开命令行终端，进入项目根目录（例如 `cd 您的项目路径`），然后依次运行以下命令：

```bash
# 1. 安装所需依赖
npm install

# 2. 构建生产环境代码
npm run build

# 3. 启动本地服务
npm start
```

服务启动后，终端会显示 `Server running on http://0.0.0.0:3000`。
此时在浏览器中访问 `http://localhost:3000` 即可开始使用。

## 部署到云服务器指南 (供其他用户使用)

如果你想把这个系统部署到互联网上，让你的家人、伴侣或朋友都能通过浏览器访问并安装，你需要一台云服务器。

> **⚠️ 核心前提条件 (HTTPS)**：
> 要触发浏览器的 PWA“一键安装”功能，你的网站**必须**通过 `https://` 访问（`localhost` 是唯一例外的本地测试地址）。

以下是两种最常用的部署方案：

### 方案A：使用云托管平台 (适合新手，最简单免费)
像 **Render**、**Railway** 或 **Zeabur** 这样的平台可以免费或极低成本托管 Node.js 服务，并且**自带 HTTPS 域名**。

1. **上传代码**：将整个项目文件夹推送到你的 GitHub 仓库。
2. **连接平台**：登录 [Render.com](https://render.com/) 或 [Railway.app](https://railway.app/)，选择 "New Web Service"，连接你的 GitHub 仓库并选择该项目。
3. **配置参数**：
   - **Build Command (构建命令)**: `npm install && npm run build`
   - **Start Command (启动命令)**: `npm start`
   - **Environment Variables (环境变量)**: 添加 `GEMINI_API_KEY` 和你的真实 Key。
4. **一键部署**：点击 Deploy。几分钟后，平台会分配给你一个类似 `https://your-app.onrender.com` 的网址。其他用户只要访问这个网址，浏览器就会提示他们安装桌面版。

---

### 方案C：使用 Docker 部署到个人轻量级服务器 (最推荐的极客方案)
如果您购买了轻量应用服务器（如腾讯云轻量、阿里云轻量等），使用 Docker 部署是最干净、最不容易出错的方式。本项目已内置了完整的 `Dockerfile`。

1. **将代码上传到服务器**。
2. **在服务器上安装 Docker**。
3. **构建镜像并运行**：
   ```bash
   cd /您的代码目录
   
   # 根据 .env.example 创建 .env 文件并填入 API Keys
   cp .env.example .env
   vim .env
   
   # 构建 Docker 镜像
   docker build -t wealth-ai .
   
   # 后台运行容器（映射到 3000 端口）
   docker run -d -p 3000:3000 --env-file .env --name wealth-ai-app wealth-ai
   ```
4. **配置反向代理与 HTTPS**：使用 Nginx 或 NPM (Nginx Proxy Manager) 将您的域名反向代理至 `3000` 端口并配置 SSL 证书。
5. **手机端下载体验 (PWA)**：
   - 部署完成且配置好 HTTPS 后，在您的 iPhone 或安卓手机自带浏览器（Safari/Chrome）中打开您的域名。
   - **iOS/iPhone**: 点击 Safari 底部中间的“分享”按钮 -> 选择“**添加到主屏幕**”。
   - **Android/安卓**: 点击 Chrome 右上角的菜单按钮 -> 选择“**添加到主屏幕**”或“安装应用”。
   - 此时，您的手机桌面上会出现该软件的独立图标。它将完全像一个原生的 App 一样全屏运行，没有浏览器地址栏，并且基础记账功能支持离线使用！

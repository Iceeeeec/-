# AI Journal (AI 智能日记本)

<div align="center">

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.0-38B2AC?logo=tailwind-css&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Gemini-8E75B2?logo=google-gemini&logoColor=white)

**一个基于 React 和 Google Gemini 的现代化智能日记应用，让 AI 成为你的写作助手。**

[在线演示](https://dairy.shuwu.site/) · [报告 Bug](issues) · [功能请求](issues)

</div>

---

## 📖 项目介绍

**AI Journal** 是一个功能强大的现代化日记应用，旨在通过人工智能技术提升写作体验。它不仅是一个支持 Markdown 的富文本编辑器，更内置了基于 Google Gemini 的 AI 助手，能够帮助你续写内容、润色语气、纠正语法错误以及生成日记摘要。

无论是记录日常生活、工作反思，还是创意写作，AI Journal 都能为你提供智能化的支持，让记录变得更加轻松有趣。

## ✨ 核心功能

- 🤖 **AI 智能辅助**:
  - **智能续写**: 根据上下文自动延续你的思路。
  - **语法修正**: 自动检测并修复拼写和语法错误。
  - **内容摘要**: 一键生成日记内容的精简摘要。
  - **语气调整**: 将文本转换为“专业”或“随性”的语气。
- 📝 **强大的编辑器**:
  - 支持完整的 **Markdown** 语法。
  - 支持 **图片插入** (通过 URL)。
  - 实时 **预览模式**。
  - 实时 **字数/字符数统计**。
- 🌍 **双语支持**: 完美支持 **中文** 和 **英文** 界面及 AI 交互，可一键切换。
- 🎨 **现代化 UI 设计**:
  - 沉浸式 **深色模式**。
  - **专注模式**: 隐藏侧边栏，专注于写作。
  - 响应式设计，完美适配移动端和桌面端。
- 🔒 **隐私安全**: 所有数据默认存储在浏览器 **LocalStorage** 中，无需担心数据泄露。

## 🛠️ 技术栈

- **前端框架**: [React 19](https://react.dev/)
- **构建工具**: [Vite](https://vitejs.dev/)
- **语言**: [TypeScript](https://www.typescriptlang.org/)
- **样式**: [Tailwind CSS](https://tailwindcss.com/)
- **AI 模型**: [Google Gemini](https://deepmind.google/technologies/gemini/) (via API)
- **图标**: [Lucide React](https://lucide.dev/)
- **Markdown 渲染**: [Marked](https://github.com/markedjs/marked)

## 🚀 快速开始

### 环境要求

- Node.js (推荐 v18 或更高版本)
- npm 或 yarn

### 安装步骤

1.  **克隆仓库**

    ```bash
    git clone https://github.com/yourusername/ai-journal.git
    cd ai-journal
    ```

2.  **安装依赖**

    ```bash
    npm install
    ```

3.  **配置 API Key**

    本项目使用 Google Gemini API。你需要获取一个 API Key。
    - 在项目根目录创建一个 `.env` 文件。
    - 添加以下内容，并将 `your_api_key_here` 替换为你的实际 Key：

    ```env
    VITE_GEMINI_API_KEY=your_api_key_here
    ```

4.  **启动开发服务器**

    ```bash
    npm run dev
    ```

    打开浏览器访问 `http://localhost:5173` 即可看到应用。

## 📂 项目结构

```
src/
├── components/      # UI 组件 (编辑器, 侧边栏, 顶部栏等)
├── services/        # 业务逻辑服务 (Gemini AI 服务)
├── types.ts         # TypeScript 类型定义
├── App.tsx          # 主应用组件
└── main.tsx         # 入口文件
```

## 🤝 贡献

欢迎提交 Pull Request 或 Issue！

1.  Fork 本仓库
2.  创建你的特性分支 (`git checkout -b feature/AmazingFeature`)
3.  提交你的修改 (`git commit -m 'Add some AmazingFeature'`)
4.  推送到分支 (`git push origin feature/AmazingFeature`)
5.  开启一个 Pull Request

## 📄 许可证

本项目基于 [MIT 许可证](LICENSE) 开源。

# 🏴 赛博兄弟连 | CYBER BROTHER

> AI 多角色群聊应用 — 赛博朋克风格

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

模拟一个兄弟微信群，你发消息，AI 以不同角色人设回复。支持群聊模式和 @指定模式，单次 API 调用返回多角色回复。

---

## ✨ 功能特性

- 🎭 **三个 AI 角色** — 老A（情绪搭子）、老B（考编督导）、老C（技术极客），各有独立人设
- 👥 **群聊模式** — 一次发送，所有兄弟同时回复（1 次 API 调用）
- 📌 **@指定模式** — 只让指定角色回复
- 🔌 **OpenAI Compatible** — 支持 DeepSeek / OpenAI / Qwen / 任意兼容端点
- 📡 **模型自动获取** — 自动拉取 API 可用模型列表
- 💰 **成本统计** — 实时追踪 API 调用次数、Token 用量、预估费用
- 💾 **本地持久化** — 聊天记录、配置、统计全部保存在 localStorage
- 🎨 **赛博朋克 UI** — 霓虹发光、暗黑主题、网格背景、角色专属配色

---

## 🚀 快速开始

### 1. 安装依赖

```bash
cd cyber-brother
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

### 3. 配置 API

打开浏览器访问 `http://localhost:5173/`，点击右上角 ⚙️ 按钮：

| 配置项 | 示例值 |
|--------|--------|
| API 端点 | `https://api.deepseek.com/v1` |
| API Key | `sk-...` |
| 模型 | `deepseek-chat` |

点击 **获取列表** 自动加载可用模型，或手动输入模型名称。

### 4. 开始聊天

输入消息，按 Enter 发送，兄弟们会以各自人设回复你！

---

## 🎭 角色介绍

| 角色 | 定位 | 颜色 | 性格 |
|------|------|------|------|
| **老A** | 情绪搭子 | 🟠 `#FF6B35` | 温暖体贴，善于倾听和鼓励，说话接地气 |
| **老B** | 考编督导 | 🔵 `#00B4D8` | 公考上岸过来人，务实理性，擅长备考策略 |
| **老C** | 技术极客 | 🟢 `#9EF01A` | 程序员技术宅，喜欢用代码和工具解决问题 |

---

## 🛠 技术栈

| 技术 | 用途 |
|------|------|
| **React 19** | UI 组件 |
| **Vite 8** | 构建工具 |
| **Vanilla CSS** | 赛博朋克主题样式 |
| **Google Fonts** | Orbitron (标题) + Inter (正文) |
| **OpenAI API** | 兼容协议，直接前端调用 |

---

## 📂 项目结构

```
cyber-brother/
├── index.html                 # 入口 HTML
├── src/
│   ├── main.jsx               # React 入口
│   ├── App.jsx                # 主应用（状态管理 + 聊天逻辑）
│   ├── App.css                # 组件样式
│   ├── index.css              # 全局变量 + 动画
│   ├── config/
│   │   └── characters.js      # 角色定义（人设 / 颜色 / 头像）
│   ├── utils/
│   │   └── api.js             # API 调用 / Prompt 构建 / 回复解析
│   └── components/
│       ├── Header.jsx         # 顶部标题栏
│       ├── CharacterPanel.jsx # 左侧角色面板
│       ├── MessageArea.jsx    # 聊天消息区
│       ├── InputArea.jsx      # 输入区
│       ├── CostBar.jsx        # 底部成本统计栏
│       └── SettingsModal.jsx  # API 设置弹窗
```

---

## 🎨 设计风格

- **背景**: `#0A0A0F` 深黑 + 网格线 + 径向光晕
- **霓虹色**: 青色 `#00F5D4` + 紫色 `#7B2CBF`
- **效果**: 霓虹发光、玻璃态弹窗、打字动画、浮动效果、渐变边框
- **字体**: Orbitron（科技感标题）+ Inter（清晰正文）

---

## 📋 支持的 API 端点

任何兼容 OpenAI Chat Completions 格式的端点均可使用：

- [DeepSeek](https://platform.deepseek.com/) — `https://api.deepseek.com/v1`
- [OpenAI](https://platform.openai.com/) — `https://api.openai.com/v1`
- [通义千问](https://dashscope.aliyuncs.com/) — 按文档配置
- 各种第三方中转站

---

## 📜 License

MIT

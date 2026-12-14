# ThankCut · 李谢谢 AI 动效剪辑工作台

> 开源的本地 AI 动效剪辑工作台（Motion Workbench），基于 **React + Remotion + Express + MCP** 构建。  
> 支持可视化时间轴编辑、内置 AI 一键成片、13 个主流 AI Agent 客户端 MCP 直控、本地 `faster-whisper` 语音转字幕，以及 MP4 / 透明 MOV / PR & 达芬奇 XML / 剪映专业版草稿一键导出。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-green.svg)](https://nodejs.org/)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS-lightgrey.svg)](#快速开始)

---

## 核心特性

- **可视化多轨时间轴**：视频轨、背景轨、镜头轨、多条动效轨、字幕轨、音效轨与背景音乐轨（支持自动闪避）。
- **约 100 种内置动效 + 67 套风格模板**：包含科技讲解「白底卡片」风、口播爆款模板与 66 种 Lemo-Opuscar 影片画风，并支持扩展 `custom-effects/` 自定义 Remotion 动效。
- **AI 一键成片与剪辑师自查**：
  - 内置 AI 助手支持 DeepSeek、Kimi、智谱 GLM、通义千问、豆包、Gemini、OpenAI、Claude 及任意 OpenAI 兼容接口（API Key 仅保存在本机 `workspace/ai-config.json`）。
  - 内置剪辑师规范（`templates/editor.md`）自动扫描时间轴节奏、字幕遮挡、空白画面并给出修改建议。
- **MCP 插件一键接入 13 个 AI 平台**：支持 Antigravity、WorkBuddy、Codex、Claude Code、Claude Desktop、Cursor、Windsurf、Trae、Gemini CLI、Cline、Roo Code、Kimi CLI、OpenCode，直接在你常用的 AI 对话框里操控时间轴。
- **本地语音转字幕**：集成 `faster-whisper` + `zhconv`，离线识别口播并生成逐词/分段字幕（模型缓存于本地 `models/`）。
- **专业多格式导出**：
  - MP4 成片导出（零云端算力消耗）
  - 透明通道导出（ProRes 4444 MOV / PNG 序列 / WebM）
  - **拆层工程导出**：一键输出 PR / 达芬奇 XML、SRT 字幕与剪映专业版草稿（Windows 支持 `pyJianYingDraft` 直装草稿箱）
- **云端工作台直连**：可配合 [thankli.cn](https://thankli.cn/) 左侧「一键剪辑」直连本机 `http://127.0.0.1:3001` 引擎无缝使用。

---

## 快速开始

### 方式一：一句话让 AI Agent 一键部署（最省事，推荐）

直接复制下面对应系统的提示词，发给任意支持终端与浏览器的 AI Agent（Antigravity / Cursor / Claude Code / Codex / WorkBuddy 等），装完后会自动在右侧直接打开工作台：

<details open>
<summary><strong>Windows 一键部署提示词（点击展开/折叠）</strong></summary>

```text
请帮我在当前 Windows 电脑一键部署并启动「ThankCut 开源剪辑工作台」：
1. 克隆仓库到 D:\ThankCutEngine（避免放 C 盘或含空格/特殊符号路径）：git clone https://github.com/Thankli/thankcut.git D:\ThankCutEngine；确保本机已安装 Node.js 20+（如未安装先帮我装好）。
2. 进入 D:\ThankCutEngine 执行 npm install（国内可优先用 --registry=https://registry.npmmirror.com）并运行 npm run build 构建前端。
3. 可选增强：用 Python 3.10~3.12 创建虚拟环境 .venv 并安装 faster-whisper、zhconv、pyJianYingDraft（本机语音转字幕 + 一键生成剪映草稿），把虚拟环境路径设到 WORKBENCH_PYTHON。
4. 后台启动本地服务（监听 http://127.0.0.1:3001），确认 http://127.0.0.1:3001/api/health 返回 ok: true。
5. 把 motion-workbench MCP 插件安装到当前 AI 客户端（运行 node server/plugin-install.mjs 或调用 /api/plugin/install，支持 Antigravity / WorkBuddy / Codex / Claude Code / Cursor 等 13 个平台）。
6. 最后一步：全部就绪后，直接帮我在右侧内置浏览器面板打开 http://127.0.0.1:3001（如当前客户端无内置浏览器则调用系统默认浏览器打开），并提示我可以开始剪辑了。
```

</details>

<details>
<summary><strong>macOS 一键部署提示词（点击展开/折叠）</strong></summary>

```text
请帮我在当前 macOS 电脑一键部署并启动「ThankCut 开源剪辑工作台」：
1. 克隆仓库到 ~/ThankCutEngine（路径不要含空格或特殊符号）：git clone https://github.com/Thankli/thankcut.git ~/ThankCutEngine；确保本机已安装 Node.js 20+ 和 ffmpeg（如未安装优先用 Homebrew 装好）。
2. 进入 ~/ThankCutEngine 执行 npm install --registry=https://registry.npmmirror.com 并运行 npm run build 构建前端。
3. 语音字幕增强：用 Python 3.10~3.12 在 ~/ThankCutEngine/.venv 创建虚拟环境并安装 faster-whisper 和 zhconv（macOS 跳过 Windows 专属的 pyJianYingDraft），把 ~/ThankCutEngine/.venv/bin/python 设到 WORKBENCH_PYTHON（并写入 ~/.zshrc）。
4. 后台启动本地服务（WORKBENCH_PORT=3001 node server/index.mjs），确认 http://127.0.0.1:3001/api/health 返回 ok: true 且 whisper: true；顺便生成带执行权限的启动脚本方便后续启动。
5. 把 motion-workbench MCP 插件安装到当前 AI 客户端（运行 node server/plugin-install.mjs 或调用 /api/plugin/install，并注入 WORKBENCH_PYTHON 与 ffmpeg PATH）。
6. 最后一步：全部就绪后，直接帮我在右侧内置浏览器面板打开 http://127.0.0.1:3001（如当前客户端无内置浏览器则调用系统默认浏览器打开），并提示我可以开始剪辑了。
```

</details>

---

### 方式二：手动安装

#### 环境要求

- **Node.js 20+**（推荐 20 / 22 / 24 LTS）
- **Python 3.10 ~ 3.12**（可选，用于 `faster-whisper` 本机语音转字幕与剪映草稿导出）
- **ffmpeg**（macOS / Linux 需确保在 `PATH` 中，如 `brew install ffmpeg`）

### Windows

```powershell
git clone https://github.com/Thankli/thankcut.git
cd thankcut

# 1. 安装 Node 依赖（国内可加 --registry=https://registry.npmmirror.com）
npm install

# 2. （可选）安装本机语音转字幕与剪映草稿支持
python -m venv .venv
.venv\Scripts\python.exe -m pip install faster-whisper zhconv pyJianYingDraft

# 3. 启动（二选一）
# 方式 A：双击「启动一键剪辑.bat」或运行 .\start-engine.ps1（自动构建并监听 http://127.0.0.1:3001）
# 方式 B：开发模式（前端 5173 + 后端 3001 热更新）
npm run dev
```

### macOS / Linux

```bash
# 如未安装基础依赖（macOS 示例）
brew install node ffmpeg python@3.11

git clone https://github.com/Thankli/thankcut.git
cd thankcut

# 1. 安装依赖并构建前端
npm install --registry=https://registry.npmmirror.com
npm run build

# 2. （可选）安装本机语音转字幕（macOS 跳过 Windows 专属的 pyJianYingDraft）
python3.11 -m venv .venv
.venv/bin/pip install faster-whisper zhconv

# 3. 启动本地引擎（监听 http://127.0.0.1:3001）
chmod +x start-engine.sh
./start-engine.sh
```

> 启动后在浏览器访问 `http://127.0.0.1:3001`（或开发模式 `http://127.0.0.1:5173`）即可开始使用。  
> 验证健康状态：`http://127.0.0.1:3001/api/health` 返回 `{"ok": true, ...}`。

---

## 一键安装 MCP 插件

在项目目录执行：

```bash
node server/plugin-install.mjs
```

或打开工作台左侧 **「AI → 装插件」** 一键写入本机已检测到的 AI 客户端配置（写入前会自动备份原配置文件）。重启对应 AI 客户端后，即可直接在对话里让 AI 帮你导入素材、识别字幕、套模板、加动效与配音效。

---

## 目录结构

```text
thankcut/
├── src/               # React + Remotion 前端工作台与动效组件
├── server/            # Express 本地服务、MCP Server、语音识别与工程导出脚本
├── custom-effects/    # 自定义 Remotion 动效扩展目录
├── templates/         # 风格模板（tech-card、Lemo 66 套画风等）
├── assets/            # 内置 CC0 音效库与来源声明
├── scripts/           # CLI 工具（wb.mjs、模板/音效导入脚本）
├── docs/              # 动效清单与口播模板文档
├── 使用说明.md         # 完整中文使用手册
├── start-engine.ps1   # Windows 一键启动脚本
└── start-engine.sh    # macOS / Linux 一键启动脚本
```

---

## 文档与致谢

- 完整操作指南与快捷键：见 [使用说明.md](./使用说明.md)
- 动效与模板参考：见 [docs/effects.md](./docs/effects.md)
- 音效与风格模板第三方开源致谢：
  - [assets/sfx/CREDITS.md](./assets/sfx/CREDITS.md)
  - [assets/sfx/CREDITS-extra.md](./assets/sfx/CREDITS-extra.md)
  - [templates/lemo/CREDITS.md](./templates/lemo/CREDITS.md)

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源，欢迎 Star、Fork、提 Issue 与 PR。

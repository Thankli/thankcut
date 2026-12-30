# ThankCut · 让任意 AI Agent 装完就能在右侧弹窗直接剪视频

> **开源本地 AI 动效剪辑工作台**（基于 React + Remotion + Express + MCP）。  
> 给 **Antigravity（反重力）、Codex、Claude Code、Cursor、WorkBuddy、Windsurf、Trae、Gemini CLI、Kimi CLI** 等任意 AI Agent 一句话装好，**右侧直接弹开可视化多轨时间轴**——左边用自然语言让 AI 排动效、配字幕和音效，右边实时预览、逐块手调，一键本地导出成片或剪映 / PR / 达芬奇工程。**100% 纯本地运行，不依赖任何云端服务。**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-green.svg)](https://nodejs.org/)
[![MCP Ready](https://img.shields.io/badge/MCP-13%20AI%20Clients-ff7a45.svg)](#支持一键装入的-13-个-ai-agent-平台)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS-lightgrey.svg)](#一句话发给你的-ai-agent装完右侧直接开剪)
[![WeChat](https://img.shields.io/badge/交流群%20%2F%20部署协助-扫码加作者微信-07c160.svg)](#本地部署协助交流群与更多模板)

![ThankCut 实录演示：AI Agent 编排多轨动效 → 一键拆层导进剪映草稿箱](./docs/demo.gif)

> **实录演示**：左侧发一句话给 AI Agent，右侧实时生成 63 个画面片段 + 108 条双语字幕 + 171 个音效的多轨工程，支持时间轴可视化微调，并一键拆层装进 **剪映专业版草稿箱 / PR / 达芬奇**。  
> **100% 纯本地开源运行，无任何云端依赖。**  
> 会用 AI Agent / 命令行可直接按下方教程免费部署；如果不想折腾 Node / Python / MCP 环境，需要 **本地部署协助、交流群或更多商用动效风格模板**，可直接滑到底部 [扫码加作者微信](#本地部署协助交流群与更多模板)。

---

## 一句话发给你的 AI Agent：装完右侧直接开剪

不用自己敲命令——直接复制下面对应系统的提示词，发给你正在用的 **Antigravity / Codex / Claude Code / Cursor / WorkBuddy** 等任意 Agent，装完后它会自动把 `motion-workbench` MCP 装进当前客户端，并**直接在右侧弹出工作台**让你开始剪：

<details open>
<summary><strong>Windows 一键部署提示词（复制发给任意 Agent）</strong></summary>

```text
请帮我在当前 Windows 电脑一键部署并启动「ThankCut 开源剪辑工作台」：
1. 克隆仓库到 D:\ThankCutEngine（避免放 C 盘或含空格/特殊符号路径）：git clone https://github.com/Thankli/thankcut.git D:\ThankCutEngine；确保本机已安装 Node.js 20+（如未安装先帮我装好）。
2. 进入 D:\ThankCutEngine 执行 npm install（国内可优先用 --registry=https://registry.npmmirror.com）并运行 npm run build 构建前端。
3. 可选增强：若本机有 Python 3.10~3.12，创建虚拟环境 .venv 并安装 faster-whisper、zhconv、pyJianYingDraft（本机语音转字幕 + 一键生成剪映草稿），把虚拟环境路径设到 WORKBENCH_PYTHON；没有 Python 也可跳过，不影响使用。
4. 后台启动本地服务（监听 http://127.0.0.1:3001），确认 http://127.0.0.1:3001/api/health 返回 ok: true。
5. 把 motion-workbench MCP 插件安装到当前 AI 客户端（运行 node server/plugin-install.mjs 或调用 /api/plugin/install，支持 Antigravity / Codex / Claude Code / Cursor / WorkBuddy 等 13 个平台）。
6. 最后一步：全部就绪后，直接帮我在右侧内置浏览器面板打开 http://127.0.0.1:3001（如当前客户端无内置浏览器则调用系统默认浏览器打开），并告诉我可以直接开始对话剪辑了。
```

</details>

<details>
<summary><strong>macOS 一键部署提示词（复制发给任意 Agent）</strong></summary>

```text
请帮我在当前 macOS 电脑一键部署并启动「ThankCut 开源剪辑工作台」：
1. 克隆仓库到 ~/ThankCutEngine（路径不要含空格或特殊符号）：git clone https://github.com/Thankli/thankcut.git ~/ThankCutEngine；确保本机已安装 Node.js 20+ 和 ffmpeg（如未安装优先用 Homebrew 装好）。
2. 进入 ~/ThankCutEngine 执行 npm install --registry=https://registry.npmmirror.com 并运行 npm run build 构建前端。
3. 语音字幕增强（可选）：用 Python 3.10~3.12 在 ~/ThankCutEngine/.venv 创建虚拟环境并安装 faster-whisper 和 zhconv（macOS 跳过 Windows 专属的 pyJianYingDraft），把 ~/ThankCutEngine/.venv/bin/python 设到 WORKBENCH_PYTHON（并写入 ~/.zshrc）。
4. 后台启动本地服务（WORKBENCH_PORT=3001 WORKBENCH_OPEN=0 node server/index.mjs），确认 http://127.0.0.1:3001/api/health 返回 ok: true；顺便给 start-engine.sh 加上执行权限方便后续启动。
5. 把 motion-workbench MCP 插件安装到当前 AI 客户端（运行 node server/plugin-install.mjs 或调用 /api/plugin/install，并注入 WORKBENCH_PYTHON 与 ffmpeg PATH）。
6. 最后一步：全部就绪后，直接帮我在右侧内置浏览器面板打开 http://127.0.0.1:3001（如当前客户端无内置浏览器则调用系统默认浏览器打开），并告诉我可以直接开始对话剪辑了。
```

</details>

> 装完之后怎么用？直接在你的 AI Agent 对话框里说：  
> **「把 `D:\素材\口播.mp4` 导入工作台、识别字幕，按橙色 Pro 落日模版（`orange-sunset-pro`）配上重点关键词、Pro 组件和音效」**  
> AI 会通过 MCP 实时改写时间轴，你右侧打开的 `http://127.0.0.1:3001` 会秒级同步刷新，不满意的地方直接拖拽微调或 `Ctrl+Z` 撤回。

---

## 内置唯一终版风格模板：橙色 Pro 落日模版（`orange-sunset-pro`）

仓库只保留一套打磨到成片级的终版口播模板 [`templates/orange-sunset-pro.md`](./templates/orange-sunset-pro.md)（无第三方版权负担，你也可以在 `templates/` 下按 Markdown 格式自由扩写自己的风格）：

![橙色 Pro 落日模版 · 天空日落终版](./templates/previews/orange-sunset-pro.jpg)

- **视觉体系**：天空日落 6 层蓝橙长虹玻璃竖纹背景（`c-bg-sky-sunset`）+ 宝石蓝玻璃卡 + 爱马仕橙高光（`#FF7A3D` / `#FF9A62`）+ 天蓝点缀（`#86D8FF`）
- **6 大 Pro 级组件开箱即用**：`c-pro-vs-hook`（对比开头）、`c-pro-clone-wall`（3D 同质化卡片墙）、`c-pro-big-word`（RGB 色差大字砸入）、`c-pro-word-rail`（快切词条轨道）、`c-pro-sync-list`（逐字同步高亮列表）、`c-pro-light-leak`（暖橙漏光遮切转场）
- **终版超清与响度标准**：鸿蒙黑体 `HarmonyOS Sans SC` 双语字幕（`【关键词】` 亮橙高亮）+ 真 `60fps` + Remotion 导出默认开启 **`imageFormat: 'png'` 无损中间帧 + `crf: 15`** + `-11.9 LUFS` 纯人声响度质检清单

---

## 核心能力（所有数字均可在仓库内直接核对）

- **AI Agent 直控 + 右侧可视化微调**：不再盲写 Remotion 纯代码——AI 编排的每一个动效、字幕、镜头、音效都落在可拖拽的多轨时间轴上，随时拆分、改字、换色、撤回。
- **83 种内置动效预设 + 66 个可直接改源码的 Remotion 自定义组件**：涵盖镜头推拉/画中画/3D 侧立、19 种动态文字、数据图表（柱状图/折线图/饼图/K线/对比柱/仪表盘）、聚焦模糊、黑胶囊关键词、AI 对话框打字等（见 [`src/effects/registry.ts`](./src/effects/registry.ts)、[`custom-effects/`](./custom-effects/) 与 [`docs/effects.md`](./docs/effects.md)）。
- **114 个内置 CC0 真实音效 + 智能配音效**：含综艺拟音、转场呼啸、气氛蓄力等可免费商用音效（见 [`assets/sfx/CREDITS.md`](./assets/sfx/CREDITS.md)），支持根据画面动作与字幕语义自动配音效，背景音乐支持人声自动闪避。
- **内置剪辑师自查规范**：自动扫描时间轴上的开头空白、节奏过慢、画面拥挤、压字幕、无章节提示等问题并一键交给 AI 修正（规则保存在 [`templates/editor.md`](./templates/editor.md)，可自由改写）。
- **本地离线语音转字幕**：集成 `faster-whisper` + `zhconv`，逐词打点生成字幕轨。**提示：首次点击「字幕识别」时会自动下载约 500 MB 的 `small` 语音模型到本机 `models/` 目录，请耐心等待几分钟（不是卡死）；国内环境可设置环境变量 `HF_ENDPOINT=https://hf-mirror.com` 加速下载。**
- **专业多格式本地导出（零云端算力费用）**：
  - MP4 完整成片
  - 透明通道导出（ProRes 4444 MOV / PNG 序列 / WebM）
  - **拆层工程导出**：一键生成 PR / 达芬奇 XML、SRT 字幕与剪映专业版草稿（Windows 支持 `pyJianYingDraft` 直装剪映草稿箱）

---

## 支持一键装入的 13 个 AI Agent 平台

运行 `node server/plugin-install.mjs`，或在工作台左侧点 **「AI → 装插件」**，即可自动探测并写入配置文件（修改前会自动备份原文件）：

- **Antigravity（Google 反重力）** · **Codex（OpenAI）** · **Claude Code** · **Claude Desktop**
- **Cursor** · **WorkBuddy（腾讯）** · **Windsurf** · **Trae（字节）**
- **Gemini CLI** · **Cline（VS Code）** · **Roo Code（VS Code）** · **Kimi CLI** · **OpenCode**

> **命名说明**：本仓库名为 **ThankCut**（`github.com/Thankli/thankcut`），`package.json` 中的包名与注册给 AI 客户端的 MCP 服务名为 **`motion-workbench`**，二者指同一个项目。

---

## 3 分钟开箱体验（无需 API Key、无需准备素材）

仓库自带一份零外部素材、零 Key 的 12 秒多轨示例工程 [`examples/demo-project.json`](./examples/demo-project.json)：

```powershell
# Windows PowerShell（macOS/Linux 用 cp examples/demo-project.json workspace/project.json）
Copy-Item examples\demo-project.json workspace\project.json
```

刷新 `http://127.0.0.1:3001`，按空格键即可直接预览，点右上角 **「导出」** 立刻跑出你的第一条成片。详见 [`examples/README.md`](./examples/README.md)。

---

## 手动安装与启动

### 环境要求

- **必须**：Node.js 20+（推荐 20 / 22 / 24 LTS）
- **可选**：Python 3.10 ~ 3.12（不装也能完整剪辑与导出 MP4 / 透明 MOV / PR / 达芬奇 XML；仅本机语音转字幕与 Windows 直装剪映草稿需要）
- **macOS / Linux**：需确保 `ffmpeg` 在 `PATH` 中（如 `brew install ffmpeg`）

### Windows（统一端口 `3001`）

```powershell
git clone https://github.com/Thankli/thankcut.git D:\ThankCutEngine
cd D:\ThankCutEngine
```

1. 首次运行：双击 **`安装.bat`**（自动走国内镜像 `npm install` + `npm run build` + 自动检测可选 Python 环境）。
2. 以后每次：双击 **`启动一键剪辑.bat`**，会自动监听并在浏览器打开 **`http://127.0.0.1:3001`**。

### macOS / Linux（统一端口 `3001`）

```bash
brew install node ffmpeg python@3.11   # macOS 缺失依赖时执行
git clone https://github.com/Thankli/thankcut.git ~/ThankCutEngine
cd ~/ThankCutEngine

npm install --registry=https://registry.npmmirror.com
npm run build

# 可选：本机语音转字幕（macOS 跳过 Windows 专属的 pyJianYingDraft）
python3.11 -m venv .venv
.venv/bin/pip install faster-whisper zhconv

chmod +x start-engine.sh
./start-engine.sh
```

### 开发者模式（二次开发热更新）

如果你要修改前端源码并实时热重载，可使用开发模式（后端 `3001` + Vite 前端 `5173`）：

```bash
npm run dev
```

---

## 目录结构

```text
thankcut/
├── src/               # React + Remotion 前端工作台与 83 种内置动效预设
├── server/            # Express 本地服务、MCP Server、语音识别与多格式导出
├── custom-effects/    # 66 个可直接修改源码的 Remotion 自定义组件与片段
├── templates/         # 唯一终版风格模板 orange-sunset-pro.md（含预览图）+ 剪辑师规范 editor.md
├── examples/          # 零 Key / 零素材 12 秒快速体验演示工程
├── assets/            # 114 个 CC0 可商用真实音效与来源声明
├── scripts/           # CLI 工具（wb.mjs 等）
├── docs/              # 动效清单、口播模板文档与界面截图
├── 使用说明.md         # 完整中文使用手册与快捷键表
├── 安装.bat            # Windows 一键安装与构建脚本
├── 启动一键剪辑.bat    # Windows 一键启动（http://127.0.0.1:3001）
└── start-engine.sh    # macOS / Linux 一键启动（http://127.0.0.1:3001）
```

---

## 本地部署协助、交流群与更多模板

**ThankCut 核心引擎与内置终版模板 100% 纯本地免费开源运行，无需依赖任何云端网站。**

如果你在使用过程中有以下需求，欢迎直接微信扫码联系作者（备注 **`ThankCut`**）：

- **加入交流群**：获取版本更新、MCP 接法分享与部署踩坑互助；
- **本地部署协助**：电脑装 Node / Python / `faster-whisper` / 剪映草稿环境报错，需要 1 对 1 远程协助跑通；
- **更多风格模板与定制**：需要除 `orange-sunset-pro` 外的其他商业口播风格模板，或团队/博主专属动效模板定制。

<p align="left">
  <img src="./docs/wechat-qr.jpg" alt="作者微信二维码（李谢谢）" width="240" />
</p>

---

## 文档、致谢与反馈

- 完整使用手册与快捷键：[`使用说明.md`](./使用说明.md)
- 全部动效参数清单：[`docs/effects.md`](./docs/effects.md)
- 第三方开源致谢：[`assets/sfx/CREDITS.md`](./assets/sfx/CREDITS.md)、[`assets/sfx/CREDITS-extra.md`](./assets/sfx/CREDITS-extra.md)、[video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)（Apache-2.0）、[Lucide](https://lucide.dev)（ISC）
- 遇到问题或想要新动效 / 新模板，欢迎直接提交 [GitHub Issue](https://github.com/Thankli/thankcut/issues) 或 PR。

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源，欢迎 Star、Fork 与二开。

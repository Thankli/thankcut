# ThankCut 最小体验示例工程

本目录提供一份**零外部素材、零 API Key、开箱即用**的 12 秒多轨演示工程 [`demo-project.json`](./demo-project.json)，包含：

- 背景轨（方格纸背景）
- 3 条动效轨（AI 对话框打字、黑胶囊关键词、转场、柱状图、手绘圈、章节目录卡、信息条、章节角标）
- 字幕轨（3 段中文口播字幕）
- 音效轨（内置 CC0 音效自动对齐节拍）

## 3 秒体验方式

1. 启动本地工作台（`http://127.0.0.1:3001`）。
2. 将 `examples/demo-project.json` 复制覆盖到 `workspace/project.json`（如果你已有工程，先在工作台右上角「项目」里点新建或备份）：
   - **Windows PowerShell**：
     ```powershell
     Copy-Item examples\demo-project.json workspace\project.json
     ```
   - **macOS / Linux**：
     ```bash
     cp examples/demo-project.json workspace/project.json
     ```
3. 刷新 `http://127.0.0.1:3001`，按空格键即可直接预览，点右上角「导出」即可在 1 分钟内跑出你的第一条成片！

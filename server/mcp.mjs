#!/usr/bin/env node
// MCP plugin: lets Claude Desktop / Claude Code / Codex / Gemini CLI / Cursor edit the
// workbench timeline from their own chat. Same tools as the built-in AI panel.
// The open workbench page picks up every change automatically (it watches project.json).
//
// stdout is the MCP channel — send every log line to stderr.
console.log = console.info = console.warn = console.debug = (...a) => process.stderr.write(a.map(String).join(' ') + '\n');
await import('./win-hide.mjs');

const { Server } = await import('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = await import('@modelcontextprotocol/sdk/server/stdio.js');
const { ListToolsRequestSchema, CallToolRequestSchema } = await import('@modelcontextprotocol/sdk/types.js');
const { TOOL_DEFS, runTool } = await import('./tools.mjs');
const { renderStillsStandalone } = await import('./still.mjs');
const { WORKFLOW_TOOLS, PATCH_FORMAT, STYLE_GUIDE } = await import('../src/aiGuide.ts');
const { catalogMarkdown } = await import('../src/patch.ts');
const { WS } = await import('./lib.mjs');
const { scanCustom } = await import('./custom.mjs');
await scanCustom().catch((e) => process.stderr.write('custom effects: ' + e.message + '\n'));

const EXTRA_TOOLS = [
  {
    name: 'get_catalog',
    description: '查看全部动效类型、参数范围和预设列表（动效库）。设计动效前看一次。',
    parameters: { type: 'object', properties: {}, required: [] },
  },
];

const instructions = [
  '这是「动效工作台」插件：一个基于 Remotion 的本地视频动效编辑器。你通过这些工具查看和修改用户的时间轴，把口播变成小Lin说风格的讲解视频。',
  `工程保存在 ${WS}。用户开着的工作台页面会自动刷新你的修改，并能按 Ctrl+Z 撤销。时间轴的修改都通过 apply_patch；动效库里没有的效果用 write_custom_effect 做成自定义动效，Remotion 工程用 read_remotion_project 读取后翻译成时间轴。`,
  '',
  WORKFLOW_TOOLS(true),
  '',
  PATCH_FORMAT,
  '',
  STYLE_GUIDE,
  '',
  '你同时是剪辑师：做视频前用 get_template 读取 id 为 editor 的剪辑师规范并遵守；交付前调用 review_edit 自查，把严重问题改完。',
  '完整动效目录和参数用 get_catalog 查看。用户要求某种风格 / 模板时，用 list_templates 和 get_template 读取风格模板并严格照做。',
].join('\n');

const server = new Server({ name: 'motion-workbench', title: '动效工作台', version: '1.0.0' }, { capabilities: { tools: {} }, instructions });

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [...TOOL_DEFS, ...EXTRA_TOOLS].map((t) => ({ name: t.name, description: t.description, inputSchema: t.parameters })),
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args = {} } = req.params;
  if (name === 'get_catalog') {
    await scanCustom().catch(() => {});
    return { content: [{ type: 'text', text: catalogMarkdown() }] };
  }
  const r = await runTool(name, args ?? {}, { vision: true, renderStills: renderStillsStandalone, onProgress: (m) => process.stderr.write(m + '\n') });
  return {
    isError: !!r.isError,
    content: [{ type: 'text', text: r.text }, ...(r.images ?? []).map((im) => ({ type: 'image', data: im.data, mimeType: im.mime }))],
  };
});

await server.connect(new StdioServerTransport());
process.stderr.write(`[motion-workbench MCP] ready, workspace: ${WS}\n`);

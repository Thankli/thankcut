// 自动生成，请勿手改：custom-effects/ 文件夹里的自定义动效（由 server/custom.mjs 扫描生成）
import type { CustomMeta } from './types.ts';

export const CUSTOM_META: CustomMeta[] = [
  {
    "type": "c-bg-checker-grid",
    "kind": "effect",
    "file": "bg-checker-grid.tsx",
    "label": "黑白棋盘背景",
    "icon": "🏁",
    "seconds": 15,
    "fields": [
      {
        "key": "leftCorner",
        "label": "左上角英文栏目名",
        "kind": "text"
      },
      {
        "key": "rightCorner",
        "label": "右上角中文栏目名",
        "kind": "text"
      },
      {
        "key": "cellSize",
        "label": "棋盘格尺寸（px）",
        "kind": "number",
        "min": 16,
        "max": 80
      },
      {
        "key": "drift",
        "label": "轻微缓慢漂移",
        "kind": "number",
        "min": 0,
        "max": 20
      }
    ],
    "defaults": {
      "leftCorner": "AI WORKFLOW · TIPS",
      "rightCorner": "实用技巧合集",
      "cellSize": 38,
      "drift": 6
    }
  },
  {
    "type": "c-bg-orange-gradient",
    "kind": "effect",
    "file": "bg-orange-gradient.tsx",
    "label": "橙色渐变背景",
    "icon": "🌅",
    "seconds": 15,
    "fields": [
      {
        "key": "glowIntensity",
        "label": "呼吸光强度（0~1）",
        "kind": "number",
        "min": 0,
        "max": 1
      },
      {
        "key": "glowSpeed",
        "label": "呼吸频率",
        "kind": "number",
        "min": 0,
        "max": 3
      },
      {
        "key": "vignette",
        "label": "暗角压边（0~1）",
        "kind": "number",
        "min": 0,
        "max": 1
      }
    ],
    "defaults": {
      "glowIntensity": 0.55,
      "glowSpeed": 0.7,
      "vignette": 0.35
    }
  },
  {
    "type": "c-bg-sky-sunset",
    "kind": "effect",
    "file": "bg-sky-sunset.tsx",
    "label": "天空日落玻璃背景",
    "icon": "🌇",
    "seconds": 15,
    "fields": [
      {
        "key": "ribbedGlass",
        "label": "竖条纹玻璃强度（0~1）",
        "kind": "number",
        "min": 0,
        "max": 1
      },
      {
        "key": "glowBreath",
        "label": "中心光晕呼吸幅度",
        "kind": "number",
        "min": 0,
        "max": 1
      }
    ],
    "defaults": {
      "ribbedGlass": 0.7,
      "glowBreath": 0.35
    }
  },
  {
    "type": "c-checker-note",
    "kind": "effect",
    "file": "checker-note.tsx",
    "label": "棋盘侧栏要点卡",
    "icon": "🗂️",
    "seconds": 8,
    "fields": [
      {
        "key": "badge",
        "label": "顶部小标签",
        "kind": "text"
      },
      {
        "key": "title",
        "label": "核心关键词",
        "kind": "text"
      },
      {
        "key": "line1",
        "label": "要点 1",
        "kind": "text"
      },
      {
        "key": "line2",
        "label": "要点 2",
        "kind": "text"
      },
      {
        "key": "accent",
        "label": "撞色主题",
        "kind": "color"
      }
    ],
    "defaults": {
      "badge": "STEP 01",
      "title": "极简灵感收件箱",
      "line1": "录音 · 飞书文档",
      "line2": "本机离线自动转写",
      "accent": "#3EE83A"
    }
  },
  {
    "type": "c-checker-sticker",
    "kind": "effect",
    "file": "checker-sticker.tsx",
    "label": "棋盘贴纸标签",
    "icon": "📌",
    "seconds": 3.5,
    "fields": [
      {
        "key": "text",
        "label": "文字内容",
        "kind": "text"
      },
      {
        "key": "bg",
        "label": "底色",
        "kind": "color"
      },
      {
        "key": "fg",
        "label": "字色",
        "kind": "color"
      },
      {
        "key": "size",
        "label": "字号",
        "kind": "number",
        "min": 20,
        "max": 110
      },
      {
        "key": "rot",
        "label": "倾斜角度（度）",
        "kind": "number",
        "min": -15,
        "max": 15
      }
    ],
    "defaults": {
      "text": "零软件费用 · 全程本机",
      "bg": "#FFC21A",
      "fg": "#0b0b0b",
      "size": 42,
      "rot": -2.5
    }
  },
  {
    "type": "c-checker-tip",
    "kind": "effect",
    "file": "checker-tip.tsx",
    "label": "棋盘章节卡",
    "icon": "🏷️",
    "seconds": 2.6,
    "fields": [
      {
        "key": "num",
        "label": "章节编号",
        "kind": "text"
      },
      {
        "key": "kicker",
        "label": "英文小标",
        "kind": "text"
      },
      {
        "key": "title",
        "label": "中文标题",
        "kind": "text"
      },
      {
        "key": "sub",
        "label": "补充说明（可选）",
        "kind": "text"
      },
      {
        "key": "accent",
        "label": "主题色",
        "kind": "color"
      }
    ],
    "defaults": {
      "num": "01",
      "kicker": "STEP 01",
      "title": "解决每天最耗时的找素材",
      "sub": "",
      "accent": "#FF6A00"
    }
  },
  {
    "type": "c-host-pip",
    "kind": "effect",
    "file": "host-pip.tsx",
    "label": "人像平滑缩放停靠",
    "icon": "🎥",
    "seconds": 190.6,
    "fields": [
      {
        "key": "video",
        "label": "人像视频素材",
        "kind": "image"
      },
      {
        "key": "heroX",
        "label": "开场/结尾 X（%）",
        "kind": "number",
        "min": 10,
        "max": 95
      },
      {
        "key": "heroY",
        "label": "开场/结尾 Y（%）",
        "kind": "number",
        "min": 10,
        "max": 90
      },
      {
        "key": "heroW",
        "label": "开场/结尾 宽度（%）",
        "kind": "number",
        "min": 8,
        "max": 45
      },
      {
        "key": "dockX",
        "label": "停靠位置 X（%）",
        "kind": "number",
        "min": 5,
        "max": 95
      },
      {
        "key": "dockY",
        "label": "停靠位置 Y（%）",
        "kind": "number",
        "min": 5,
        "max": 95
      },
      {
        "key": "dockW",
        "label": "停靠宽度（%）",
        "kind": "number",
        "min": 6,
        "max": 30
      },
      {
        "key": "shrinkAt",
        "label": "开始缩小秒数",
        "kind": "number",
        "min": 0,
        "max": 60
      },
      {
        "key": "expandAt",
        "label": "结尾放大秒数",
        "kind": "number",
        "min": 10,
        "max": 600
      },
      {
        "key": "animSec",
        "label": "缩放动画时长（秒）",
        "kind": "number",
        "min": 0.2,
        "max": 2
      },
      {
        "key": "radius",
        "label": "圆角",
        "kind": "number",
        "min": 0,
        "max": 40
      },
      {
        "key": "borderColor",
        "label": "边框颜色",
        "kind": "color"
      }
    ],
    "defaults": {
      "video": "",
      "heroX": 82,
      "heroY": 54,
      "heroW": 19,
      "dockX": 88.6,
      "dockY": 76.9,
      "dockW": 12.6,
      "shrinkAt": 3.35,
      "expandAt": 185.7,
      "animSec": 0.6,
      "radius": 20,
      "borderColor": "#ffffff"
    }
  },
  {
    "type": "c-jianying-swarm",
    "kind": "effect",
    "file": "jianying-swarm.tsx",
    "label": "剪映多光标飞轨",
    "icon": "⚡",
    "seconds": 4.5,
    "fields": [
      {
        "key": "viewMode",
        "label": "镜头模式",
        "kind": "select",
        "options": [
          {
            "value": "实景照片贴屏",
            "label": "实景照片贴屏"
          },
          {
            "value": "3D斜拍视角",
            "label": "3D斜拍视角"
          },
          {
            "value": "正面全屏（绿幕贴屏用）",
            "label": "正面全屏（绿幕贴屏用）"
          }
        ]
      },
      {
        "key": "screenImg",
        "label": "真实剪映全屏截图（必填最真实）",
        "kind": "image"
      },
      {
        "key": "deskPhoto",
        "label": "实景桌面/显示器照片（实景模式用）",
        "kind": "image"
      },
      {
        "key": "screenCorners",
        "label": "显示器屏幕四角 % (左上;右上;右下;左下)",
        "kind": "text"
      },
      {
        "key": "calibrate",
        "label": "显示四角校准十字（调坐标时打开）",
        "kind": "bool"
      },
      {
        "key": "speed",
        "label": "飞入节奏倍速",
        "kind": "number",
        "min": 0.5,
        "max": 2.5,
        "step": 0.1
      },
      {
        "key": "cursorCount",
        "label": "协作光标数量",
        "kind": "number",
        "min": 4,
        "max": 18,
        "step": 1
      },
      {
        "key": "showLines",
        "label": "显示彩色牵引与对齐线",
        "kind": "bool"
      },
      {
        "key": "handheld",
        "label": "真实手持微晃与缓慢推镜",
        "kind": "bool"
      },
      {
        "key": "glare",
        "label": "真实屏幕微反光强度",
        "kind": "number",
        "min": 0,
        "max": 1,
        "step": 0.05
      },
      {
        "key": "trackBg",
        "label": "未落轨遮罩底色（对齐剪映轨道底色）",
        "kind": "color"
      },
      {
        "key": "previewImg",
        "label": "备用缩略图（仅未传剪映截图时生效）",
        "kind": "image"
      },
      {
        "key": "subtitle",
        "label": "备用字幕（仅未传剪映截图时生效）",
        "kind": "text"
      }
    ],
    "defaults": {
      "viewMode": "实景照片贴屏",
      "screenImg": "",
      "deskPhoto": "",
      "screenCorners": "26.15,12.75; 78.25,4.90; 76.75,77.15; 24.85,67.90",
      "calibrate": false,
      "speed": 1,
      "cursorCount": 14,
      "showLines": true,
      "handheld": true,
      "glare": 0.35,
      "trackBg": "#111216",
      "previewImg": "",
      "subtitle": "所有视频都可以用代码自动剪辑"
    },
    "description": "Vibe Motion 同款：仿剪映多轨界面 + 多智能体彩色光标 + 牵引对齐线 + 素材/特效/音轨飞入吸附轨道，支持 3D 斜拍与正面全屏切换"
  },
  {
    "type": "c-mcp-workbench-demo-25s",
    "kind": "effect",
    "file": "mcp-workbench-demo-25s.tsx",
    "label": "反重力+MCP工作台25秒生长与拖动实录",
    "icon": "🎬",
    "seconds": 25,
    "fields": [],
    "defaults": {}
  },
  {
    "type": "c-mouse-click",
    "kind": "effect",
    "file": "mouse-click.tsx",
    "label": "鼠标点击",
    "icon": "🖱️",
    "seconds": 1.8,
    "fields": [
      {
        "key": "fromX",
        "label": "从哪边移过来 X（相对点击点，%）",
        "kind": "number",
        "min": -60,
        "max": 60
      },
      {
        "key": "fromY",
        "label": "从哪边移过来 Y（相对点击点，%）",
        "kind": "number",
        "min": -60,
        "max": 60
      },
      {
        "key": "moveSec",
        "label": "移动用时（秒）",
        "kind": "number",
        "min": 0,
        "max": 5
      },
      {
        "key": "clickSec",
        "label": "第几秒点击",
        "kind": "number",
        "min": 0,
        "max": 10
      },
      {
        "key": "size",
        "label": "鼠标大小",
        "kind": "number",
        "min": 20,
        "max": 120
      },
      {
        "key": "ring",
        "label": "点击波纹颜色",
        "kind": "color"
      }
    ],
    "defaults": {
      "fromX": -12,
      "fromY": 14,
      "moveSec": 0.6,
      "clickSec": 0.7,
      "size": 46,
      "ring": "#ff7a45"
    }
  },
  {
    "type": "c-news-card",
    "kind": "effect",
    "file": "news-card.tsx",
    "label": "新闻快讯卡",
    "icon": "📰",
    "seconds": 5,
    "fields": [
      {
        "key": "tag",
        "label": "标签",
        "kind": "text"
      },
      {
        "key": "title",
        "label": "标题",
        "kind": "textarea"
      },
      {
        "key": "source",
        "label": "来源",
        "kind": "text"
      },
      {
        "key": "image",
        "label": "配图",
        "kind": "image"
      },
      {
        "key": "accent",
        "label": "标签颜色",
        "kind": "color"
      },
      {
        "key": "dark",
        "label": "深色卡片",
        "kind": "bool"
      },
      {
        "key": "cps",
        "label": "打字速度（字/秒）",
        "kind": "number",
        "min": 4,
        "max": 40
      }
    ],
    "defaults": {
      "tag": "突发",
      "title": "英伟达发布新一代 AI 芯片",
      "source": "来源：路透社 · 2026-11-09",
      "image": "",
      "accent": "#e8382f",
      "dark": false,
      "cps": 16
    },
    "description": "红色快讯标签 + 标题逐字出现 + 配图 + 来源，适合讲新闻、爆料、官方公告"
  },
  {
    "type": "c-paper-pill-header",
    "kind": "effect",
    "file": "paper-pill-header.tsx",
    "label": "混搭极简·左上轻字章节标",
    "icon": "🏷️",
    "seconds": 30,
    "fields": [
      {
        "key": "badge",
        "label": "序号",
        "kind": "text"
      },
      {
        "key": "title",
        "label": "短标题",
        "kind": "text"
      },
      {
        "key": "accent",
        "label": "强调色",
        "kind": "color"
      }
    ],
    "defaults": {
      "badge": "01",
      "title": "AI 剪辑横评",
      "accent": "#E2571E"
    }
  },
  {
    "type": "c-pro-big-word",
    "kind": "effect",
    "file": "pro-big-word.tsx",
    "label": "Pro 大字砸入·色差",
    "icon": "💥",
    "seconds": 2.2,
    "fields": [
      {
        "key": "text",
        "label": "主大字",
        "kind": "text"
      },
      {
        "key": "sub",
        "label": "副标题（可选）",
        "kind": "text"
      },
      {
        "key": "size",
        "label": "字号",
        "kind": "number",
        "min": 90,
        "max": 320
      },
      {
        "key": "accentColor",
        "label": "外发光主色",
        "kind": "color"
      },
      {
        "key": "glitch",
        "label": "色差冲击强度（0~40）",
        "kind": "number",
        "min": 0,
        "max": 40
      }
    ],
    "defaults": {
      "text": "同质化",
      "sub": "千篇一律 · 没有风格",
      "size": 210,
      "accentColor": "#ff7a3d",
      "glitch": 24
    }
  },
  {
    "type": "c-pro-clone-wall",
    "kind": "effect",
    "file": "pro-clone-wall.tsx",
    "label": "Pro 3D 同质化卡片墙",
    "icon": "🧱",
    "seconds": 4.5,
    "fields": [
      {
        "key": "tag",
        "label": "角标文字",
        "kind": "text"
      },
      {
        "key": "title",
        "label": "卡片标题",
        "kind": "text"
      },
      {
        "key": "sub",
        "label": "卡片字幕",
        "kind": "text"
      },
      {
        "key": "accentColor",
        "label": "强调橙色",
        "kind": "color"
      },
      {
        "key": "sameSec",
        "label": "同步闪光秒数",
        "kind": "number",
        "min": 0.4,
        "max": 10,
        "step": 0.1
      },
      {
        "key": "graySec",
        "label": "变灰压暗秒数（接大字）",
        "kind": "number",
        "min": 0.8,
        "max": 12,
        "step": 0.1
      }
    ],
    "defaults": {
      "tag": "AI 一键成片",
      "title": "震惊！3 个技巧",
      "sub": "你一定要知道的……",
      "accentColor": "#ff7a3d",
      "sameSec": 1.5,
      "graySec": 2.5
    }
  },
  {
    "type": "c-pro-light-leak",
    "kind": "effect",
    "file": "pro-light-leak.tsx",
    "label": "Pro 漏光转场",
    "icon": "✨",
    "seconds": 0.9,
    "fields": [
      {
        "key": "hueShift",
        "label": "色相偏移（-60~60）",
        "kind": "number",
        "min": -60,
        "max": 60
      },
      {
        "key": "intensity",
        "label": "亮度强度（0.3~1.2）",
        "kind": "number",
        "min": 0.3,
        "max": 1.2,
        "step": 0.05
      },
      {
        "key": "direction",
        "label": "扫光方向",
        "kind": "select",
        "options": [
          {
            "value": "ltr",
            "label": "从左向右扫过"
          },
          {
            "value": "rtl",
            "label": "从右向左扫过"
          },
          {
            "value": "center",
            "label": "中心爆发"
          }
        ]
      }
    ],
    "defaults": {
      "hueShift": 0,
      "intensity": 0.9,
      "direction": "ltr"
    }
  },
  {
    "type": "c-pro-sync-list",
    "kind": "effect",
    "file": "pro-sync-list.tsx",
    "label": "Pro 同步高亮列表",
    "icon": "📋",
    "seconds": 4,
    "fields": [
      {
        "key": "title",
        "label": "卡片标题",
        "kind": "text"
      },
      {
        "key": "items",
        "label": "条目（每行一项，支持「名称|相对秒数」）",
        "kind": "textarea"
      },
      {
        "key": "posX",
        "label": "水平位置 %（0~100）",
        "kind": "number",
        "min": 5,
        "max": 90
      },
      {
        "key": "posY",
        "label": "垂直位置 %（0~100）",
        "kind": "number",
        "min": 10,
        "max": 80
      },
      {
        "key": "cardWidth",
        "label": "卡片宽度（px）",
        "kind": "number",
        "min": 280,
        "max": 680
      },
      {
        "key": "accentColor",
        "label": "高亮主色",
        "kind": "color"
      }
    ],
    "defaults": {
      "title": "任意大模型直连",
      "items": "DeepSeek|0.2\nKimi|0.9\nClaude|1.6\nGemini|2.3\nGPT / Codex|3.0",
      "posX": 76,
      "posY": 44,
      "cardWidth": 450,
      "accentColor": "#ff7a3d"
    }
  },
  {
    "type": "c-pro-vs-hook",
    "kind": "effect",
    "file": "pro-vs-hook.tsx",
    "label": "Pro 对比开头钩子(VS)",
    "icon": "⚡",
    "seconds": 4.5,
    "fields": [
      {
        "key": "leftStyle",
        "label": "左侧平庸 AI 风格",
        "kind": "select",
        "options": [
          {
            "value": "tech",
            "label": "科技蓝模板味（粒子+网格+黄字）"
          },
          {
            "value": "ppt",
            "label": "PPT 图文幻灯片味"
          }
        ]
      },
      {
        "key": "leftLabel",
        "label": "左侧标题",
        "kind": "text"
      },
      {
        "key": "rightLabel",
        "label": "右侧标题",
        "kind": "text"
      },
      {
        "key": "rightImage",
        "label": "右侧真实成片截图（可选）",
        "kind": "image"
      },
      {
        "key": "winText",
        "label": "右侧胜出标签",
        "kind": "text"
      },
      {
        "key": "failSec",
        "label": "左侧翻车打✕秒数",
        "kind": "number",
        "min": 0.4,
        "max": 10,
        "step": 0.1
      },
      {
        "key": "note",
        "label": "底部标注",
        "kind": "text"
      }
    ],
    "defaults": {
      "leftStyle": "tech",
      "leftLabel": "普通模型 · 一键成片",
      "rightLabel": "我 + AI 一起剪",
      "rightImage": "",
      "winText": "有你的风格",
      "failSec": 2,
      "note": "* 左：示意　右：真实成片"
    }
  },
  {
    "type": "c-pro-word-rail",
    "kind": "effect",
    "file": "pro-word-rail.tsx",
    "label": "Pro 快切词条轨道",
    "icon": "⚡",
    "seconds": 4,
    "fields": [
      {
        "key": "items",
        "label": "词条列表（每行一项，支持「词条|相对秒数」）",
        "kind": "textarea"
      },
      {
        "key": "accentColor",
        "label": "当前词高亮色",
        "kind": "color"
      },
      {
        "key": "labelY",
        "label": "上方大标签位置 %",
        "kind": "number",
        "min": 5,
        "max": 35
      },
      {
        "key": "railY",
        "label": "下方进度条位置 %",
        "kind": "number",
        "min": 65,
        "max": 88
      }
    ],
    "defaults": {
      "items": "剪口播|0.0\n找素材|0.7\n加字幕|1.4\n加动效|2.1\n配音效|2.8\n一键导出|3.4",
      "accentColor": "#ff7a3d",
      "labelY": 10,
      "railY": 77
    }
  },
  {
    "type": "c-rank-act1-hook",
    "kind": "effect",
    "file": "rank-act1-hook.tsx",
    "label": "横评第1幕·四套实测与三硬指标",
    "icon": "🏆",
    "seconds": 31.3,
    "fields": [
      {
        "key": "webboxVid",
        "label": "00s快切1·网页黑盒录屏",
        "kind": "image"
      },
      {
        "key": "jyRoughVid",
        "label": "01s快切2·豆包剪映录屏",
        "kind": "image"
      },
      {
        "key": "fableVid",
        "label": "02s快切3·Fable5.2代码动效",
        "kind": "image"
      },
      {
        "key": "splitImg",
        "label": "03s快切4·反重力MCP分屏",
        "kind": "image"
      },
      {
        "key": "v7Vid",
        "label": "60fps高级动效实拍",
        "kind": "image"
      },
      {
        "key": "dragVid",
        "label": "随时调整鼠标拖拽实拍",
        "kind": "image"
      },
      {
        "key": "mindArt",
        "label": "剪辑思维3D视觉插画",
        "kind": "image"
      },
      {
        "key": "starBg",
        "label": "备用底图",
        "kind": "image"
      }
    ],
    "defaults": {
      "webboxVid": "",
      "jyRoughVid": "",
      "fableVid": "",
      "splitImg": "",
      "v7Vid": "",
      "dragVid": "",
      "mindArt": "",
      "starBg": ""
    }
  },
  {
    "type": "c-rank-act2-webbox",
    "kind": "effect",
    "file": "rank-act2-webbox.tsx",
    "label": "横评第2幕·拉完了网页黑盒工具",
    "icon": "🚫",
    "seconds": 28.26,
    "fields": [
      {
        "key": "webboxVid",
        "label": "网页黑盒实操录屏",
        "kind": "image"
      },
      {
        "key": "vipTrapArt",
        "label": "充会员3D视觉插画",
        "kind": "image"
      },
      {
        "key": "reeditArt",
        "label": "最后自己剪3D视觉插画",
        "kind": "image"
      },
      {
        "key": "starBg",
        "label": "备用底图",
        "kind": "image"
      }
    ],
    "defaults": {
      "webboxVid": "",
      "vipTrapArt": "",
      "reeditArt": "",
      "starBg": ""
    }
  },
  {
    "type": "c-rank-act3-jianying",
    "kind": "effect",
    "file": "rank-act3-jianying.tsx",
    "label": "横评第3幕·豆包连剪映与开源平替",
    "icon": "✂️",
    "seconds": 42.86,
    "fields": [
      {
        "key": "jianyingVid",
        "label": "剪映桌面概览实拍",
        "kind": "image"
      },
      {
        "key": "doubaoCutVid",
        "label": "豆包连剪映砍气口字幕录屏",
        "kind": "image"
      },
      {
        "key": "jianyingVipVid",
        "label": "剪映VIP会员墙与短板录屏",
        "kind": "image"
      },
      {
        "key": "openVid",
        "label": "开源平替实操录屏",
        "kind": "image"
      },
      {
        "key": "starBg",
        "label": "备用底图",
        "kind": "image"
      }
    ],
    "defaults": {
      "jianyingVid": "",
      "doubaoCutVid": "",
      "jianyingVipVid": "",
      "openVid": "",
      "starBg": ""
    }
  },
  {
    "type": "c-rank-act4-remotion",
    "kind": "effect",
    "file": "rank-act4-remotion.tsx",
    "label": "横评第4幕·纯代码Remotion与痛点",
    "icon": "💻",
    "seconds": 45.96,
    "fields": [
      {
        "key": "remotionCodeVid",
        "label": "Remotion代码盲剪录屏",
        "kind": "image"
      },
      {
        "key": "remotionAgentVid",
        "label": "代码Agent耗时实拍",
        "kind": "image"
      },
      {
        "key": "d1123Vid",
        "label": "Claude D1123质感实拍",
        "kind": "image"
      },
      {
        "key": "opusAnimVid",
        "label": "Remotion高质感动画实拍",
        "kind": "image"
      },
      {
        "key": "starBg",
        "label": "备用底图",
        "kind": "image"
      }
    ],
    "defaults": {
      "remotionCodeVid": "",
      "remotionAgentVid": "",
      "d1123Vid": "",
      "opusAnimVid": "",
      "starBg": ""
    }
  },
  {
    "type": "c-rank-act5-mcp",
    "kind": "effect",
    "file": "rank-act5-mcp.tsx",
    "label": "横评第5幕·夯爆谷歌反重力+MCP工作台",
    "icon": "🚀",
    "seconds": 61.16,
    "fields": [
      {
        "key": "v7Vid",
        "label": "代码派高级动效实拍",
        "kind": "image"
      },
      {
        "key": "jianyingVid",
        "label": "剪映派可视化实拍",
        "kind": "image"
      },
      {
        "key": "splitImg",
        "label": "反重力+本地工作台1080p高清全貌",
        "kind": "image"
      },
      {
        "key": "splitLiveVid",
        "label": "反重力发指令→轨道左到右堆满1080p录屏",
        "kind": "image"
      },
      {
        "key": "quotaImg",
        "label": "反重力模型列表与使用量实拍图",
        "kind": "image"
      },
      {
        "key": "dragVid",
        "label": "鼠标拖拽微调+撤回真实录屏",
        "kind": "image"
      },
      {
        "key": "qcImg1",
        "label": "自检截图1",
        "kind": "image"
      },
      {
        "key": "qcImg2",
        "label": "自检截图2",
        "kind": "image"
      },
      {
        "key": "qcImg3",
        "label": "自检截图3",
        "kind": "image"
      },
      {
        "key": "qcImg4",
        "label": "自检截图4",
        "kind": "image"
      },
      {
        "key": "starBg",
        "label": "备用底图",
        "kind": "image"
      }
    ],
    "defaults": {
      "v7Vid": "",
      "jianyingVid": "",
      "splitImg": "",
      "splitLiveVid": "",
      "quotaImg": "",
      "dragVid": "",
      "qcImg1": "",
      "qcImg2": "",
      "qcImg3": "",
      "qcImg4": "",
      "starBg": ""
    }
  },
  {
    "type": "c-rank-act6-finale",
    "kind": "effect",
    "file": "rank-act6-finale.tsx",
    "label": "横评第6幕·客观总结与主页指路",
    "icon": "🎯",
    "seconds": 27.72,
    "fields": [
      {
        "key": "splitImg",
        "label": "本地工作台+反重力真实图",
        "kind": "image"
      },
      {
        "key": "jyRoughVid",
        "label": "剪映Vlog粗剪预览视频",
        "kind": "image"
      },
      {
        "key": "opusVid",
        "label": "Remotion动画实拍预览视频",
        "kind": "image"
      },
      {
        "key": "starBg",
        "label": "备用底图",
        "kind": "image"
      }
    ],
    "defaults": {
      "splitImg": "",
      "jyRoughVid": "",
      "opusVid": "",
      "starBg": ""
    }
  },
  {
    "type": "c-sky-beat-pill",
    "kind": "effect",
    "file": "sky-beat-pill.tsx",
    "label": "天空Pro·顶部节奏微提示胶囊",
    "icon": "⚡",
    "seconds": 2.8,
    "fields": [
      {
        "key": "text",
        "label": "提示文案",
        "kind": "text"
      },
      {
        "key": "tone",
        "label": "风格",
        "kind": "select",
        "options": [
          {
            "value": "橙光",
            "label": "橙光"
          },
          {
            "value": "青蓝",
            "label": "青蓝"
          },
          {
            "value": "警示红",
            "label": "警示红"
          },
          {
            "value": "成功绿",
            "label": "成功绿"
          }
        ]
      }
    ],
    "defaults": {
      "text": "⚡ 提前 0.10s 抢拍",
      "tone": "橙光"
    }
  },
  {
    "type": "c-sky-code-pain",
    "kind": "effect",
    "file": "sky-code-pain.tsx",
    "label": "天空Pro·纯代码死穴演示屏",
    "icon": "💻",
    "seconds": 12,
    "fields": [
      {
        "key": "mode",
        "label": "演示场景",
        "kind": "select",
        "options": [
          {
            "value": "不可视化·满屏代码瞎等",
            "label": "不可视化·满屏代码瞎等"
          },
          {
            "value": "不可编辑·95%重跑崩盘",
            "label": "不可编辑·95%重跑崩盘"
          }
        ]
      },
      {
        "key": "badge",
        "label": "警告标签",
        "kind": "text"
      },
      {
        "key": "headline",
        "label": "右侧核心痛点",
        "kind": "text"
      },
      {
        "key": "bullets",
        "label": "痛点列表（|分隔）",
        "kind": "textarea"
      }
    ],
    "defaults": {
      "mode": "不可视化·满屏代码瞎等",
      "badge": "死穴 01 · 不可视化",
      "headline": "满屏代码 · 30s 偏没偏全靠猜",
      "bullets": "看不到第 30 秒实时画面|字偏没偏完全盲盒|只能全片渲染完才发现翻车|时间全耗在干等导出"
    }
  },
  {
    "type": "c-sky-compare-cards",
    "kind": "effect",
    "file": "sky-compare-cards.tsx",
    "label": "天空Pro·双栏玻璃对比卡",
    "icon": "⚖️",
    "seconds": 6,
    "fields": [
      {
        "key": "leftBadge",
        "label": "左卡徽标",
        "kind": "text"
      },
      {
        "key": "leftTitle",
        "label": "左卡标题",
        "kind": "text"
      },
      {
        "key": "leftItems",
        "label": "左卡要点（|分隔）",
        "kind": "textarea"
      },
      {
        "key": "leftMetricLabel",
        "label": "左卡指标名",
        "kind": "text"
      },
      {
        "key": "leftMetricValue",
        "label": "左卡进度(0-100)",
        "kind": "number",
        "min": 0,
        "max": 100
      },
      {
        "key": "leftTone",
        "label": "左卡风格",
        "kind": "select",
        "options": [
          {
            "value": "警示红",
            "label": "警示红"
          },
          {
            "value": "蓝灰",
            "label": "蓝灰"
          },
          {
            "value": "橙金",
            "label": "橙金"
          }
        ]
      },
      {
        "key": "connector",
        "label": "中间符号",
        "kind": "text"
      },
      {
        "key": "rightBadge",
        "label": "右卡徽标",
        "kind": "text"
      },
      {
        "key": "rightTitle",
        "label": "右卡标题",
        "kind": "text"
      },
      {
        "key": "rightItems",
        "label": "右卡要点（|分隔）",
        "kind": "textarea"
      },
      {
        "key": "rightMetricLabel",
        "label": "右卡指标名",
        "kind": "text"
      },
      {
        "key": "rightMetricValue",
        "label": "右卡进度(0-100)",
        "kind": "number",
        "min": 0,
        "max": 100
      },
      {
        "key": "rightTone",
        "label": "右卡风格",
        "kind": "select",
        "options": [
          {
            "value": "成功绿",
            "label": "成功绿"
          },
          {
            "value": "警示红",
            "label": "警示红"
          },
          {
            "value": "橙金",
            "label": "橙金"
          }
        ]
      }
    ],
    "defaults": {
      "leftBadge": "❌ 扔白纸盲改",
      "leftTitle": "8–9 轮还是跑偏",
      "leftItems": "每次从零算坐标|颜色字体随缘飘|转场节奏全靠猜",
      "leftMetricLabel": "返工消耗",
      "leftMetricValue": 88,
      "leftTone": "警示红",
      "connector": "VS",
      "rightBadge": "✓ 通用模板规范",
      "rightTitle": "Neon 填空直接出片",
      "rightItems": "Claude 提前定死视觉规范|Neon 只负责按槽填内容|质感与原片一模一样",
      "rightMetricLabel": "一次成片稳定度",
      "rightMetricValue": 96,
      "rightTone": "成功绿"
    }
  },
  {
    "type": "c-sky-header",
    "kind": "effect",
    "file": "sky-header.tsx",
    "label": "天空Pro·统一顶栏进度条",
    "icon": "🧭",
    "seconds": 30,
    "fields": [
      {
        "key": "badge",
        "label": "左侧序号",
        "kind": "text"
      },
      {
        "key": "title",
        "label": "左侧标题（【】高亮）",
        "kind": "text"
      },
      {
        "key": "chapters",
        "label": "章节列表（|分隔）",
        "kind": "text"
      },
      {
        "key": "activeIndex",
        "label": "当前章节(1-5)",
        "kind": "number",
        "min": 1,
        "max": 6
      },
      {
        "key": "accent",
        "label": "高亮橙色",
        "kind": "color"
      }
    ],
    "defaults": {
      "badge": "01",
      "title": "为什么总【跑偏】",
      "chapters": "01 跑偏根因|02 模板三核心|03 代码两死穴|04 MCP两轮流|05 实在话总结",
      "activeIndex": 1,
      "accent": "#FF9A62"
    }
  },
  {
    "type": "c-sky-hero-card",
    "kind": "effect",
    "file": "sky-hero-card.tsx",
    "label": "天空Pro·视觉焦点卡片",
    "icon": "✨",
    "seconds": 4,
    "fields": [
      {
        "key": "tag",
        "label": "顶部标签",
        "kind": "text"
      },
      {
        "key": "title",
        "label": "主标题（【】高亮）",
        "kind": "text"
      },
      {
        "key": "subtitle",
        "label": "副标题（【】高亮）",
        "kind": "text"
      },
      {
        "key": "pills",
        "label": "底部特性标签（|分隔）",
        "kind": "text"
      },
      {
        "key": "image",
        "label": "展示图片（可选）",
        "kind": "image"
      },
      {
        "key": "layout",
        "label": "版式",
        "kind": "select",
        "options": [
          {
            "value": "纯文字居中",
            "label": "纯文字居中"
          },
          {
            "value": "左图右文",
            "label": "左图右文"
          },
          {
            "value": "顶文大图",
            "label": "顶文大图"
          }
        ]
      },
      {
        "key": "accent",
        "label": "高亮色",
        "kind": "color"
      }
    ],
    "defaults": {
      "tag": "GEMINI 4 NEON · 60FPS 实测",
      "title": "不需要 Claude · 照样跑出【丝滑科技感】",
      "subtitle": "通用模板 + 本地多轨工作台 MCP 接口 · 只消耗反重力常规额度",
      "pills": "视觉规范定死|组件封装复用|逐字 -0.1s 抢拍",
      "image": "",
      "layout": "纯文字居中",
      "accent": "#FF9A62"
    }
  },
  {
    "type": "c-sky-rhythm-studio",
    "kind": "effect",
    "file": "sky-rhythm-studio.tsx",
    "label": "天空Pro·拼图组件箱与节奏红线",
    "icon": "🧩",
    "seconds": 15,
    "fields": [
      {
        "key": "heading",
        "label": "主标题",
        "kind": "text"
      },
      {
        "key": "cards",
        "label": "4个拼图卡（标题:说明|分隔）",
        "kind": "textarea"
      },
      {
        "key": "rhythmRule",
        "label": "节奏红线文案",
        "kind": "text"
      },
      {
        "key": "t1",
        "label": "卡1点亮秒",
        "kind": "number",
        "min": 0,
        "max": 30
      },
      {
        "key": "t2",
        "label": "卡2点亮秒",
        "kind": "number",
        "min": 0,
        "max": 30
      },
      {
        "key": "t3",
        "label": "卡3点亮秒",
        "kind": "number",
        "min": 0,
        "max": 30
      },
      {
        "key": "t4",
        "label": "卡4点亮秒",
        "kind": "number",
        "min": 0,
        "max": 30
      }
    ],
    "defaults": {
      "heading": "核心 02 · 常用特效组件封装 & 节奏红线",
      "cards": "吐槽同质化:直接出双栏对比卡|口播报亮点:大字快切强冲击|元素快速飞入:叠加运动模糊|画面元素太密:硬切 + 自动配音效",
      "rhythmRule": "自动检测脚本卡红线：不到 2 秒必须有新画面，绝不让观众发呆",
      "t1": 2,
      "t2": 5,
      "t3": 7.5,
      "t4": 10
    }
  },
  {
    "type": "c-sky-safezone-blueprint",
    "kind": "effect",
    "file": "sky-safezone-blueprint.tsx",
    "label": "天空Pro·安全区与视觉规范蓝图",
    "icon": "📐",
    "seconds": 12,
    "fields": [
      {
        "key": "heading",
        "label": "蓝图标题",
        "kind": "text"
      },
      {
        "key": "rule1",
        "label": "规范1",
        "kind": "text"
      },
      {
        "key": "rule2",
        "label": "规范2",
        "kind": "text"
      },
      {
        "key": "rule3",
        "label": "规范3",
        "kind": "text"
      },
      {
        "key": "rule4",
        "label": "规范4",
        "kind": "text"
      }
    ],
    "defaults": {
      "heading": "核心 01 · 视觉设计系统 & 安全区红线",
      "rule1": "背景统一质感 · 竖纹天空日落玻璃",
      "rule2": "卡片统一留白 · 16:9 标准边距网格",
      "rule3": "底部安全字幕带 · y ≥ 84% 严禁压字",
      "rule4": "口播微推拉镜头 · 画面呼吸感"
    }
  },
  {
    "type": "c-sky-timing-lead",
    "kind": "effect",
    "file": "sky-timing-lead.tsx",
    "label": "天空Pro·抢拍波形与脱敏录屏",
    "icon": "⏱️",
    "seconds": 16,
    "fields": [
      {
        "key": "heading",
        "label": "主标题",
        "kind": "text"
      },
      {
        "key": "leadLabel",
        "label": "抢拍数值",
        "kind": "text"
      },
      {
        "key": "leadSub",
        "label": "抢拍原理",
        "kind": "text"
      },
      {
        "key": "recTitle",
        "label": "右侧录屏标题",
        "kind": "text"
      },
      {
        "key": "recImage",
        "label": "录屏实拍图（可选）",
        "kind": "image"
      },
      {
        "key": "recBadges",
        "label": "右侧亮点（|分隔）",
        "kind": "text"
      }
    ],
    "defaults": {
      "heading": "核心 03 · 逐字 -0.1s 抢拍 & 自动脱敏录屏",
      "leadLabel": "-0.10s",
      "leadSub": "人眼反应略慢于耳朵 · 弹窗高亮框提前 0.1 秒抢半拍才舒服",
      "recTitle": "后台同步录屏 · 自动隐私打码",
      "recImage": "",
      "recBadges": "按配音时间自动录制|头像 & 电脑路径脱敏|严丝合缝真素材"
    }
  },
  {
    "type": "c-sky-workflow-nodes",
    "kind": "effect",
    "file": "sky-workflow-nodes.tsx",
    "label": "天空Pro·MCP两轮工作流与投票卡",
    "icon": "🔌",
    "seconds": 12,
    "fields": [
      {
        "key": "mode",
        "label": "模式",
        "kind": "select",
        "options": [
          {
            "value": "MCP两轮流",
            "label": "MCP两轮流"
          },
          {
            "value": "互动三选一",
            "label": "互动三选一"
          }
        ]
      },
      {
        "key": "heading",
        "label": "顶部标题",
        "kind": "text"
      },
      {
        "key": "node1",
        "label": "节点1（标题:说明）",
        "kind": "text"
      },
      {
        "key": "node2",
        "label": "节点2（标题:说明）",
        "kind": "text"
      },
      {
        "key": "node3",
        "label": "节点3（标题:说明）",
        "kind": "text"
      },
      {
        "key": "footer",
        "label": "底部强调条",
        "kind": "text"
      },
      {
        "key": "activeAt1",
        "label": "节点1高亮秒",
        "kind": "number",
        "min": 0,
        "max": 60
      },
      {
        "key": "activeAt2",
        "label": "节点2高亮秒",
        "kind": "number",
        "min": 0,
        "max": 60
      },
      {
        "key": "activeAt3",
        "label": "节点3高亮秒",
        "kind": "number",
        "min": 0,
        "max": 60
      }
    ],
    "defaults": {
      "mode": "MCP两轮流",
      "heading": "通用模板 + 本地多轨工作台 MCP · 两轮跑片流",
      "node1": "第一轮 · MCP 铺轨:Neon 按模板铺好字幕·动效·音效，右边工作台实时刷新所见即所得",
      "node2": "第二轮 · 视觉自检:交付前自动截屏审片，精准修掉裁边与压字问题",
      "node3": "人工验收 · 像剪映拖轨:鼠标直接拖轨或单句微调，不满意一键撤回，只耗常规额度",
      "footer": "可视化 × 可编辑一次打穿 · 不额外烧 Token · 只消耗反重力常规额度",
      "activeAt1": 0,
      "activeAt2": 4.5,
      "activeAt3": 8.5
    }
  },
  {
    "type": "c-ui-box",
    "kind": "effect",
    "file": "ui-box.tsx",
    "label": "界面高亮框",
    "icon": "🔲",
    "seconds": 2,
    "fields": [
      {
        "key": "w",
        "label": "框宽（画面 %）",
        "kind": "number",
        "min": 1,
        "max": 100
      },
      {
        "key": "h",
        "label": "框高（画面 %）",
        "kind": "number",
        "min": 1,
        "max": 100
      },
      {
        "key": "label",
        "label": "标签文字",
        "kind": "text"
      },
      {
        "key": "labelPos",
        "label": "标签位置",
        "kind": "select",
        "options": [
          {
            "value": "左上",
            "label": "左上"
          },
          {
            "value": "上方居中",
            "label": "上方居中"
          },
          {
            "value": "左下",
            "label": "左下"
          }
        ]
      },
      {
        "key": "color",
        "label": "颜色",
        "kind": "color"
      },
      {
        "key": "dim",
        "label": "框外压暗",
        "kind": "number",
        "min": 0,
        "max": 0.9
      },
      {
        "key": "radius",
        "label": "圆角",
        "kind": "number",
        "min": 0,
        "max": 40
      },
      {
        "key": "labelSize",
        "label": "标签字号",
        "kind": "number",
        "min": 14,
        "max": 80
      }
    ],
    "defaults": {
      "w": 20,
      "h": 8,
      "label": "",
      "labelPos": "左上",
      "color": "#ff7a45",
      "dim": 0.45,
      "radius": 10,
      "labelSize": 28
    }
  },
  {
    "type": "c-v7-appsim-workbench",
    "kind": "effect",
    "file": "v7-appsim-workbench.tsx",
    "label": "v7第4幕·真实对话改片与多光标工作台CtrlZ",
    "icon": "🎛️",
    "seconds": 48.1,
    "fields": [
      {
        "key": "workbenchImg",
        "label": "真实对话+工作台分屏图",
        "kind": "image"
      },
      {
        "key": "shot1",
        "label": "自检抽帧1",
        "kind": "image"
      },
      {
        "key": "shot2",
        "label": "自检抽帧2",
        "kind": "image"
      },
      {
        "key": "shot3",
        "label": "自检抽帧3",
        "kind": "image"
      },
      {
        "key": "dragVid",
        "label": "真实拖轨改参录屏",
        "kind": "image"
      }
    ],
    "defaults": {
      "workbenchImg": "",
      "shot1": "",
      "shot2": "",
      "shot3": "",
      "dragVid": ""
    }
  },
  {
    "type": "c-v7-blank-paper-chaos",
    "kind": "effect",
    "file": "v7-blank-paper-chaos.tsx",
    "label": "v7实演·白纸盲改8-9轮跑偏",
    "icon": "📄",
    "seconds": 11.8,
    "fields": [
      {
        "key": "paperAt",
        "label": "切入白纸秒数",
        "kind": "number",
        "min": 1,
        "max": 12,
        "step": 0.1
      },
      {
        "key": "coordAt",
        "label": "算坐标飞入秒",
        "kind": "number",
        "min": 1,
        "max": 15,
        "step": 0.1
      },
      {
        "key": "colorAt",
        "label": "配颜色飞入秒",
        "kind": "number",
        "min": 1,
        "max": 15,
        "step": 0.1
      },
      {
        "key": "transAt",
        "label": "写转场飞入秒",
        "kind": "number",
        "min": 1,
        "max": 15,
        "step": 0.1
      },
      {
        "key": "driftAt",
        "label": "跑偏盖章秒",
        "kind": "number",
        "min": 1,
        "max": 15,
        "step": 0.1
      }
    ],
    "defaults": {
      "paperAt": 5.5,
      "coordAt": 8,
      "colorAt": 8.7,
      "transAt": 9.4,
      "driftAt": 10.4
    }
  },
  {
    "type": "c-v7-blank-rework",
    "kind": "effect",
    "file": "v7-blank-rework.tsx",
    "label": "v7第1幕·盲改八九轮到白纸跑偏与规范交接",
    "icon": "🎯",
    "seconds": 24.6,
    "fields": [
      {
        "key": "p2At",
        "label": "切白纸秒数",
        "kind": "number",
        "min": 2,
        "max": 10,
        "step": 0.1
      },
      {
        "key": "p3At",
        "label": "切视觉规范秒数",
        "kind": "number",
        "min": 8,
        "max": 16,
        "step": 0.1
      },
      {
        "key": "p4At",
        "label": "切Claude交接Neon秒数",
        "kind": "number",
        "min": 14,
        "max": 22,
        "step": 0.1
      }
    ],
    "defaults": {
      "p2At": 5.58,
      "p3At": 11.83,
      "p4At": 17.43
    }
  },
  {
    "type": "c-v7-claude-lock-hook",
    "kind": "effect",
    "file": "v7-claude-lock-hook.tsx",
    "label": "v7开场·锁住Claude与真实模板文档接MCP工作台",
    "icon": "🔒",
    "seconds": 11.4,
    "fields": [
      {
        "key": "lockAt",
        "label": "笼子落下上锁秒数",
        "kind": "number",
        "min": 0.2,
        "max": 4,
        "step": 0.1
      },
      {
        "key": "phase2At",
        "label": "切换真实模板文档秒数",
        "kind": "number",
        "min": 3,
        "max": 9,
        "step": 0.1
      },
      {
        "key": "mcpAt",
        "label": "说到MCP滑入工作台秒数",
        "kind": "number",
        "min": 6,
        "max": 11,
        "step": 0.1
      },
      {
        "key": "proofImg",
        "label": "上期实证截图",
        "kind": "image"
      },
      {
        "key": "workbenchImg",
        "label": "工作台实拍图",
        "kind": "image"
      }
    ],
    "defaults": {
      "lockAt": 0.75,
      "phase2At": 5.42,
      "mcpAt": 8.57,
      "proofImg": "",
      "workbenchImg": ""
    }
  },
  {
    "type": "c-v7-code-flaws",
    "kind": "effect",
    "file": "v7-code-flaws.tsx",
    "label": "v7第3幕·纯代码不可视化与95%归零崩盘",
    "icon": "💻",
    "seconds": 34.5,
    "fields": [],
    "defaults": {}
  },
  {
    "type": "c-v7-code-nightmare",
    "kind": "effect",
    "file": "v7-code-nightmare.tsx",
    "label": "v7实演·纯代码盲盒翻车与95%归零崩盘",
    "icon": "💥",
    "seconds": 12,
    "fields": [
      {
        "key": "mode",
        "label": "死穴场景",
        "kind": "select",
        "options": [
          {
            "value": "死穴01·不可视化盲盒翻车",
            "label": "死穴01·不可视化盲盒翻车"
          },
          {
            "value": "死穴02·95%满意归零重跑",
            "label": "死穴02·95%满意归零重跑"
          }
        ]
      },
      {
        "key": "crashAt",
        "label": "翻车/崩盘爆发秒数",
        "kind": "number",
        "min": 1,
        "max": 14,
        "step": 0.1
      }
    ],
    "defaults": {
      "mode": "死穴01·不可视化盲盒翻车",
      "crashAt": 6.2
    }
  },
  {
    "type": "c-v7-ending-podium",
    "kind": "effect",
    "file": "v7-ending-podium.tsx",
    "label": "v7第5幕·实在话双标对比与主页三选一收尾",
    "icon": "🏆",
    "seconds": 33.45,
    "fields": [
      {
        "key": "workbenchImg",
        "label": "工作台主页展示图",
        "kind": "image"
      },
      {
        "key": "claudeVid",
        "label": "Claude实录视频",
        "kind": "image"
      },
      {
        "key": "neonVid",
        "label": "Neon日更实录视频",
        "kind": "image"
      }
    ],
    "defaults": {
      "workbenchImg": "",
      "claudeVid": "",
      "neonVid": ""
    }
  },
  {
    "type": "c-v7-mcp-bridge",
    "kind": "effect",
    "file": "v7-mcp-bridge.tsx",
    "label": "v7实演·模板MCP接口热插拔组装",
    "icon": "🔌",
    "seconds": 6,
    "fields": [
      {
        "key": "leftTitle",
        "label": "左侧模块名",
        "kind": "text"
      },
      {
        "key": "centerPlug",
        "label": "中间接口名",
        "kind": "text"
      },
      {
        "key": "rightTitle",
        "label": "右侧工作台名",
        "kind": "text"
      },
      {
        "key": "workbenchImg",
        "label": "工作台截图",
        "kind": "image"
      },
      {
        "key": "bottomTag",
        "label": "底部强调条",
        "kind": "text"
      }
    ],
    "defaults": {
      "leftTitle": "通用视觉模板.md",
      "centerPlug": "标准 MCP 接口",
      "rightTitle": "本地多轨工作台",
      "workbenchImg": "",
      "bottomTag": "全程可视化 · 可微调 · 只消耗反重力常规额度"
    }
  },
  {
    "type": "c-v7-mcp-live-demo",
    "kind": "effect",
    "file": "v7-mcp-live-demo.tsx",
    "label": "v7实演·MCP实时刷轨与拖轨CtrlZ撤回",
    "icon": "🎛️",
    "seconds": 18.4,
    "fields": [
      {
        "key": "mode",
        "label": "演示模式",
        "kind": "select",
        "options": [
          {
            "value": "两轮跑片·刷轨+快门自检",
            "label": "两轮跑片·刷轨+快门自检"
          },
          {
            "value": "人工验收·拖轨+CtrlZ撤回",
            "label": "人工验收·拖轨+CtrlZ撤回"
          }
        ]
      },
      {
        "key": "round2At",
        "label": "切入第二轮自检秒数",
        "kind": "number",
        "min": 2,
        "max": 20,
        "step": 0.1
      },
      {
        "key": "sampleImg",
        "label": "自检截图1",
        "kind": "image"
      },
      {
        "key": "sampleImg2",
        "label": "自检截图2",
        "kind": "image"
      },
      {
        "key": "sampleImg3",
        "label": "自检截图3",
        "kind": "image"
      }
    ],
    "defaults": {
      "mode": "两轮跑片·刷轨+快门自检",
      "round2At": 12.9,
      "sampleImg": "",
      "sampleImg2": "",
      "sampleImg3": ""
    }
  },
  {
    "type": "c-v7-motion-blur-demo",
    "kind": "effect",
    "file": "v7-motion-blur-demo.tsx",
    "label": "v7实演·运动模糊飞入硬切与1.8s雷达",
    "icon": "⚡",
    "seconds": 14.6,
    "fields": [
      {
        "key": "hardCutAt",
        "label": "硬切爆发秒数",
        "kind": "number",
        "min": 1,
        "max": 12,
        "step": 0.1
      },
      {
        "key": "radarAt",
        "label": "切入1.8s雷达秒数",
        "kind": "number",
        "min": 2,
        "max": 14,
        "step": 0.1
      }
    ],
    "defaults": {
      "hardCutAt": 2.6,
      "radarAt": 6.5
    }
  },
  {
    "type": "c-v7-pillar-one",
    "kind": "effect",
    "file": "v7-pillar-one.tsx",
    "label": "v7核心一·悬浮安全区物理弹回与呼吸取景框",
    "icon": "📐",
    "seconds": 21,
    "fields": [
      {
        "key": "liveAt",
        "label": "进入安全区实演秒数",
        "kind": "number",
        "min": 4,
        "max": 14,
        "step": 0.1
      }
    ],
    "defaults": {
      "liveAt": 10.07
    }
  },
  {
    "type": "c-v7-pillar-three",
    "kind": "effect",
    "file": "v7-pillar-three.tsx",
    "label": "v7核心三·抢拍对比波形与激光脱敏录屏",
    "icon": "⚡",
    "seconds": 35.25,
    "fields": [
      {
        "key": "screenImg",
        "label": "本地操作实拍图",
        "kind": "image"
      },
      {
        "key": "recVid",
        "label": "同步录屏实拍视频",
        "kind": "image"
      },
      {
        "key": "demoVid",
        "label": "抢拍演示实拍视频",
        "kind": "image"
      }
    ],
    "defaults": {
      "screenImg": "",
      "recVid": "",
      "demoVid": ""
    }
  },
  {
    "type": "c-v7-pillar-two",
    "kind": "effect",
    "file": "v7-pillar-two.tsx",
    "label": "v7核心二·悬浮拼图四连实演与1.8s节奏审计",
    "icon": "🧩",
    "seconds": 34.2,
    "fields": [
      {
        "key": "img1",
        "label": "拼图实证图1",
        "kind": "image"
      },
      {
        "key": "img2",
        "label": "拼图实证图2",
        "kind": "image"
      },
      {
        "key": "vid1",
        "label": "60fps动效实拍视频1",
        "kind": "image"
      },
      {
        "key": "vid2",
        "label": "D1123动效实拍视频2",
        "kind": "image"
      }
    ],
    "defaults": {
      "img1": "",
      "img2": "",
      "vid1": "",
      "vid2": ""
    }
  },
  {
    "type": "c-v7-podium-finale",
    "kind": "effect",
    "file": "v7-podium-finale.tsx",
    "label": "v7实演·双柱领奖台对比(Claude×Neon)",
    "icon": "🏆",
    "seconds": 13.3,
    "fields": [
      {
        "key": "neonAt",
        "label": "点亮右侧Neon日更秒数",
        "kind": "number",
        "min": 1,
        "max": 12,
        "step": 0.1
      }
    ],
    "defaults": {
      "neonAt": 7.8
    }
  },
  {
    "type": "c-v7-privacy-recorder",
    "kind": "effect",
    "file": "v7-privacy-recorder.tsx",
    "label": "v7实演·后台同步录屏激光脱敏打码",
    "icon": "🔒",
    "seconds": 10.2,
    "fields": [
      {
        "key": "screenImg",
        "label": "实拍软件界面图",
        "kind": "image"
      },
      {
        "key": "scanAt",
        "label": "激光扫描脱敏秒数",
        "kind": "number",
        "min": 0.5,
        "max": 8,
        "step": 0.1
      }
    ],
    "defaults": {
      "screenImg": "",
      "scanAt": 3.2
    }
  },
  {
    "type": "c-v7-proof-showcase",
    "kind": "effect",
    "file": "v7-proof-showcase.tsx",
    "label": "v7第1幕尾·双实证浮框与零门槛模板",
    "icon": "🖼️",
    "seconds": 8.65,
    "fields": [
      {
        "key": "img1",
        "label": "实证图1",
        "kind": "image"
      },
      {
        "key": "img2",
        "label": "实证图2",
        "kind": "image"
      },
      {
        "key": "switchAt",
        "label": "切没Claude提问秒数",
        "kind": "number",
        "min": 1,
        "max": 7,
        "step": 0.1
      }
    ],
    "defaults": {
      "img1": "",
      "img2": "",
      "switchAt": 2.38
    }
  },
  {
    "type": "c-v7-safezone-live",
    "kind": "effect",
    "file": "v7-safezone-live.tsx",
    "label": "v7实演·安全区激光拦截与镜头呼吸",
    "icon": "📐",
    "seconds": 12,
    "fields": [
      {
        "key": "title",
        "label": "标题",
        "kind": "text"
      }
    ],
    "defaults": {
      "title": "核心 01 · 视觉设计系统 & 安全区红线实演"
    }
  },
  {
    "type": "c-v7-sky-bg",
    "kind": "effect",
    "file": "v7-sky-bg.tsx",
    "label": "v7·真实高清天空日落背景图",
    "icon": "🌅",
    "seconds": 60,
    "fields": [
      {
        "key": "image",
        "label": "天空背景图(sky-bg.jpg)",
        "kind": "image"
      }
    ],
    "defaults": {
      "image": ""
    }
  },
  {
    "type": "c-v7-template-handoff",
    "kind": "effect",
    "file": "v7-template-handoff.tsx",
    "label": "v7实演·Claude定规范移交Neon流光",
    "icon": "🔐",
    "seconds": 7.2,
    "fields": [
      {
        "key": "handoffAt",
        "label": "移交发射秒数",
        "kind": "number",
        "min": 1,
        "max": 12,
        "step": 0.1
      },
      {
        "key": "leftName",
        "label": "左侧制定者",
        "kind": "text"
      },
      {
        "key": "rightName",
        "label": "右侧执行者",
        "kind": "text"
      }
    ],
    "defaults": {
      "handoffAt": 3.4,
      "leftName": "Claude（审美标杆）",
      "rightName": "Gemini 4 Neon"
    }
  },
  {
    "type": "c-v7-timing-compare",
    "kind": "effect",
    "file": "v7-timing-compare.tsx",
    "label": "v7实演·迟钝反例对比-0.1s抢拍引擎",
    "icon": "⏱️",
    "seconds": 21,
    "fields": [
      {
        "key": "switchAt",
        "label": "切换-0.1s正例秒数",
        "kind": "number",
        "min": 1,
        "max": 18,
        "step": 0.1
      }
    ],
    "defaults": {
      "switchAt": 6
    }
  },
  {
    "type": "v-desk-cam",
    "kind": "clip",
    "file": "clips/desk-cam.tsx",
    "label": "桌面推镜",
    "icon": "🖥️",
    "seconds": 6,
    "fields": [
      {
        "key": "photo",
        "label": "桌面照片",
        "kind": "image"
      },
      {
        "key": "screen",
        "label": "屏幕内容（截图或录屏）",
        "kind": "image"
      },
      {
        "key": "isVideo",
        "label": "屏幕内容是录屏",
        "kind": "bool"
      },
      {
        "key": "vStart",
        "label": "录屏从第几秒开始",
        "kind": "number",
        "min": 0,
        "max": 3600
      },
      {
        "key": "vRate",
        "label": "录屏倍速",
        "kind": "number",
        "min": 0.25,
        "max": 16
      },
      {
        "key": "sx1",
        "label": "屏幕左(照片像素)",
        "kind": "number",
        "min": 0,
        "max": 4000
      },
      {
        "key": "sy1",
        "label": "屏幕上",
        "kind": "number",
        "min": 0,
        "max": 4000
      },
      {
        "key": "sx2",
        "label": "屏幕右",
        "kind": "number",
        "min": 0,
        "max": 4000
      },
      {
        "key": "sy2",
        "label": "屏幕下",
        "kind": "number",
        "min": 0,
        "max": 4000
      },
      {
        "key": "pw",
        "label": "照片宽",
        "kind": "number",
        "min": 100,
        "max": 8000
      },
      {
        "key": "ph",
        "label": "照片高",
        "kind": "number",
        "min": 100,
        "max": 8000
      },
      {
        "key": "keys",
        "label": "推进关键帧 JSON [{t,z}]（z: 0=全景 1=屏幕铺满）",
        "kind": "textarea"
      },
      {
        "key": "glow",
        "label": "屏幕亮度",
        "kind": "number",
        "min": 0,
        "max": 1.5
      },
      {
        "key": "title",
        "label": "画面文字",
        "kind": "text"
      },
      {
        "key": "titleAt",
        "label": "文字出现(秒)",
        "kind": "number",
        "min": 0,
        "max": 60
      },
      {
        "key": "sub",
        "label": "文字下方小字",
        "kind": "text"
      }
    ],
    "defaults": {
      "photo": "",
      "screen": "",
      "isVideo": false,
      "vStart": 0,
      "vRate": 1,
      "sx1": 628,
      "sy1": 214,
      "sx2": 1408,
      "sy2": 638,
      "pw": 2048,
      "ph": 1152,
      "keys": "[{\"t\":0,\"z\":0},{\"t\":3,\"z\":0.18},{\"t\":6,\"z\":1}]",
      "glow": 1,
      "title": "",
      "titleAt": 0,
      "sub": ""
    },
    "description": "桌面场景照片 + 屏幕里的真实界面，镜头推进到屏幕铺满（或反向拉远）"
  },
  {
    "type": "v-export-flow",
    "kind": "clip",
    "file": "clips/export-flow.tsx",
    "label": "导出到剪映动画",
    "icon": "📦",
    "seconds": 5.7,
    "fields": [
      {
        "key": "left",
        "label": "左边标题",
        "kind": "text"
      },
      {
        "key": "right",
        "label": "右边标题",
        "kind": "text"
      },
      {
        "key": "tracks",
        "label": "轨道（逗号分隔）",
        "kind": "text"
      },
      {
        "key": "result",
        "label": "结论（【】为重点）",
        "kind": "text"
      },
      {
        "key": "tFly",
        "label": "开始飞入(秒)",
        "kind": "number",
        "min": 0,
        "max": 20
      },
      {
        "key": "tResult",
        "label": "结论出现(秒)",
        "kind": "number",
        "min": 0,
        "max": 20
      },
      {
        "key": "accent",
        "label": "强调色",
        "kind": "color"
      }
    ],
    "defaults": {
      "left": "动效工作台",
      "right": "剪映草稿箱",
      "tracks": "字幕,动效 3,动效 2,动效 1,口播",
      "result": "每一层都能接着改 · 【省掉重复劳动】",
      "tFly": 0.6,
      "tResult": 4.1,
      "accent": "#ff7a45"
    },
    "description": "左边工作台时间轴，轨道一条条飞进右边剪映草稿（分层可改），最后出结论文字"
  },
  {
    "type": "v-frame-edit",
    "kind": "clip",
    "file": "clips/frame-edit.tsx",
    "label": "逐帧编辑演示",
    "icon": "🎞️",
    "seconds": 6,
    "fields": [
      {
        "key": "tag",
        "label": "顶部标签",
        "kind": "text"
      },
      {
        "key": "selected",
        "label": "选中的帧号",
        "kind": "number",
        "min": 1,
        "max": 16
      },
      {
        "key": "total",
        "label": "总帧数",
        "kind": "number",
        "min": 6,
        "max": 16
      },
      {
        "key": "pill",
        "label": "关键词",
        "kind": "text"
      },
      {
        "key": "frameLabel",
        "label": "预览卡标签",
        "kind": "text"
      },
      {
        "key": "accent",
        "label": "强调色",
        "kind": "color"
      },
      {
        "key": "ink",
        "label": "文字/线条色",
        "kind": "color"
      },
      {
        "key": "catColor",
        "label": "角色颜色",
        "kind": "color"
      },
      {
        "key": "circleColor",
        "label": "手绘圈颜色",
        "kind": "color"
      },
      {
        "key": "bg",
        "label": "背景色",
        "kind": "color"
      }
    ],
    "defaults": {
      "tag": "逐帧编辑",
      "selected": 12,
      "total": 16,
      "pill": "只改【这一帧】",
      "frameLabel": "第 12 帧",
      "accent": "#a78bfa",
      "ink": "#111214",
      "catColor": "#f0a35e",
      "circleColor": "#e8382f",
      "bg": "#ffffff"
    }
  },
  {
    "type": "v-jianying-swarm",
    "kind": "clip",
    "file": "clips/jianying-swarm.tsx",
    "label": "剪映多光标飞轨片头",
    "icon": "⚡",
    "seconds": 4.5,
    "fields": [
      {
        "key": "viewMode",
        "label": "镜头模式",
        "kind": "select",
        "options": [
          {
            "value": "实景照片贴屏",
            "label": "实景照片贴屏"
          },
          {
            "value": "3D斜拍视角",
            "label": "3D斜拍视角"
          },
          {
            "value": "正面全屏（绿幕贴屏用）",
            "label": "正面全屏（绿幕贴屏用）"
          }
        ]
      },
      {
        "key": "screenImg",
        "label": "真实剪映全屏截图（必填最真实）",
        "kind": "image"
      },
      {
        "key": "deskPhoto",
        "label": "实景桌面/显示器照片（实景模式用）",
        "kind": "image"
      },
      {
        "key": "screenCorners",
        "label": "显示器屏幕四角 % (左上;右上;右下;左下)",
        "kind": "text"
      },
      {
        "key": "calibrate",
        "label": "显示四角校准十字（调坐标时打开）",
        "kind": "bool"
      },
      {
        "key": "speed",
        "label": "飞入节奏倍速",
        "kind": "number",
        "min": 0.5,
        "max": 2.5,
        "step": 0.1
      },
      {
        "key": "cursorCount",
        "label": "协作光标数量",
        "kind": "number",
        "min": 4,
        "max": 18,
        "step": 1
      },
      {
        "key": "showLines",
        "label": "显示彩色牵引与对齐线",
        "kind": "bool"
      },
      {
        "key": "handheld",
        "label": "真实手持微晃与缓慢推镜",
        "kind": "bool"
      },
      {
        "key": "glare",
        "label": "真实屏幕微反光强度",
        "kind": "number",
        "min": 0,
        "max": 1,
        "step": 0.05
      },
      {
        "key": "trackBg",
        "label": "未落轨遮罩底色（对齐剪映轨道底色）",
        "kind": "color"
      },
      {
        "key": "previewImg",
        "label": "备用缩略图（仅未传剪映截图时生效）",
        "kind": "image"
      },
      {
        "key": "subtitle",
        "label": "备用字幕（仅未传剪映截图时生效）",
        "kind": "text"
      }
    ],
    "defaults": {
      "viewMode": "实景照片贴屏",
      "screenImg": "",
      "deskPhoto": "",
      "screenCorners": "26.15,12.75; 78.25,4.90; 76.75,77.15; 24.85,67.90",
      "calibrate": false,
      "speed": 1,
      "cursorCount": 14,
      "showLines": true,
      "handheld": true,
      "glare": 0.35,
      "trackBg": "#111216",
      "previewImg": "",
      "subtitle": "所有视频都可以用代码自动剪辑"
    },
    "description": "Vibe Motion 同款整屏片头：仿剪映多轨界面 + 多智能体彩色光标 + 牵引对齐线 + 素材飞入轨道（支持渲染为独立 MP4 片段）"
  },
  {
    "type": "v-starfield-a24-10s",
    "kind": "clip",
    "file": "clips/starfield-a24-10s.tsx",
    "label": "深空星野·A24深夜讲述10秒示例",
    "icon": "🌌",
    "seconds": 11.5,
    "fields": [
      {
        "key": "starBg",
        "label": "深空星野底图",
        "kind": "image"
      }
    ],
    "defaults": {
      "starBg": ""
    }
  },
  {
    "type": "v-starfield-template-5s",
    "kind": "clip",
    "file": "clips/starfield-template-5s.tsx",
    "label": "深空星野·5秒C13情绪留白镜示例",
    "icon": "✨",
    "seconds": 5.5,
    "fields": [
      {
        "key": "starBg",
        "label": "深空星野底图",
        "kind": "image"
      }
    ],
    "defaults": {
      "starBg": ""
    }
  },
  {
    "type": "v-title-intro",
    "kind": "clip",
    "file": "clips/title-intro.tsx",
    "label": "开场标题动画",
    "icon": "🎬",
    "seconds": 5,
    "fields": [
      {
        "key": "kicker",
        "label": "小标签",
        "kind": "text"
      },
      {
        "key": "title",
        "label": "大标题",
        "kind": "textarea"
      },
      {
        "key": "subtitle",
        "label": "副标题",
        "kind": "text"
      },
      {
        "key": "logo",
        "label": "Logo / 配图",
        "kind": "image"
      },
      {
        "key": "accent",
        "label": "强调色",
        "kind": "color"
      },
      {
        "key": "ink",
        "label": "文字颜色",
        "kind": "color"
      },
      {
        "key": "paper",
        "label": "背景色",
        "kind": "color"
      }
    ],
    "defaults": {
      "kicker": "AI 速报",
      "title": "ChatGPT Images 2.6",
      "subtitle": "一分钟看完这次更新",
      "logo": "",
      "accent": "#a78bfa",
      "ink": "#111214",
      "paper": "#ffffff"
    },
    "description": "整屏开场：色块扫入 + 大标题弹出 + 副标题 + 角标，可放 logo"
  },
  {
    "type": "v-ui-cam",
    "kind": "clip",
    "file": "clips/ui-cam.tsx",
    "label": "界面镜头",
    "icon": "🎥",
    "seconds": 4,
    "fields": [
      {
        "key": "src",
        "label": "截图或录屏",
        "kind": "image"
      },
      {
        "key": "isVideo",
        "label": "是录屏视频",
        "kind": "bool"
      },
      {
        "key": "vStart",
        "label": "录屏从第几秒开始",
        "kind": "number",
        "min": 0,
        "max": 3600
      },
      {
        "key": "vRate",
        "label": "录屏播放倍速",
        "kind": "number",
        "min": 0.25,
        "max": 16
      },
      {
        "key": "keys",
        "label": "镜头关键帧 JSON [{t,x,y,w}]（界面坐标，w=取景宽度）",
        "kind": "textarea"
      },
      {
        "key": "marks",
        "label": "高亮框 JSON [{t,d,x,y,w,h,label}]",
        "kind": "textarea"
      },
      {
        "key": "cursor",
        "label": "鼠标 JSON [{t,x,y,click}]",
        "kind": "textarea"
      },
      {
        "key": "pills",
        "label": "大字标签 JSON [{t,d,text,x,y}]（x/y 为画面百分比）",
        "kind": "textarea"
      },
      {
        "key": "over",
        "label": "贴图（另一张截图，同样坐标）",
        "kind": "image"
      },
      {
        "key": "overRect",
        "label": "贴图区域 x,y,w,h（界面坐标）",
        "kind": "text"
      },
      {
        "key": "tag",
        "label": "左上角标",
        "kind": "text"
      },
      {
        "key": "spot",
        "label": "高亮时压暗其余部分",
        "kind": "bool"
      },
      {
        "key": "accent",
        "label": "强调色",
        "kind": "color"
      },
      {
        "key": "bg",
        "label": "底色",
        "kind": "color"
      }
    ],
    "defaults": {
      "src": "",
      "isVideo": false,
      "vStart": 0,
      "vRate": 1,
      "keys": "[{\"t\":0,\"x\":0,\"y\":0,\"w\":1920}]",
      "marks": "[]",
      "cursor": "[]",
      "pills": "[]",
      "over": "",
      "overRect": "",
      "tag": "",
      "spot": true,
      "accent": "#ff7a45",
      "bg": "#0b0c10"
    },
    "description": "真实界面截图/录屏的推拉镜头，可加高亮框、鼠标点击、角标、大字标签"
  },
  {
    "type": "v-ui-macro",
    "kind": "clip",
    "file": "clips/ui-macro.tsx",
    "label": "界面微距",
    "icon": "🔬",
    "seconds": 1,
    "fields": [
      {
        "key": "src",
        "label": "截图或录屏",
        "kind": "image"
      },
      {
        "key": "isVideo",
        "label": "是录屏视频",
        "kind": "bool"
      },
      {
        "key": "vStart",
        "label": "录屏从第几秒开始",
        "kind": "number",
        "min": 0,
        "max": 3600
      },
      {
        "key": "vRate",
        "label": "录屏倍速",
        "kind": "number",
        "min": 0.25,
        "max": 40
      },
      {
        "key": "x1",
        "label": "起始取景中心 X（界面坐标 0~1920）",
        "kind": "number",
        "min": 0,
        "max": 1920
      },
      {
        "key": "y1",
        "label": "起始取景中心 Y（0~1080）",
        "kind": "number",
        "min": 0,
        "max": 1080
      },
      {
        "key": "w1",
        "label": "起始取景宽度",
        "kind": "number",
        "min": 200,
        "max": 1920
      },
      {
        "key": "x2",
        "label": "结束取景中心 X",
        "kind": "number",
        "min": 0,
        "max": 1920
      },
      {
        "key": "y2",
        "label": "结束取景中心 Y",
        "kind": "number",
        "min": 0,
        "max": 1080
      },
      {
        "key": "w2",
        "label": "结束取景宽度",
        "kind": "number",
        "min": 200,
        "max": 1920
      },
      {
        "key": "rx1",
        "label": "起始俯仰角",
        "kind": "number",
        "min": -60,
        "max": 60
      },
      {
        "key": "ry1",
        "label": "起始侧转角",
        "kind": "number",
        "min": -60,
        "max": 60
      },
      {
        "key": "rx2",
        "label": "结束俯仰角",
        "kind": "number",
        "min": -60,
        "max": 60
      },
      {
        "key": "ry2",
        "label": "结束侧转角",
        "kind": "number",
        "min": -60,
        "max": 60
      },
      {
        "key": "dof",
        "label": "景深虚化强度",
        "kind": "number",
        "min": 0,
        "max": 30
      },
      {
        "key": "sweep",
        "label": "扫光",
        "kind": "bool"
      },
      {
        "key": "flash",
        "label": "开头白闪（快切用）",
        "kind": "bool"
      }
    ],
    "defaults": {
      "src": "",
      "isVideo": true,
      "vStart": 0,
      "vRate": 1,
      "x1": 960,
      "y1": 540,
      "w1": 700,
      "x2": 1000,
      "y2": 540,
      "w2": 640,
      "rx1": 18,
      "ry1": -20,
      "rx2": 14,
      "ry2": -12,
      "dof": 10,
      "sweep": true,
      "flash": false
    },
    "description": "真实界面的超近景镜头：3D 倾斜、缓慢漂移、景深虚化、扫光"
  }
];

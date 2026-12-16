/**
 * THUInfo 主题 —— OneTHU 主题插件（单插件 · 自动明暗）
 *
 * 配色逐项取自清华信息助手 THUInfo（https://github.com/thu-info-community/thu-info-app）：
 *   apps/thu-info-app/src/assets/colors/light.ts（亮色）与 dark.ts（暗色）。
 *
 * 单插件双配色说明：
 *   OneTHU 当前插件加载器一个插件只稳定保留一个主题 id，所以这里用同一个主题
 *   id（onethu.theme.thuinfo）+ 主题 CSS 里的 @media (prefers-color-scheme: dark)
 *   在系统深色时覆盖为 THUInfo 暗色调色板：无需安装两个插件，系统亮/暗切换自动跟随。
 *   亮色令牌直接写在 theme.vars 里；暗色覆盖在 css 末尾的 prefers-color-scheme 块里。
 *
 * 能力：零权限（permissions: []）。附加 activate 只做轻量体验补丁，不改宿主代码：
 *   1) 首页顶部显示 OneTHU 自有品牌字标（(One / THU)，沿用宿主 .brand-logo 样式，不使用 info 图标）；
 *   2) 移动端日程页上下滑不翻周，左右滑翻周（横向滚轮 / 鼠标横向拖动合成宿主横滑动画）；
 *   3) 移动端日程页把整段没课时间压缩成一条浅横线（--thuinfo-top / --thuinfo-h）；
 *   4) 底栏选中态：按当前可见面板的 data-tab-page 高亮入口（图标填充主题紫）。
 */


/** 与 React Native 在 iOS / Android 上的默认系统字体对齐（info APP 未内嵌自定义字体）。 */
const FONTS = {
  ui: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
};

const SCOPE = ':root[data-theme="onethu.theme.thuinfo"]';
const HOME_SCOPE = SCOPE + "[data-og-scheme]";

/* 移动端底栏中间三项的可选入口（来自宿主 OneShot 快捷栏的常用项） */
const BOTTOM_MID_OPTIONS = [
  { value: "page:learn-assignments", label: "全部作业" },
  { value: "page:plugin:onethu.class-affairs:main", label: "班级" },
  { value: "page:schedule", label: "课表" },
  { value: "page:learn", label: "学习" },
  { value: "page:trace", label: "寻迹" },
];

export const manifest = {
  id: "onethu.theme.thuinfo",
  name: "THUInfo 主题",
  version: "2.4.0",
  author: "HXH266",
  category: "theme",
  description: "对齐清华信息助手 THUInfo（thu-info-app）的自动明暗主题：THUInfo 紫、灰底白卡、首页日程概览 + 倒计时提醒、极简网格线日程页、移动端底栏与横向滑周手势；同一主题按系统明暗自动切换亮 / 暗配色。",
  // 移动端底栏中间三项可在插件设置里选择（复用宿主 OneShot 快捷入口，不改宿主配置）
  settings: [
    { key: "bottomMid1", label: "底栏中间第 1 项", type: "select", default: "page:learn-assignments", options: BOTTOM_MID_OPTIONS },
    { key: "bottomMid2", label: "底栏中间第 2 项", type: "select", default: "page:plugin:onethu.class-affairs:main", options: BOTTOM_MID_OPTIONS },
    { key: "bottomMid3", label: "底栏中间第 3 项", type: "select", default: "page:schedule", options: BOTTOM_MID_OPTIONS },
  ],
  // 主题插件不需要任何能力：没有 ctx、没有命令、没有网络与存储访问
  permissions: [],
};

export const theme = {
  id: "onethu.theme.thuinfo",
  name: "THUInfo 主题",
  version: "2.4.0",
  author: "HXH266",
  description: "对齐清华信息助手 THUInfo（thu-info-app）的自动明暗主题：THUInfo 紫、灰底白卡、首页日程概览 + 倒计时提醒、极简网格线日程页、移动端底栏与横向滑周手势；同一主题按系统明暗自动切换亮 / 暗配色。",

  vars: {
      /* 面：页面底 = themeBackground #F6F6F6；卡片 = contentBackground #FFFFFF —— 与 info 的
         灰底白卡层次一致；次级面复用 themeBackground / themeLightGrey。 */
      "--bg": "#F6F6F6",
      "--bg-soft": "#F6F6F6",
      "--surface": "#FFFFFF",
      "--surface-2": "#F6F6F6",
      "--surface-3": "#E9E9E9",
      "--skeleton": "#E9E9E9",
      "--skeleton-shine": "rgba(255, 255, 255, 0.72)",
  
      /* 线：inputBorder #CCCCCC / themeDarkGrey #B5B5B5 直接取自 info 调色板 */
      "--border": "#CCCCCC",
      "--border-soft": "rgba(0, 0, 0, 0.06)",
      "--border-strong": "#B5B5B5",
  
      /* 字：text/fontB0 → fontB1 → fontB2 → fontB3 四级原文照搬 */
      "--text-1": "#000000",
      "--text-2": "#333333",
      "--text-3": "#666666",
      "--text-dim": "#999999",
  
      /* 品牌与强调：primary #671E7F（悬停 primaryDark #380052），强调色取 themePurple #8B55E4 */
      "--primary": "#671E7F",
      "--primary-hover": "#380052",
      "--on-primary": "#FFFFFF",
      "--accent": "#8B55E4",
      "--accent-soft": "#F1EBFC",
      "--accent-border": "#DCCCF7",
  
      /* 功能色：statusError #DF1515、themeGreen #34C759；软底为对应色 8% / 12% 混白 */
      "--red": "#DF1515",
      "--red-soft": "#FCECEC",
      "--green": "#34C759",
      "--green-soft": "#E7F8EB",
  
      /* 交互态：紫色系状态层与焦点环（由 primary / accent 派生） */
      "--hover": "rgba(103, 30, 127, 0.06)",
      "--active": "rgba(103, 30, 127, 0.11)",
      "--ring": "0 0 0 3px rgba(139, 85, 228, 0.28)",
  
      /* 阴影：中性低对比投影，贴近 info 卡片的轻量浮起 */
      "--shadow-1": "0 1px 2px rgba(0, 0, 0, 0.06)",
      "--shadow-2": "0 2px 8px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.04)",
      "--shadow-3": "0 0 1px rgba(0, 0, 0, 0.16), 0 12px 32px rgba(0, 0, 0, 0.10)",
  
      /* 圆角：info 按钮 8px、卡片 12px（RoundedView.borderRadius = 12） */
      "--r-sm": "8px",
      "--r-md": "12px",
      "--r-lg": "12px",
    },

  fonts: FONTS,

  /* 附加 CSS：全部以主题 id 限定作用域；末尾 @media (prefers-color-scheme: dark) 为自动暗色覆盖。 */
  css: `
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-wrap {
  width: 100%;
  max-width: 980px;
  margin: 0 auto;
  min-height: 0;
  padding: 8px 0 104px;
}
/* 首页顶部：OneTHU 自有品牌字标（(One / THU)）——沿用宿主 .brand-logo 排版，染主题紫 */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .thuinfo-home-head {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 64px;
  margin-bottom: 16px;
  padding: 16px 20px 16px 22px;
  border-radius: 20px;
  background:
    radial-gradient(120% 140% at 100% 0%, rgba(139, 85, 228, 0.16) 0%, rgba(139, 85, 228, 0) 58%),
    linear-gradient(135deg, var(--surface) 0%, color-mix(in srgb, var(--accent) 7%, var(--surface)) 100%);
  border: 1px solid color-mix(in srgb, var(--accent) 16%, transparent);
  overflow: hidden;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .thuinfo-home-head::after {
  content: "";
  position: absolute;
  right: -34px;
  top: -54px;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  border: 18px solid color-mix(in srgb, var(--accent) 12%, transparent);
  pointer-events: none;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .thuinfo-home-head .brand-logo {
  position: relative;
  z-index: 1;
  font-size: 30px;
  line-height: 1;
  color: var(--accent) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .thuinfo-home-meta {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  min-width: 0;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .thuinfo-home-eyebrow {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.24em;
  color: var(--accent);
  opacity: 0.85;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .thuinfo-home-tagline {
  flex: none;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: 0.08em;
  color: var(--text-1);
  white-space: nowrap;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .thuinfo-home-tagline::after {
  content: "";
  display: block;
  width: 28px;
  height: 2px;
  margin-top: 7px;
  margin-left: auto;
  border-radius: 1px;
  background: linear-gradient(90deg, rgba(139, 85, 228, 0), var(--accent));
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .home-free .thuinfo-home-head {
  min-height: 0;
  margin-bottom: 14px;
  padding: 14px 16px 14px 18px;
  border-radius: 18px;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .home-free .thuinfo-home-head .brand-logo {
  font-size: 24px;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .home-free .thuinfo-home-eyebrow {
  font-size: 9px;
  letter-spacing: 0.2em;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .home-free .thuinfo-home-tagline {
  font-size: 15px;
  letter-spacing: 0.06em;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard {
  position: static !important;
  inset: auto !important;
  width: auto !important;
  min-width: 0 !important;
  min-height: 0 !important;
  height: auto !important;
  margin-bottom: 0 !important;
  background-image: none !important;
  overflow: visible !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world {
  position: static !important;
  display: grid !important;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 0;
  width: auto !important;
  height: auto !important;
  transform: none !important;
  will-change: auto;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item {
  position: static !important;
  inset: auto !important;
  left: auto !important;
  top: auto !important;
  width: auto !important;
  height: auto !important;
  min-width: 0;
  display: flex !important;
  order: 20;
  grid-column: 1 / -1;
  margin-bottom: 16px;
  opacity: 1 !important;
  transform: none !important;
  z-index: auto !important;
  user-select: auto;
  touch-action: auto;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item:not(.is-note) {
  background: var(--surface) !important;
  border: 1px solid transparent !important;
  border-radius: 20px !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  overflow: hidden;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item.is-note {
  border-radius: 16px !important;
  box-shadow: var(--shadow-1) !important;
  overflow: hidden;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item[data-widget="text"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item[data-widget="clock"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item[data-widget="date"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item[data-widget="weather"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item[data-widget="today-overview"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item[data-widget="agenda"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item[data-widget="next-class"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item[data-widget="resv"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item[data-widget="for-you"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item[data-widget="news"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item[data-widget="balance-strip"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .freeboard-world > .free-item[data-widget="cardEntry"] {
  display: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item:has(.wg-card-empty) { display: none !important; }

:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="services"] { grid-column: 1 / -1; order: 1; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] { grid-column: 1 / -1; order: 2; min-height: 0 !important; max-height: none !important; margin-bottom: 0 !important; border-radius: 20px 20px 0 0 !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] { grid-column: 1 / -1; order: 3; min-height: 0 !important; max-height: none !important; border-radius: 0 0 20px 20px !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="notices"] { grid-column: 1 / -1; order: 4; max-height: 320px; }

:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item > :first-child { padding: 16px 20px !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item .wg-card { background: transparent !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item .wg-card .og-surface.og-card {
  background: transparent !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  padding: 0 !important;
  overflow: visible !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item > .wg-card > .workbench-widget-title { display: none !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] > .wg-card::before,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] > .wg-card::before,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="notices"] > .wg-card::before {
  display: block;
  font-size: 15px;
  font-weight: 700;
  color: var(--accent);
  margin-bottom: 8px;
  flex: 0 0 auto;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] > .wg-card::before { content: "日程概览"; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] > .wg-card::before { content: "倒计时提醒"; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="notices"] > .wg-card::before { content: "通知公告"; color: var(--text-1); }

/* ── 日程概览：复刻 THUInfo HomeScheduleSection（4px 彩条 + 课名 / 地点 + 右侧等宽时间） ── */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .og-card { display: flex; flex-direction: column; gap: 0; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .row {
  display: grid !important;
  grid-template-columns: 4px minmax(0, 1fr) auto;
  grid-template-areas: "bar main time";
  column-gap: 12px;
  align-items: center;
  padding: 9px 0 !important;
  border: 0 !important;
  border-top: 1px solid color-mix(in srgb, var(--text-1) 10%, transparent) !important;
  border-radius: 0 !important;
  background: transparent !important;
  animation: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .row:first-child { border-top: 0 !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .tl-bar {
  grid-area: bar;
  width: 4px !important;
  height: 100% !important;
  min-height: 42px;
  align-self: stretch;
  border-radius: 4px !important;
  background: #00a6f2 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .row:nth-child(2) .tl-bar { background: #3cb3c8 !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .row:nth-child(3) .tl-bar { background: #fc6b50 !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .row:nth-child(4) .tl-bar { background: #f067bb !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .row:nth-child(5) .tl-bar { background: #ef5b75 !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .row:nth-child(6) .tl-bar { background: #7d7aea !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .row:nth-child(7) .tl-bar { background: #bf73e5 !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .row:nth-child(8) .tl-bar { background: #ff9900 !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .tl-main { grid-area: main; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .tl-title { font-size: 16px !important; font-weight: 700 !important; color: var(--text-1) !important; line-height: 1.35 !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .tl-sub { font-size: 13px !important; font-weight: 700 !important; color: var(--text-2) !important; line-height: 1.35 !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .tl-time { grid-area: time; align-self: start; font-family: var(--font-mono) !important; font-size: 13px !important; font-weight: 600 !important; color: var(--text-1) !important; padding-top: 2px; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="classes"] .row-caret { display: none !important; }

/* ── 倒计时提醒：复刻 THUInfo 倒计时行（彩条 + 作业名 / 课程 + 右侧等宽日期） ── */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .homework-carousel-widget { display: flex !important; flex-direction: column !important; height: auto !important; min-height: 0 !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-carousel-row { flex: none !important; display: flex !important; flex-direction: column !important; padding: 0 !important; margin: 0 !important; min-height: 0 !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-dots { display: none !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-carousel {
  position: static !important;
  display: flex !important;
  flex-direction: column !important;
  height: auto !important;
  min-height: 0 !important;
  width: auto !important;
  overflow: visible !important;
  gap: 0 !important;
  -webkit-mask-image: none !important;
  mask-image: none !important;
  touch-action: auto !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card {
  position: relative !important;
  left: auto !important;
  top: auto !important;
  display: grid !important;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-areas: "title ddl" "course ddl";
  column-gap: 14px;
  row-gap: 2px;
  align-items: center;
  width: auto !important;
  height: auto !important;
  min-height: 0 !important;
  margin: 0 !important;
  padding: 9px 0 9px 16px !important;
  transform: none !important;
  opacity: 1 !important;
  z-index: auto !important;
  background: transparent !important;
  border: 0 !important;
  border-top: 1px solid color-mix(in srgb, var(--text-1) 10%, transparent) !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  overflow: visible !important;
  animation: none !important;
  transition: none !important;
  will-change: auto !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card:first-child { border-top: 0 !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card::before {
  content: "";
  position: absolute;
  left: 0;
  top: 9px;
  bottom: 9px;
  width: 4px;
  border-radius: 4px;
  background: #f067bb;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card:nth-child(2)::before { background: #00a6f2; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card:nth-child(3)::before { background: #ff9900; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card:nth-child(4)::before { background: #7d7aea; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card-head { display: contents !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card-actions { display: none !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card-course {
  grid-area: course;
  min-width: 0;
  font-size: 13px !important;
  font-weight: 700 !important;
  color: var(--text-2) !important;
  line-height: 1.35 !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card-title {
  grid-area: title;
  margin: 0 !important;
  font-size: 16px !important;
  font-weight: 700 !important;
  color: var(--text-1) !important;
  line-height: 1.35 !important;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card-foot { display: contents !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card-tags { display: none !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card-ddl {
  grid-area: ddl;
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-end !important;
  gap: 2px !important;
  color: var(--text-2) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card-ddl-big {
  font-family: var(--font-mono) !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  line-height: 1.35 !important;
  color: var(--text-1) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card-ddl-sub {
  font-family: var(--font-mono) !important;
  font-size: 12px !important;
  font-weight: 400 !important;
  opacity: 1 !important;
  color: var(--text-2) !important;
  line-height: 1.35 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card-ddl.task-ddl-red,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card-ddl.task-ddl-amber,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card-ddl.task-ddl-blue,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .hw-card-ddl.task-ddl-gray { color: var(--text-2) !important; }

/* ── 通知公告：info 公告列表风格（日期 + 标题 / 说明） ── */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="notices"] .notice-density .og-card { display: flex; flex-direction: column; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="notices"] .row {
  display: grid !important;
  grid-template-columns: auto minmax(0, 1fr) auto;
  grid-template-areas: "time main caret";
  column-gap: 14px;
  align-items: center;
  padding: 9px 0 !important;
  border: 0 !important;
  border-top: 1px solid color-mix(in srgb, var(--text-1) 10%, transparent) !important;
  border-radius: 0 !important;
  background: transparent !important;
  animation: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="notices"] .row:first-child { border-top: 0 !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="notices"] .tl-bar { display: none !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="notices"] .tl-time { grid-area: time; font-family: var(--font-mono) !important; font-size: 12px !important; color: var(--text-3) !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="notices"] .tl-main { grid-area: main; min-width: 0; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="notices"] .tl-title { font-size: 14px !important; font-weight: 700 !important; color: var(--text-1) !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="notices"] .tl-sub { font-size: 12px !important; color: var(--text-2) !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="notices"] .row-caret { grid-area: caret; color: var(--text-3); }

/* ── 常用功能（一级功能区）：info 五列宫格风格 ── */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="services"] .home-services-widget {
  display: grid !important;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 6px 12px;
  height: auto !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="services"] .workbench-section-label {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-1);
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="services"] .hs-dock-row {
  grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
  grid-column: 1 / -1 !important;
  grid-row: 2 !important;
  gap: 4px 8px !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="services"] .home-services-widget > .hs-dock-actions {
  grid-column: 2 !important;
  grid-row: 1 !important;
  justify-self: end !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="services"] .hs-dock-sphere {
  min-height: 78px !important;
  padding: 10px 4px !important;
  border-radius: 14px !important;
  background: transparent !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="services"] .hs-dock-sphere .sphere-ball { color: var(--accent) !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="services"] .hs-dock-sphere .sphere-name {
  font-size: 13px !important;
  font-weight: 500;
  color: var(--text-1) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="services"] .hs-dock-sphere:hover { background: var(--accent-soft) !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="services"] .hs-dock-actions .og-chip {
  color: var(--text-3) !important;
  font-size: 12px;
  background: transparent !important;
  border-color: transparent !important;
}

/* ── 首页外围清理 ── */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-handle,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-toolbar { display: none !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme]:has(.home-tab.home-free) .hard-refresh-fab { display: none !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme]:has(.home-tab.home-free) .board-viewport-tools { display: none !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme]:has(.home-tab.home-free) .vault-floating-anchor { display: none !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme]:has(.home-tab.home-free) .onego-bookmarks:has(.onego-bookmark-empty) { display: none !important; }

:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .ex-bbar { border-bottom: 1px solid var(--border-soft); }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] #ex-bbar-onego-btn {
  background: var(--surface) !important;
  color: var(--text-1) !important;
  border: 1px solid var(--border-soft) !important;
  border-radius: 10px !important;
  box-shadow: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] #ex-bbar-onego-btn svg { color: var(--accent) !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] #ex-bbar-onego-btn:hover { background: var(--accent-soft) !important; }

:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .oneshot-button {
  height: 44px !important;
  min-height: 44px !important;
  background: var(--surface) !important;
  color: var(--text-1) !important;
  border: 1px solid var(--border-soft) !important;
  box-shadow: var(--shadow-2) !important;
  font-weight: 600 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .oneshot-button .og-btn-icon { color: var(--accent) !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .oneshot-button:hover:not(:disabled) {
  background: var(--accent-soft) !important;
  color: var(--text-1) !important;
  translate: 0 0 !important;
}

:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .home-free .free-item[data-widget="homework"] .homework-carousel-widget > .og-btn {
  align-self: flex-end;
  height: auto !important;
  min-height: 0 !important;
  margin-top: 6px !important;
  padding: 0 !important;
  color: var(--accent) !important;
  font-size: 12.5px !important;
  font-weight: 600;
}

/* ── 移动端：底部五个快捷入口改为贴底标签栏；去掉「标签页」概念（PC 不变） ── */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot.is-schedule {
  position: fixed !important;
  left: 0 !important;
  right: 0 !important;
  top: auto !important;
  bottom: 0 !important;
  transform: none !important;
  width: 100% !important;
  max-width: none !important;
  height: calc(58px + var(--og-safe-bottom, 0px)) !important;
  margin: 0 !important;
  padding: 0 2px var(--og-safe-bottom, 0px) !important;
  display: grid !important;
  grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
  gap: 0 !important;
  background: var(--surface) !important;
  border-top: 1px solid color-mix(in srgb, var(--text-1) 10%, transparent) !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  z-index: 90 !important;
  pointer-events: auto !important;
  transition: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot.is-schedule {
  display: block !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot.is-schedule .oneshot-slots-wrap {
  display: block !important;
  grid-template-rows: none !important;
  height: 100% !important;
  padding: 0 !important;
  opacity: 1 !important;
  pointer-events: auto !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot.is-schedule .oneshot-slots {
  display: grid !important;
  grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
  gap: 0 !important;
  width: 100% !important;
  height: 100% !important;
  padding: 0 2px !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot.is-schedule .oneshot-schedule-drag {
  display: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot .oneshot-button {
  height: 100% !important;
  min-height: 0 !important;
  margin: 0 !important;
  padding: 4px 2px !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  color: var(--text-1) !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 4px !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  line-height: 1.1 !important;
  translate: 0 0 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot .oneshot-button::before {
  display: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot .oneshot-button .og-btn-icon {
  width: 22px !important;
  height: 22px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  color: var(--text-2) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot .oneshot-button .og-btn-icon svg {
  width: 22px !important;
  height: 22px !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot .oneshot-button .og-btn-label {
  font-size: 11px !important;
  font-weight: 500 !important;
  color: var(--text-2) !important;
  overflow: visible !important;
  text-overflow: clip !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot .oneshot-button:active {
  background: var(--accent-soft) !important;
}

/* 移动端：底部第二行只保留 OH 搜索胶囊（去掉「标签页」与 OneGO! 按钮） */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .ex-bbar {
  position: fixed !important;
  left: 0 !important;
  right: 0 !important;
  bottom: calc(58px + var(--og-safe-bottom, 0px)) !important;
  height: 48px !important;
  padding: 4px 12px !important;
  display: flex !important;
  align-items: center !important;
  gap: 0 !important;
  background: var(--bg) !important;
  border: 0 !important;
  box-shadow: none !important;
  z-index: 89 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .ex-bbar #ex-bbar-tabs-btn,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .ex-bbar #ex-bbar-onego-btn {
  display: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .ex-bbar .ex-bbar-center {
  display: flex !important;
  flex: 1 1 auto !important;
  width: 100% !important;
  max-width: none !important;
  padding: 0 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .ex-bbar .ohx-capsule {
  width: 100% !important;
  max-width: none !important;
  height: 40px !important;
  margin: 0 !important;
  padding-inline: 14px !important;
  background: var(--surface) !important;
  border: 1px solid color-mix(in srgb, var(--text-1) 10%, transparent) !important;
  border-radius: 999px !important;
  box-shadow: none !important;
  justify-content: flex-start !important;
  color: var(--text-2) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-content {
  padding-bottom: calc(122px + var(--og-safe-bottom, 0px)) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-content.is-home-canvas {
  padding-bottom: calc(122px + var(--og-safe-bottom, 0px)) !important;
}

:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .ex-bbar .ohx-capsule:not(.is-open):not(.is-hold) .ohx-mark-wrap {
  position: static !important;
  margin: 0 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .ex-bbar .ohx-capsule:not(.is-open):not(.is-hold) .ohx-capsule-ph {
  flex: 0 1 auto !important;
  margin: 0 0 0 2px !important;
  text-align: left !important;
  min-width: 0 !important;
}

/* ── 日程页（课表）：THUInfo 风格 —— 去掉竖线 / 今日列底色 / 半小时线，只留整点横线 ── */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-stage,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-timeline,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-week {
  background: var(--bg) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-day-head {
  background: var(--surface) !important;
  border-bottom: 1px solid var(--border) !important;
  padding-block: 10px 8px !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-day-cell {
  border-left: 0 !important;
  color: var(--text-2) !important;
  font-size: 12px !important;
  font-weight: 500 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-day-cell small {
  color: var(--text-2) !important;
  font-size: 10px !important;
  font-weight: 400 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-day-cell small {
  display: flex !important;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-day-cell small::before {
  content: "";
  width: 18px;
  height: 2px;
  border-radius: 1px;
  background: transparent;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-day-cell.is-today {
  color: var(--text-2) !important;
  font-weight: 500 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-day-cell.is-today small {
  color: var(--text-2) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-day-cell.is-today small::before {
  background: var(--accent);
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-col {
  border-left: 0 !important;
  background: transparent !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-col.is-today {
  background: transparent !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-grid-line {
  display: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-grid-line.is-hour {
  display: block !important;
  border-top: 1px solid var(--border) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-now {
  display: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-gutter-label {
  color: var(--text-2) !important;
  font-size: 11px !important;
  font-weight: 500 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-block {
  background: var(--og-c-schedule-block, var(--accent)) !important;
  color: #FFFFFF !important;
  border-radius: 4px !important;
  padding: 4px !important;
  box-shadow: none !important;
  transition: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-block:hover {
  transform: none !important;
  box-shadow: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-block.is-compact {
  padding: 1px 4px !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-block.is-done {
  background: color-mix(in srgb, var(--og-c-schedule-block, var(--accent)) 55%, var(--surface)) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-block-title {
  color: #FFFFFF !important;
  font-size: 13px !important;
  font-weight: 700 !important;
  line-height: 1.35 !important;
  -webkit-line-clamp: 4 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-block-sub {
  color: #FFFFFF !important;
  display: block !important;
  font-size: 9px !important;
  line-height: 1.25 !important;
  margin-top: 2px !important;
  opacity: 0.95;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-block-sub + .schedule-block-sub {
  display: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-block-sub .og-text,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-block-sub span {
  color: #FFFFFF !important;
  font-size: 9px !important;
  line-height: 1.25 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-block-sub,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-block-sub .og-text,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-block-sub span {
  font-size: 8px !important;
  line-height: 1.2 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .schedule-dock .og-btn {
  background: var(--surface) !important;
  color: var(--accent) !important;
  border: 1px solid var(--border) !important;
  box-shadow: none !important;
}

/* ── 移动端日程页：像 THUInfo 一样上下滚动看全天（不再把 17 小时压进一屏导致截断） ── */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-timeline {
  --thuinfo-sched-base: 1440px;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-y: contain;
  touch-action: pan-y pinch-zoom !important;
  scrollbar-width: none;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-timeline::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-week {
  flex: none !important;
  height: auto !important;
  width: 100% !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-body {
  flex: none !important;
  height: var(--thuinfo-sched-h, var(--thuinfo-sched-base, 1440px)) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-day-head {
  position: sticky !important;
  top: 0 !important;
  z-index: 20 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-block-title {
  -webkit-line-clamp: 6 !important;
}

/* ── 移动端底栏重排：最左「首页」、最右「设置」，中间只保留原有 5 个快捷入口的中间 3 个 ── */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar {
  height: 0 !important;
  min-height: 0 !important;
  padding: 0 !important;
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  overflow: visible !important;
  pointer-events: none !important;
  z-index: 96 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar > .ex-tb-home-mark,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar > button:not(.ex-tb-home-mark) {
  position: fixed !important;
  top: auto !important;
  bottom: 0 !important;
  width: 20vw !important;
  max-width: none !important;
  min-width: 0 !important;
  height: calc(58px + var(--og-safe-bottom, 0px)) !important;
  margin: 0 !important;
  padding: 4px 2px var(--og-safe-bottom, 0px) !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 4px !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  color: var(--text-2) !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  line-height: 1.1 !important;
  pointer-events: auto !important;
  z-index: 96 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar > .ex-tb-home-mark {
  left: 0 !important;
  right: auto !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar > button:not(.ex-tb-home-mark) {
  left: auto !important;
  right: 0 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar > .ex-tb-home-mark::after {
  content: "首页";
  font-size: 11px;
  font-weight: 500;
  line-height: 1.1;
  color: var(--text-2);
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar > button:not(.ex-tb-home-mark)::before {
  content: "设置";
  display: block;
  order: 1;
  position: static !important;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.1;
  color: var(--text-2);
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar > .ex-tb-home-mark svg,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar > button:not(.ex-tb-home-mark) svg {
  width: 22px !important;
  height: 22px !important;
  color: var(--text-2) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar > button:not(.ex-tb-home-mark) .og-btn-icon {
  width: 22px !important;
  height: 22px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  color: var(--text-2) !important;
}
/* 顶部既已移到底栏，内容区不再为顶栏留空（保留系统安全区） */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-content {
  padding-top: calc(var(--og-safe-top, 0px) + 10px) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-content.is-home-canvas {
  padding-top: calc(var(--og-safe-top, 0px) + 10px) !important;
}
/* OneShot 只保留中间 3 个（由插件 JS 按插件设置写入 data-thuinfo-slot；无设置时默认取第 2/3/4 项） */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot > .oneshot-button[data-thuinfo-slot="off"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot-slots > .oneshot-button[data-thuinfo-slot="off"] {
  display: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot > .oneshot-button[data-thuinfo-slot="1"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot-slots > .oneshot-button[data-thuinfo-slot="1"] {
  display: flex !important;
  grid-column: 2 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot > .oneshot-button[data-thuinfo-slot="2"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot-slots > .oneshot-button[data-thuinfo-slot="2"] {
  display: flex !important;
  grid-column: 3 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot > .oneshot-button[data-thuinfo-slot="3"],
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot-slots > .oneshot-button[data-thuinfo-slot="3"] {
  display: flex !important;
  grid-column: 4 !important;
}
/* 兜底：JS 尚未同步属性时仍按宿主 OneShot 第 2/3/4 项显示 */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot > .oneshot-button:not([data-thuinfo-slot]):nth-child(1),
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot > .oneshot-button:not([data-thuinfo-slot]):nth-child(5),
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot-slots > .oneshot-button:not([data-thuinfo-slot]):nth-child(1),
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot-slots > .oneshot-button:not([data-thuinfo-slot]):nth-child(5) {
  display: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot > .oneshot-button:not([data-thuinfo-slot]):nth-child(2),
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot-slots > .oneshot-button:not([data-thuinfo-slot]):nth-child(2) {
  grid-column: 2 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot > .oneshot-button:not([data-thuinfo-slot]):nth-child(3),
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot-slots > .oneshot-button:not([data-thuinfo-slot]):nth-child(3) {
  grid-column: 3 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot > .oneshot-button:not([data-thuinfo-slot]):nth-child(4),
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot-slots > .oneshot-button:not([data-thuinfo-slot]):nth-child(4) {
  grid-column: 4 !important;
}

/* ── 移动端底栏：选中态（首页 / 中间三项 / 设置）—— info 式：未选中灰、选中主题紫加粗 ── */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot .oneshot-button.thuinfo-tab-active .og-btn-icon,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar > .ex-tb-home-mark.thuinfo-tab-active,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone:has(.settings-panel) .explorer-shell:not(.is-simple) > .explorer-topbar > button:not(.ex-tb-home-mark),
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone:has(.settings-panel) .explorer-shell:not(.is-simple) > .explorer-topbar > button:not(.ex-tb-home-mark) .og-btn-icon {
  color: var(--text-1) !important;
}
/* info 式选中态：图标内部填充主题紫（描边保持深色），文案变紫加粗 */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot .oneshot-button.thuinfo-tab-active .og-btn-icon svg,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot .oneshot-button.thuinfo-tab-active .og-btn-icon svg *,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar > .ex-tb-home-mark.thuinfo-tab-active svg,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar > .ex-tb-home-mark.thuinfo-tab-active svg *,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone:has(.settings-panel) .explorer-shell:not(.is-simple) > .explorer-topbar > button:not(.ex-tb-home-mark) svg,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone:has(.settings-panel) .explorer-shell:not(.is-simple) > .explorer-topbar > button:not(.ex-tb-home-mark) svg * {
  fill: var(--accent) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) .oneshot .oneshot-button.thuinfo-tab-active .og-btn-label,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .explorer-shell:not(.is-simple) > .explorer-topbar > .ex-tb-home-mark.thuinfo-tab-active::after,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone:has(.settings-panel) .explorer-shell:not(.is-simple) > .explorer-topbar > button:not(.ex-tb-home-mark)::before {
  color: var(--accent) !important;
  font-weight: 700 !important;
}

/* ── 移动端日程页：没课的时间段压缩成一条浅横线（由插件 JS 写入 --thuinfo-top / --thuinfo-h） ── */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-timeline.thuinfo-sched-collapsed .schedule-block {
  top: var(--thuinfo-top) !important;
  height: var(--thuinfo-h) !important;
  max-height: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-timeline.thuinfo-sched-collapsed .schedule-grid-line.is-hour,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-timeline.thuinfo-sched-collapsed .schedule-grid-line.thuinfo-gap-line {
  top: var(--thuinfo-top) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-timeline.thuinfo-sched-collapsed .schedule-grid-line.thuinfo-gap-line {
  display: block !important;
  border-top: 1px solid var(--border) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-timeline.thuinfo-sched-collapsed .schedule-grid-line.thuinfo-line-off {
  display: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-timeline.thuinfo-sched-collapsed .schedule-gutter-label {
  top: var(--thuinfo-top) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-timeline.thuinfo-sched-collapsed .schedule-gutter-label.thuinfo-line-off {
  display: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .schedule-timeline .thuinfo-gap-rule {
  position: absolute;
  left: 0;
  right: 0;
  top: var(--thuinfo-top, 0px);
  border-top: 1px solid var(--border);
  pointer-events: none;
  z-index: 0;
}

/* ── 移动端分段导航条（全部作业 / 课程详情筛选栏等）：不换行、横向滑动、选中态实心主题紫 ── */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .og-tabs.og-tabs--segmented {
  flex-wrap: nowrap !important;
  overflow-x: auto !important;
  overflow-y: hidden !important;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  background: var(--surface-3) !important;
  border-radius: 10px !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .og-tabs.og-tabs--segmented::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .og-tabs.og-tabs--segmented > .og-tab {
  flex: 0 0 auto !important;
  height: 36px !important;
  min-height: 36px !important;
  padding: 0 12px !important;
  white-space: nowrap !important;
  color: var(--text-2) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .og-tabs.og-tabs--segmented > .og-tab.is-active {
  background: var(--accent) !important;
  color: #FFFFFF !important;
  border-radius: 8px !important;
  font-weight: 600 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .og-tabs.og-tabs--segmented > .og-tab.is-active .og-tab-badge {
  background: rgba(255, 255, 255, 0.24) !important;
  color: #FFFFFF !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .og-tabs.og-tabs--segmented > .og-tabs-indicator {
  display: none !important;
}

  /* ── 单主题自动明暗：系统深色时把 OneGUI 语义令牌覆写为 THUInfo dark 调色板 ──
     （宿主目前一个插件只保留一个主题 id；这里用 prefers-color-scheme 在同一个主题里完成亮/暗切换，
     全部用 !important 压过 OneGUI 写在 :root 上的行内 --og-* 变量） */

/* ── 其他页面 info 化（课程 / 待办 / 信息 / 生活 / 全部作业 等） ── */
/* 隐藏分段导航条下方的灰色滚动指示条（桌面端保留） */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .seg-ov .seg-indi {
  display: none !important;
}
/* 卡片统一为 info 式白卡：无描边、无投影、12px 圆角（首页有独立皮肤，不受影响） */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel:not(.is-home-canvas) .og-surface.og-card,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel:not(.is-home-canvas) .card {
  border-color: transparent !important;
  box-shadow: none !important;
  border-radius: 12px !important;
}
/* 表格：表头去灰底，改为 info 式轻量列头 + 发丝分隔 */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel:not(.is-home-canvas) .data-table th {
  background: transparent !important;
  color: var(--text-3) !important;
  font-weight: 600 !important;
  border-bottom: 1px solid color-mix(in srgb, var(--text-1) 8%, transparent) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel:not(.is-home-canvas) .data-table td {
  border-bottom-color: color-mix(in srgb, var(--text-1) 6%, transparent) !important;
}
/* 待办页：作业轮播（圆点 + 扇形叠卡）拉平为 info 式倒计时列表，与首页倒计时提醒同款 */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap {
  background: var(--surface) !important;
  border-radius: 12px !important;
  padding: 12px 18px !important;
  margin: 6px 0 12px !important;
  box-sizing: border-box !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-carousel-row {
  display: flex !important;
  flex-direction: column !important;
  padding: 0 !important;
  margin: 0 !important;
  gap: 0 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-dots {
  display: none !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-carousel {
  position: static !important;
  display: flex !important;
  flex-direction: column !important;
  height: auto !important;
  min-height: 0 !important;
  width: auto !important;
  overflow: visible !important;
  gap: 0 !important;
  -webkit-mask-image: none !important;
  mask-image: none !important;
  touch-action: auto !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card {
  position: relative !important;
  left: auto !important;
  top: auto !important;
  display: grid !important;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-areas: "title ddl" "course ddl";
  column-gap: 14px;
  row-gap: 2px;
  align-items: center;
  width: auto !important;
  height: auto !important;
  min-height: 0 !important;
  margin: 0 !important;
  padding: 10px 0 10px 16px !important;
  transform: none !important;
  opacity: 1 !important;
  z-index: auto !important;
  background: transparent !important;
  border: 0 !important;
  border-top: 1px solid color-mix(in srgb, var(--text-1) 10%, transparent) !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  overflow: visible !important;
  transition: none !important;
  will-change: auto !important;
  cursor: default !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card:first-child {
  border-top: 0 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card::before {
  content: "";
  position: absolute;
  left: 0;
  top: 10px;
  bottom: 10px;
  width: 4px;
  border-radius: 4px;
  background: #f067bb;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card:nth-child(2)::before { background: #00a6f2; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card:nth-child(3)::before { background: #ff9900; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card:nth-child(4)::before { background: #7d7aea; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card-head { display: contents !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card-actions { display: none !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card-foot { display: contents !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card-tags { display: none !important; }
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card-title {
  grid-area: title;
  margin: 0 !important;
  font-size: 15px !important;
  font-weight: 700 !important;
  color: var(--text-1) !important;
  line-height: 1.35 !important;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card-course {
  grid-area: course;
  min-width: 0;
  font-size: 13px !important;
  font-weight: 700 !important;
  color: var(--text-2) !important;
  line-height: 1.35 !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card-ddl {
  grid-area: ddl;
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-end !important;
  gap: 2px !important;
  color: var(--text-2) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card-ddl-big {
  font-family: var(--font-mono) !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  line-height: 1.35 !important;
  color: var(--text-1) !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card-ddl-sub {
  font-family: var(--font-mono) !important;
  font-size: 12px !important;
  font-weight: 400 !important;
  opacity: 1 !important;
  color: var(--text-2) !important;
  line-height: 1.35 !important;
}
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card-ddl.task-ddl-red,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card-ddl.task-ddl-amber,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card-ddl.task-ddl-blue,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap .hw-card-ddl.task-ddl-gray {
  color: var(--text-2) !important;
}


/* 设置面板顶部标签：选中项用实心主题紫（与底栏 / 筛选分段条一致） */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme].is-phone .settings-panel .settings-seg-item.is-active {
  background: var(--accent) !important;
  color: #FFFFFF !important;
}

/* ── OneTHU 自有图标 info 化：保留 OneTHU 品牌字标，不使用 info 的图标素材；
   字标与线性图标统一主题紫，底栏选中态填充主题紫（参考 info 的选中填充效果） ── */
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .brand-logo,
:root[data-theme="onethu.theme.thuinfo"][data-og-scheme] .slogan .brand-logo {
  color: var(--accent) !important;
}

  @media (prefers-color-scheme: dark) {
    :root[data-theme="onethu.theme.thuinfo"] {
      color-scheme: dark !important;

      /* 面：themeBackground #000 / contentBackground #222 / 中间档 #2A2A2A / inputBorder #333 */
      --og-surface-0: #000000 !important;
      --og-surface-1: #222222 !important;
      --og-surface-2: #2A2A2A !important;
      --og-surface-3: #2A2A2A !important;
      --og-surface-4: #333333 !important;
      --og-surface-overlay: #222222 !important;
      --og-canvas: #000000 !important;
      --og-chrome: #1B1B1A !important;

      /* 字：text #CCC / themeDarkGrey #B5B5B5 / fontB2 #999 / fontB3 #666 */
      --og-content-1: #CCCCCC !important;
      --og-content-2: #B5B5B5 !important;
      --og-content-3: #999999 !important;
      --og-content-disabled: #666666 !important;

      /* 线：inputBorder #333 / 强描边 fontB3 #666；骨架屏按暗色主题必改 */
      --og-line-1: #333333 !important;
      --og-line-2: #666666 !important;
      --og-line-3: #666666 !important;
      --og-skeleton: rgba(255, 255, 255, 0.08) !important;
      --og-skeleton-shine: rgba(255, 255, 255, 0.16) !important;
      --og-scrim: rgba(0, 0, 0, 0.56) !important;

      /* 强调色族（THUInfo themePurple #8B55E4，暗底上按 OneGUI 管线同样规则计算） */
      --og-accent: #8B55E4 !important;
      --og-accent-strong: rgb(160, 116, 233) !important;
      --og-accent-soft: rgba(139, 85, 228, 0.15) !important;
      --og-accent-soft-line: rgba(139, 85, 228, 0.32) !important;
      --og-accent-on: #FFFFFF !important;
      --og-accent-quiet: rgb(162, 119, 233) !important;
      --og-accent-inverse: #8B55E4 !important;
      --og-ring: 0 0 0 3px rgba(139, 85, 228, 0.38) !important;
      --og-selected: rgba(139, 85, 228, 0.20) !important;

      /* 交互 / 动作 */
      --og-action: #F3F3F0 !important;
      --og-action-hover: #DCDCD6 !important;
      --og-action-on: #212120 !important;
      --og-segment-active: #F3F3F0 !important;
      --og-segment-active-ink: #212120 !important;
      --og-hover: rgba(255, 255, 255, 0.06) !important;
      --og-press: rgba(255, 255, 255, 0.10) !important;

      /* 功能色（与宿主暗色语义令牌一致） */
      --og-error: #FF9BA7 !important;
      --og-error-soft: rgba(255, 155, 167, 0.10) !important;
      --og-error-line: rgba(255, 155, 167, 0.26) !important;
      --og-error-on: #42151C !important;
      --og-warning: #EFC280 !important;
      --og-warning-soft: rgba(239, 194, 128, 0.10) !important;
      --og-warning-line: rgba(239, 194, 128, 0.26) !important;
      --og-warning-on: #35250E !important;
      --og-success: #88D6B1 !important;
      --og-success-soft: rgba(136, 214, 177, 0.10) !important;
      --og-success-line: rgba(136, 214, 177, 0.26) !important;
      --og-success-on: #112F22 !important;
      --og-info: #9FC6F3 !important;
      --og-info-soft: rgba(159, 198, 243, 0.10) !important;
      --og-info-line: rgba(159, 198, 243, 0.26) !important;
      --og-info-on: #152B43 !important;

      /* 阴影 */
      --og-elev-1: 0 2px 4px rgba(0, 0, 0, 0.45) !important;
      --og-elev-2: 0 2px 8px rgba(0, 0, 0, 0.40), 0 4px 12px rgba(0, 0, 0, 0.32) !important;
      --og-elev-3: 0 0 1px rgba(0, 0, 0, 0.65), 0 12px 32px rgba(0, 0, 0, 0.50) !important;
      --og-elev-menu: 0 8px 32px rgba(0, 0, 0, 0.40) !important;
    }

    /* 宿主 explorer.css 对卡片内文字写死了浅色档（:root:not([data-scheme="dark"]) .free-item/.home-card/.card），
       自动暗色下没有 data-scheme=dark，需要在这里明确改回 THUInfo 暗色四档字色 */
    :root[data-theme="onethu.theme.thuinfo"] .explorer-content .free-item,
    :root[data-theme="onethu.theme.thuinfo"] .explorer-content .home-card,
    :root[data-theme="onethu.theme.thuinfo"] .explorer-content .card {
      color: #CCCCCC !important;
      --text-1: #CCCCCC !important;
      --text-2: #B5B5B5 !important;
      --text-3: #999999 !important;
      --md-sys-color-on-surface: #CCCCCC !important;
      --md-sys-color-on-surface-variant: #B5B5B5 !important;
    }
  }

`,
};

/**
 * 主题附带的轻量运行时守卫（零权限、不改宿主代码）：
 *   0) 首页顶部：注入 OneTHU 自有品牌字标（沿用宿主 .brand-logo 结构，不使用 info 图标素材）；
 *   1) 移动端日程页：纵向滚轮不再被宿主当作「翻周」——只截停宿主监听，不 preventDefault，保持原生上下滚动；
 *      翻周只走左右滑动（触屏原生横滑 + 横向滚轮 / 鼠标横向拖动合成同一个横向滑周动画）；
 *   2) 移动端日程页：把整段没课的时间压缩成一条浅横线（参考 THUInfo：不浪费纵向空间），有课区间保持原比例；
 *   3) 移动端底部标签栏选中态：按当前路由给首页 / 中间三项打上 thuinfo-tab-active（设置打开时由 CSS :has 高亮）。
 * 手势与课表重排只在 html.is-phone 下介入；首页字标桌面 / 移动端都显示。
 */
export default function activate() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const isPhone = () => document.documentElement.classList.contains("is-phone");
  const insideSchedule = (target) => !!(target && typeof target.closest === "function" && target.closest(".schedule-timeline"));
  const interactive = (target) => !!(target && typeof target.closest === "function" && target.closest("button, a, input, select, textarea, [role='button'], [role='slider'], [contenteditable='true']"));
  let lastWheelAt = 0;
  let drag = null;
  let suppressClickUntil = 0;

  /* 用合成的触摸指针序列触发宿主已有的横向滑周动画，不直接读写宿主内部状态 */
  function synthSwipe(dir) {
    const timeline = document.querySelector(".schedule-timeline");
    const week = timeline && timeline.querySelector(".schedule-week");
    if (!timeline || !week || typeof PointerEvent !== "function") return;
    const r = week.getBoundingClientRect();
    const y = r.top + Math.min(Math.max(r.height * 0.3, 60), Math.max(r.height - 40, 60));
    const startX = r.left + r.width * (dir > 0 ? 0.72 : 0.28);
    const dist = Math.min(140, Math.max(80, r.width * 0.25));
    const pid = 88000 + Math.floor(Math.random() * 1000);
    const fire = (type, x) => week.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, composed: true, pointerId: pid, pointerType: "touch",
      isPrimary: true, button: 0, buttons: type === "pointerup" ? 0 : 1, clientX: x, clientY: y,
    }));
    fire("pointerdown", startX);
    for (let i = 1; i <= 6; i++) fire("pointermove", startX - dir * dist * i / 6);
    fire("pointerup", startX - dir * dist);
  }

  function onWheel(e) {
    if (!isPhone() || !insideSchedule(e.target)) return;
    const ax = Math.abs(e.deltaX), ay = Math.abs(e.deltaY);
    if (ax <= ay) {
      /* 纵向滚轮：不翻周。只阻止宿主监听收到事件，不 preventDefault —— 浏览器继续原生上下滚动课表 */
      e.stopImmediatePropagation();
      return;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
    const now = performance.now();
    if (ax < 12 || now - lastWheelAt < 420) return;
    lastWheelAt = now;
    synthSwipe(e.deltaX > 0 ? 1 : -1);
  }

  function onPointerDown(e) {
    if (!isPhone() || e.pointerType !== "mouse" || e.button !== 0 || !insideSchedule(e.target) || interactive(e.target)) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }

  function onPointerMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!isPhone()) { drag = null; return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
    if (Math.abs(dx) >= 56 && Math.abs(dx) >= Math.abs(dy) * 1.4) {
      const dir = dx < 0 ? 1 : -1;
      drag = null;
      suppressClickUntil = performance.now() + 350;
      synthSwipe(dir);
    }
  }

  function onPointerUp(e) { if (drag && e.pointerId === drag.id) drag = null; }
  function onClickCapture(e) {
    if (performance.now() < suppressClickUntil && insideSchedule(e.target)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }

  /* ── 底部标签栏选中态 ── */
  function readSlots() {
    try {
      const a = JSON.parse(localStorage.getItem("onethu.oneshot.v1") || "[]");
      return Array.isArray(a) ? a : [];
    } catch { return []; }
  }
  /* ── 移动端底栏中间三项：读取插件设置（未设置则默认 全部作业 / 班级 / 课表），复用宿主 OneShot 按钮 ── */
  const BOTTOM_MID_DEFAULT = ["page:learn-assignments", "page:plugin:onethu.class-affairs:main", "page:schedule"];
  function readBottomMidSettings() {
    try {
      const list = JSON.parse(localStorage.getItem("onethu.plugins.v1") || "[]");
      const rec = Array.isArray(list) ? list.find((r) => r && r.manifest && r.manifest.id === "onethu.theme.thuinfo") : null;
      const st = rec && rec.settings && typeof rec.settings === "object" ? rec.settings : {};
      return [0, 1, 2].map((i) => {
        const v = String(st["bottomMid" + (i + 1)] || "");
        return BOTTOM_MID_OPTIONS.some((o) => o.value === v) ? v : BOTTOM_MID_DEFAULT[i];
      });
    } catch { return BOTTOM_MID_DEFAULT.slice(); }
  }
  function syncBottomSlots() {
    if (!isPhone()) {
      document.querySelectorAll(".oneshot .oneshot-button[data-thuinfo-slot]").forEach((b) => b.removeAttribute("data-thuinfo-slot"));
      return;
    }
    const slots = readSlots();
    const desired = readBottomMidSettings();
    document.querySelectorAll(".oneshot, .oneshot-slots").forEach((parent) => {
      const btns = Array.prototype.filter.call(parent.children || [], (ch) => ch && ch.classList && ch.classList.contains("oneshot-button"));
      if (!btns.length) return;
      const used = new Set();
      const pick = [null, null, null];
      desired.forEach((id, i) => {
        const idx = slots.indexOf(id);
        if (idx >= 0 && btns[idx] && !used.has(idx)) { pick[i] = idx; used.add(idx); }
      });
      /* 所选入口不在当前 OneShot 五项里时，回退到该位置原本的 OneShot 项（第 2/3/4 项） */
      desired.forEach((id, i) => {
        if (pick[i] !== null) return;
        const fallbackIdx = Math.min(btns.length - 1, i + 1);
        let idx = btns[fallbackIdx] && !used.has(fallbackIdx) ? fallbackIdx : -1;
        if (idx < 0) for (let k = 0; k < btns.length; k++) if (!used.has(k)) { idx = k; break; }
        if (idx >= 0) { pick[i] = idx; used.add(idx); }
      });
      btns.forEach((btn, idx) => {
        const order = pick.indexOf(idx);
        btn.setAttribute("data-thuinfo-slot", order >= 0 ? String(order + 1) : "off");
      });
    });
  }
  function currentPage() {
    /* 优先读当前可见面板的 data-tab-page：像「全部作业(learn-assignments)」这类子页面 hash 可能仍是 #/learn */
    const panels = document.querySelectorAll(".explorer-panel[data-tab-page]");
    for (const p of panels) {
      const cs = typeof getComputedStyle === "function" ? getComputedStyle(p) : null;
      if (cs && (cs.display === "none" || cs.visibility === "hidden")) continue;
      if (typeof p.getClientRects === "function" && p.getClientRects().length === 0) continue;
      const id = p.getAttribute("data-tab-page");
      if (id) return id;
    }
    const h = (location.hash || "").replace(/^#\/?/, "");
    try { return decodeURIComponent(h) || "homepage"; } catch { return h || "homepage"; }
  }
  function syncActiveTabs() {
    if (!isPhone()) {
      document.querySelectorAll(".thuinfo-tab-active").forEach((el) => el.classList.remove("thuinfo-tab-active"));
      document.querySelectorAll(".oneshot .oneshot-button[data-thuinfo-slot]").forEach((b) => b.removeAttribute("data-thuinfo-slot"));
      return;
    }
    const page = currentPage();
    const homeBtn = document.querySelector(".explorer-topbar > .ex-tb-home-mark");
    if (homeBtn) homeBtn.classList.toggle("thuinfo-tab-active", page === "homepage" || page === "");
    const slots = readSlots();
    document.querySelectorAll(".oneshot > .oneshot-button, .oneshot-slots > .oneshot-button").forEach((btn) => {
      const parent = btn.parentElement;
      const idx = parent ? Array.prototype.indexOf.call(parent.children, btn) : -1;
      const id = String(slots[idx] || "");
      const target = id.indexOf("page:") === 0 ? id.slice(5) : "";
      const active = !!target && (target === page || target === page.split("?")[0]);
      btn.classList.toggle("thuinfo-tab-active", active);
    });
  }

  /* ── 日程页：把整段没课的时间压缩成一条浅横线 ── */
  let lastSig = "";
  const pctOf = (str) => { const m = /(-?\d+(?:\.\d+)?)%/.exec(str || ""); return m ? parseFloat(m[1]) : null; };
  function clearScheduleCollapse(timeline, keepRules) {
    if (!timeline) return;
    timeline.classList.remove("thuinfo-sched-collapsed");
    timeline.style.removeProperty("--thuinfo-sched-h");
    timeline.querySelectorAll(".schedule-block").forEach((b) => { b.style.removeProperty("--thuinfo-top"); b.style.removeProperty("--thuinfo-h"); });
    timeline.querySelectorAll(".schedule-grid-line").forEach((l) => { l.classList.remove("thuinfo-gap-line", "thuinfo-line-off"); l.style.removeProperty("--thuinfo-top"); });
    timeline.querySelectorAll(".schedule-gutter-label").forEach((l) => { l.classList.remove("thuinfo-line-off"); l.style.removeProperty("--thuinfo-top"); });
    if (!keepRules) timeline.querySelectorAll(".thuinfo-gap-rule").forEach((r) => r.remove());
  }
  function scheduleSig(timeline) {
    const blocks = [...timeline.querySelectorAll(".schedule-canvas .schedule-block")];
    const lines = [...timeline.querySelectorAll(".schedule-canvas .schedule-grid-line")];
    const labels = [...timeline.querySelectorAll(".schedule-gutter-label")];
    const rules = [...timeline.querySelectorAll(".thuinfo-gap-rule")];
    return [
      timeline.classList.contains("thuinfo-sched-collapsed") ? "C" : "N",
      timeline.style.getPropertyValue("--thuinfo-sched-h"),
      blocks.map((e) => e.style.top + "/" + e.style.height + "/" + e.style.getPropertyValue("--thuinfo-top") + "/" + e.style.getPropertyValue("--thuinfo-h")).join(";"),
      lines.map((e) => e.style.top + "/" + e.className + "/" + e.style.getPropertyValue("--thuinfo-top")).join(";"),
      labels.map((e) => e.style.top + "/" + e.className + "/" + e.textContent + "/" + e.style.getPropertyValue("--thuinfo-top")).join(";"),
      "rules:" + rules.map((e) => e.style.getPropertyValue("--thuinfo-top")).join(";"),
    ].join("|");
  }
  function syncScheduleGaps() {
    const timeline = document.querySelector(".schedule-timeline");
    if (!timeline) { lastSig = ""; return; }
    if (!isPhone()) { lastSig = ""; clearScheduleCollapse(timeline); return; }
    const canvas = timeline.querySelector(".schedule-canvas");
    if (!canvas) return;
    const sig = scheduleSig(timeline);
    if (sig === lastSig && timeline.classList.contains("thuinfo-sched-collapsed")) return;
    const blocks = [...canvas.querySelectorAll(".schedule-block")];
    const allLines = [...canvas.querySelectorAll(".schedule-grid-line")];
    const hourLines = allLines.filter((l) => l.classList.contains("is-hour"));
    const labels = [...timeline.querySelectorAll(".schedule-gutter-label")];
    const baseVar = parseFloat(getComputedStyle(timeline).getPropertyValue("--thuinfo-sched-base"));
    const H = Number.isFinite(baseVar) && baseVar > 0 ? baseVar : 1440;

    const occupied = [];
    for (const b of blocks) {
      const tp = pctOf(b.style.top), hp = pctOf(b.style.height);
      if (tp === null || hp === null) continue;
      const top = (tp / 100) * H + 1;
      const h = Math.max(16, (hp / 100) * H - 3);
      occupied.push([top, Math.min(H, top + h)]);
    }
    if (occupied.length === 0) {
      clearScheduleCollapse(timeline);
      lastSig = scheduleSig(timeline);
      return;
    }
    occupied.sort((a, b) => a[0] - b[0]);
    const merged = [];
    for (const [s, e] of occupied) {
      const last = merged[merged.length - 1];
      if (last && s <= last[1] + 2) last[1] = Math.max(last[1], e);
      else merged.push([s, e]);
    }
    const GAP_H = 12;      /* 压缩后没课时间段的视觉高度（浅横线所在的窄带） */
    const MIN_COLLAPSE = 10; /* 原始空白超过该高度才压缩（几乎任何两课之间的空档） */
    const gaps = [];
    let cur = 0;
    for (const [s, e] of merged) {
      if (s - cur > MIN_COLLAPSE) gaps.push([cur, s]);
      cur = Math.max(cur, e);
    }
    if (H - cur > MIN_COLLAPSE) gaps.push([cur, H]);

    /* 先把上一次写入的变量 / 标记清掉，再按当前 DOM 写入 */
    clearScheduleCollapse(timeline);
    if (gaps.length === 0) { lastSig = scheduleSig(timeline); return; }

    const mapY = (y) => {
      let shift = 0;
      for (const [gs, ge] of gaps) {
        if (y <= gs) break;
        if (y < ge) return gs - shift + ((y - gs) / (ge - gs)) * GAP_H;
        shift += (ge - gs) - GAP_H;
      }
      return y - shift;
    };
    const H2 = mapY(H);

    for (const b of blocks) {
      const tp = pctOf(b.style.top), hp = pctOf(b.style.height);
      if (tp === null || hp === null) continue;
      const top = (tp / 100) * H + 1;
      const h = Math.max(16, (hp / 100) * H - 3);
      const nt = mapY(top);
      const nb = mapY(Math.min(H, top + h));
      b.style.setProperty("--thuinfo-top", nt.toFixed(2) + "px");
      b.style.setProperty("--thuinfo-h", Math.max(16, nb - nt).toFixed(2) + "px");
    }
    const inGap = (y) => gaps.findIndex(([gs, ge]) => y > gs + 0.5 && y < ge - 0.5);
    for (const l of hourLines) {
      const p = pctOf(l.style.top);
      if (p === null) continue;
      const y = (p / 100) * H;
      if (inGap(y) >= 0) { l.classList.add("thuinfo-line-off"); continue; }
      l.style.setProperty("--thuinfo-top", mapY(y).toFixed(2) + "px");
    }
    for (const [gs, ge] of gaps) {
      const rule = document.createElement("div");
      rule.className = "thuinfo-gap-rule";
      rule.setAttribute("aria-hidden", "true");
      rule.style.setProperty("--thuinfo-top", (mapY(gs) + GAP_H / 2).toFixed(2) + "px");
      canvas.appendChild(rule);
    }
    for (const l of labels) {
      const p = pctOf(l.style.top);
      if (p === null) continue;
      const y = (p / 100) * H;
      if (inGap(y) >= 0) { l.classList.add("thuinfo-line-off"); continue; }
      const nt = Math.max(0, Math.min(H2 - 16, mapY(y) - 6));
      l.style.setProperty("--thuinfo-top", nt.toFixed(2) + "px");
    }
    timeline.style.setProperty("--thuinfo-sched-h", H2.toFixed(2) + "px");
    timeline.classList.add("thuinfo-sched-collapsed");
    lastSig = scheduleSig(timeline);
  }

  /* ── 首页顶部：OneTHU 自有品牌字标（与宿主 BrandLogo 同一套 .brand-logo 标记）+ 右侧品牌语卡头 ── */
  const HOME_BRAND_HTML = '<span class="p">(</span><span class="word"><i>O</i><i>n</i><i>e</i></span><span></span><span class="p"> </span><span class="u">T</span><span class="u">H</span><span class="u">U</span><span class="p">)</span>';
  const HOME_EYEBROW = "ONETHU";
  const HOME_TAGLINE = "清华万物 在此汇集";
  function syncHomeBrand() {
    const wrap = document.querySelector(".home-free .freeboard-wrap");
    if (!wrap || typeof wrap.querySelector !== "function") return;
    let head = null;
    for (const ch of wrap.children || []) {
      if (ch.classList && ch.classList.contains("thuinfo-home-head")) { head = ch; break; }
    }
    if (typeof document.createElement !== "function") return;
    if (!head) {
      head = document.createElement("div");
      head.className = "thuinfo-home-head";
      const logo = document.createElement("span");
      logo.className = "brand-logo";
      logo.setAttribute("aria-label", "OneTHU");
      logo.innerHTML = HOME_BRAND_HTML;
      head.appendChild(logo);
      wrap.insertBefore(head, wrap.firstChild || null);
    }
    let meta = head.querySelector(".thuinfo-home-meta");
    if (!meta) {
      meta = document.createElement("div");
      meta.className = "thuinfo-home-meta";
      head.appendChild(meta);
    }
    if (!meta.querySelector(".thuinfo-home-eyebrow")) {
      const eyebrow = document.createElement("span");
      eyebrow.className = "thuinfo-home-eyebrow";
      eyebrow.textContent = HOME_EYEBROW;
      meta.insertBefore(eyebrow, meta.firstChild || null);
    }
    let tagline = head.querySelector(".thuinfo-home-tagline");
    if (!tagline) {
      tagline = document.createElement("span");
      tagline.className = "thuinfo-home-tagline";
      tagline.textContent = HOME_TAGLINE;
    }
    if (tagline.parentElement !== meta) meta.appendChild(tagline);
  }

  let syncRaf = 0;
  function scheduleSync() {
    if (syncRaf) return;
    syncRaf = requestAnimationFrame(() => {
      syncRaf = 0;
      try { syncHomeBrand(); syncBottomSlots(); syncActiveTabs(); syncScheduleGaps(); } catch { /* 极简宿主 / 测试替身：跳过 */ }
    });
  }
  const onRoute = () => scheduleSync();

  window.addEventListener("wheel", onWheel, { capture: true, passive: false });
  window.addEventListener("pointerdown", onPointerDown, true);
  window.addEventListener("pointermove", onPointerMove, true);
  window.addEventListener("pointerup", onPointerUp, true);
  window.addEventListener("pointercancel", onPointerUp, true);
  window.addEventListener("click", onClickCapture, true);
  window.addEventListener("hashchange", onRoute);
  window.addEventListener("popstate", onRoute);
  window.addEventListener("resize", onRoute);
  const observer = typeof MutationObserver === "function" ? new MutationObserver(scheduleSync) : null;
  if (observer && document.body) observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] });
  scheduleSync();

  return {
    dispose() {
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("pointermove", onPointerMove, true);
      window.removeEventListener("pointerup", onPointerUp, true);
      window.removeEventListener("pointercancel", onPointerUp, true);
      window.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("hashchange", onRoute);
      window.removeEventListener("popstate", onRoute);
      window.removeEventListener("resize", onRoute);
      if (observer) observer.disconnect();
      if (syncRaf) cancelAnimationFrame(syncRaf);
      document.querySelectorAll(".thuinfo-tab-active").forEach((el) => el.classList.remove("thuinfo-tab-active"));
      document.querySelectorAll(".oneshot .oneshot-button[data-thuinfo-slot]").forEach((b) => b.removeAttribute("data-thuinfo-slot"));
      document.querySelectorAll(".thuinfo-home-head").forEach((el) => el.remove());
      clearScheduleCollapse(document.querySelector(".schedule-timeline"));
    },
  };
}

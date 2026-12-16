/**
 * THUInfo 主题（单插件 · 自动明暗）离线自检：
 *   - 清单 / 主题定义一致性与令牌名合法性（tokens.css 设计令牌白名单）
 *   - 亮色调色板保真（与 thu-info-app light.ts 原值逐项比对）
 *   - 自动暗色：prefers-color-scheme 块覆盖关键令牌、骨架屏、色板值
 *   - WCAG 对比度阈值、字体栈、不使用 info 图标素材、CSS 作用域
 *   - 移动端守卫激活函数（纵向滚轮不翻周、底栏选中态数据源、空白时段压缩）
 * 跑法：node test.mjs
 */
import { readFileSync } from "node:fs";
import { manifest, theme } from "./plugin.js";

let pass = 0, fail = 0;
const eq = (name, a, b) => {
  if (JSON.stringify(a) === JSON.stringify(b)) pass++;
  else { fail++; console.error(`✗ ${name}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`); }
};
const ok = (name, cond) => eq(name, !!cond, true);

/* ── tokens.css 的全部可覆盖令牌名（文档 §3.4 可覆盖清单） ── */
const TOKENS = new Set([
  "bg", "bg-soft", "surface", "surface-2", "surface-3", "skeleton", "skeleton-shine",
  "border", "border-soft", "border-strong",
  "text-1", "text-2", "text-3", "text-dim",
  "primary", "primary-hover", "on-primary", "accent", "accent-soft", "accent-border",
  "red", "red-soft", "amber", "amber-soft", "green", "green-soft",
  "hover", "active", "ring", "shadow-1", "shadow-2", "shadow-3",
  "font-ui", "font-mono",
  "text-xxs", "text-xs", "text-sm", "text-base", "text-md", "text-lg", "text-xl",
  "gap-1", "gap-2", "gap-3", "gap-4", "gap-5", "gap-6",
  "r-sm", "r-md", "r-lg", "r-pill", "sidebar-w",
].map((k) => `--${k}`));

/* ── 对比度（WCAG 2.1 相对亮度；半透明色不参与） ── */
function luminance(hex) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
const ratio = (a, b) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const isHex = (v) => /^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(v);
const contrastOk = (name, fg, bg, min) => {
  if (!isHex(fg) || !isHex(bg)) { eq(`${name}（非纯色跳过）`, true, true); return; }
  const r = ratio(fg, bg);
  ok(`${name} 对比度 ${r.toFixed(2)}:1 ≥ ${min}:1`, r >= min);
};

/* ── 清单 ── */
eq("manifest.id", manifest.id, "onethu.theme.thuinfo");
eq("category=theme", manifest.category, "theme");
eq("不申请权限", manifest.permissions, []);
ok("版本号 semver", /^\d+\.\d+\.\d+$/.test(manifest.version));
ok("有描述", typeof manifest.description === "string" && manifest.description.length >= 8);

const manifestJson = JSON.parse(readFileSync(new URL("./manifest.json", import.meta.url), "utf8"));
eq("manifest.json 与模块清单 id 一致", manifestJson.id, manifest.id);
eq("manifest.json 与模块清单 name 一致", manifestJson.name, manifest.name);
eq("manifest.json 与模块清单 version 一致", manifestJson.version, manifest.version);
eq("manifest.json 声明 theme 类别", manifestJson.category, "theme");
eq("manifest.json 入口为 plugin.js", manifestJson.entry, "plugin.js");
eq("插件设置声明底栏中间三项", (manifest.settings || []).map((f) => f.key), ["bottomMid1", "bottomMid2", "bottomMid3"]);
ok("底栏中间三项默认 = 全部作业 / 班级 / 课表", JSON.stringify((manifest.settings || []).map((f) => f.default)) === JSON.stringify(["page:learn-assignments", "page:plugin:onethu.class-affairs:main", "page:schedule"]));
ok("底栏设置项为下拉选择并提供 5 个常用入口", (manifest.settings || []).every((f) => f.type === "select" && Array.isArray(f.options) && f.options.length === 5 && f.options.some((o) => o.label === "全部作业") && f.options.some((o) => o.label === "班级") && f.options.some((o) => o.label === "课表")));
eq("manifest.json 设置项与模块清单一致", manifestJson.settings, manifest.settings);

/* ── theme 定义 ── */
eq("theme.id 与清单一致", theme.id, manifest.id);
eq("theme.name 与清单一致", theme.name, manifest.name);
eq("theme.version 与清单一致", theme.version, manifest.version);
ok("亮色主题（dark 不为 true）", theme.dark !== true);
ok("有描述", typeof theme.description === "string" && theme.description.length >= 8);

/* ── 令牌合法性与必覆盖项 ── */
const v = theme.vars;
const keys = Object.keys(v);
ok("令牌覆盖数量 ≥ 25", keys.length >= 25);
for (const k of keys) ok(`令牌名合法 ${k}`, TOKENS.has(k));
for (const k of keys) ok(`令牌值非空 ${k}`, typeof v[k] === "string" && v[k].trim() !== "");
for (const k of ["--bg", "--bg-soft", "--surface", "--text-1", "--text-2", "--text-3",
  "--primary", "--primary-hover", "--on-primary", "--accent", "--accent-soft", "--accent-border",
  "--border", "--hover", "--active", "--ring", "--r-sm", "--r-md", "--r-lg"]) {
  ok(`必覆盖 ${k}`, k in v);
}
ok("页面底与次级底成对给出", Boolean(v["--bg"] && v["--bg-soft"]));
ok("主按钮不是同色字底", v["--primary"] !== v["--on-primary"]);

/* ── 调色板保真：必须与 thu-info-app 的 light.ts 原值一致 ── */
const FROM_INFO_LIGHT = {
  "--bg": "#F6F6F6",            // themeBackground
  "--surface": "#FFFFFF",       // contentBackground
  "--surface-2": "#F6F6F6",     // themeBackground
  "--surface-3": "#E9E9E9",     // themeLightGrey
  "--skeleton": "#E9E9E9",      // themeLightGrey
  "--border": "#CCCCCC",        // inputBorder
  "--border-strong": "#B5B5B5", // themeDarkGrey
  "--text-1": "#000000",        // text / fontB0
  "--text-2": "#333333",        // fontB1
  "--text-3": "#666666",        // fontB2
  "--text-dim": "#999999",      // fontB3
  "--primary": "#671E7F",       // primary
  "--primary-hover": "#380052", // primaryDark
  "--on-primary": "#FFFFFF",    // contentBackground
  "--accent": "#8B55E4",        // themePurple
  "--red": "#DF1515",           // statusError
  "--green": "#34C759",         // themeGreen
};
for (const [k, expected] of Object.entries(FROM_INFO_LIGHT)) {
  eq(`info light.ts 原值 ${k}`, v[k], expected);
}

/* ── 对比度 ── */
contrastOk("正文 / 页面底", v["--text-1"], v["--bg"], 7);
contrastOk("正文 / 卡片面", v["--text-1"], v["--surface"], 7);
contrastOk("次要字 / 页面底", v["--text-2"], v["--bg"], 4.5);
contrastOk("次要字 / 卡片面", v["--text-2"], v["--surface"], 4.5);
contrastOk("三级字 / 页面底", v["--text-3"], v["--bg"], 4.5);
contrastOk("三级字 / 卡片面", v["--text-3"], v["--surface"], 4.5);
contrastOk("强调色 / 卡片面", v["--accent"], v["--surface"], 4.5);
contrastOk("主按钮字 / 主按钮", v["--on-primary"], v["--primary"], 4.5);
contrastOk("主按钮字 / hover", v["--on-primary"], v["--primary-hover"], 4.5);
contrastOk("错误色 / 卡片面", v["--red"], v["--surface"], 4.5);

/* ── 单插件自动暗色：prefers-color-scheme 覆盖 ── */
const darkMedia = (theme.css.match(/@media \(prefers-color-scheme: dark\)[\s\S]*/) || [""])[0];
ok("包含 prefers-color-scheme: dark 自动暗色块", darkMedia.includes("@media (prefers-color-scheme: dark)"));
for (const [k, val] of Object.entries({
  "--og-surface-0": "#000000", "--og-surface-1": "#222222", "--og-surface-4": "#333333",
  "--og-content-1": "#CCCCCC", "--og-content-2": "#B5B5B5", "--og-content-3": "#999999",
  "--og-line-1": "#333333", "--og-accent": "#8B55E4", "--og-accent-on": "#FFFFFF",
  "--og-skeleton-shine": "rgba(255, 255, 255, 0.16)",
})) ok(`自动暗色覆盖 ${k} = ${val}`, darkMedia.includes(`${k}: ${val} !important`) || darkMedia.replace(/\s+/g, " ").includes(`${k}: ${val} !important`));
ok("自动暗色覆盖宿主写死的卡片内浅色文字档", darkMedia.includes(".explorer-content .free-item") && darkMedia.includes("--text-1: #CCCCCC !important") && darkMedia.includes("--md-sys-color-on-surface: #CCCCCC !important"));
ok("自动暗色声明 color-scheme: dark", darkMedia.includes("color-scheme: dark !important"));
ok("自动暗色覆盖全部文字/面/线语义角色", ["--og-surface-0","--og-surface-1","--og-surface-2","--og-surface-3","--og-surface-4","--og-content-1","--og-content-2","--og-content-3","--og-line-1","--og-line-2","--og-line-3","--og-accent-soft","--og-accent-soft-line","--og-ring"].every((k) => darkMedia.includes(k)));

/* ── 字体 ── */
ok("fonts.ui 是系统字体栈", /-apple-system/.test(theme.fonts.ui) && /PingFang SC/.test(theme.fonts.ui) && /Roboto/.test(theme.fonts.ui) && /sans-serif/.test(theme.fonts.ui));
ok("fonts.mono 是等宽栈", /monospace/.test(theme.fonts.mono));

/* ── 图标策略：不使用 info 的图标素材，保留 OneTHU 自有品牌字标并染成主题紫 ── */
ok("不使用 THUInfo 图标素材（theme.logo 未设置）", !theme.logo);
ok("不含 THUInfo 图标路径 / 品牌紫 #A652CB", !(theme.css||"").includes("#A652CB") && !readFileSync(new URL("./plugin.js", import.meta.url), "utf8").includes("#A652CB"));
ok("OneTHU 自有品牌字标按 info 风格染成主题紫", /\.brand-logo[\s\S]*?\{[^}]*color:\s*var\(--accent\) !important/.test(theme.css));
ok("首页顶部显示 OneTHU 自有品牌字标（.thuinfo-home-head + 宿主 .brand-logo 结构）", theme.css.includes(".home-free .thuinfo-home-head") && /\.thuinfo-home-head \.brand-logo\s*\{[^}]*font-size:\s*30px/.test(theme.css) && /\.is-phone \.home-free \.thuinfo-home-head \.brand-logo\s*\{[^}]*font-size:\s*24px/.test(theme.css));
const srcHomeBrand = readFileSync(new URL("./plugin.js", import.meta.url), "utf8");
ok("首页字标沿用宿主 (One / THU) 五列标记，不引入额外图标素材", srcHomeBrand.includes("HOME_BRAND_HTML") && srcHomeBrand.includes('<span class="word"><i>O</i><i>n</i><i>e</i></span>') && srcHomeBrand.includes('<span class="u">T</span><span class="u">H</span><span class="u">U</span>') && srcHomeBrand.includes('logo.className = "brand-logo"'));
ok("首页顶部右侧显示品牌语「清华万物 在此汇集」与 ONETHU 眉题、紫调渐变卡头", srcHomeBrand.includes('HOME_TAGLINE = "清华万物 在此汇集"') && srcHomeBrand.includes('HOME_EYEBROW = "ONETHU"') && /\.thuinfo-home-head\s*\{[^}]*justify-content:\s*space-between/.test(theme.css) && /\.thuinfo-home-tagline\s*\{[^}]*color:\s*var\(--text-1\)/.test(theme.css) && /\.is-phone \.home-free \.thuinfo-home-tagline\s*\{[^}]*font-size:\s*15px/.test(theme.css));

const srcPlugin = readFileSync(new URL("./plugin.js", import.meta.url), "utf8");
ok("底栏选中态优先读当前可见面板 data-tab-page（覆盖全部作业等子页）", /data-tab-page/.test(srcPlugin) && /getClientRects/.test(srcPlugin));
ok("底栏中间三项按插件设置动态排布（读取底部设置，0 权限）", srcPlugin.includes("syncBottomSlots") && srcPlugin.includes("readBottomMidSettings") && srcPlugin.includes("bottomMid") && srcPlugin.includes("onethu.plugins.v1") && srcPlugin.includes("data-thuinfo-slot"));
/* ── 附加 CSS 的作用域与首页皮肤 ── */
const SCOPE = `:root[data-theme="${theme.id}"]`;
const css = theme.css ?? "";
const cssClean = css.replace(/\/\*[\s\S]*?\*\//g, "");
const rules = [...cssClean.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
ok("CSS 规则数 ≥ 40", rules.length >= 40);
let selectorCount = 0;
for (const [, selector] of rules) {
  for (const part of selector.split(",")) {
    selectorCount++;
    const sel = part.trim();
    ok(`作用域限定 ${sel.slice(0, 56)}`, sel.startsWith(SCOPE));
  }
}
const scoped = cssClean.split(SCOPE).length - 1;
eq("每个选择器各带一次作用域前缀", scoped, selectorCount);
/* 首页皮肤：只作用于完整模式首页（.home-free）与底部快捷条等全局小件 */
ok("包含 THUInfo 首页皮肤", css.includes(".home-free .freeboard-world") && css.includes("grid-template-columns: repeat(12"));
ok("首页皮肤重排为居中卡片流", /\.home-free \.freeboard-wrap\s*\{[^}]*max-width:\s*980px/.test(css));
ok("首页皮肤隐藏时钟/问候语/天气等干扰卡片", ['.free-item[data-widget="clock"]', '.free-item[data-widget="text"]', '.free-item[data-widget="weather"]'].every((s) => css.includes(s)));

ok("首页皮肤保留常用功能 / 日程概览 / 倒计时提醒 / 通知公告", ['[data-widget="services"]', '[data-widget="classes"]', '[data-widget="homework"]', '[data-widget="notices"]'].every((s) => css.includes(s)));
ok("日程概览与倒计时提醒采用 THUInfo 风格标题", css.includes('content: "日程概览"') && css.includes('content: "倒计时提醒"'));
ok("隐藏校园卡余额卡片", css.includes('.free-item[data-widget="balance-strip"]') && css.includes('.free-item[data-widget="cardEntry"]'));
ok("倒计时提醒拉平为 THUInfo 式列表（无轮播位移）", /\.hw-card\s*\{[^}]*left:\s*auto !important/.test(css) && /\.hw-card\s*\{[^}]*transform:\s*none !important/.test(css));
ok("日程行使用 info 课程色板彩条", ['#00a6f2', '#3cb3c8', '#fc6b50', '#f067bb'].every((c) => css.includes(c)));
ok("首页皮肤把快捷条改为白底描边胶囊", /\.oneshot-button\s*\{[^}]*background:\s*var\(--surface\)/.test(css));
ok("移动端把 OneShot 做成贴底标签栏（含课表页收起态）", /\.is-phone \.explorer-shell:not\(\.is-simple\) \.oneshot,[\s\S]*?bottom:\s*0 !important/.test(css) && css.includes('.oneshot.is-schedule .oneshot-slots-wrap'));
ok("移动端隐藏标签页与 OneGO! 底部按钮", css.includes('.ex-bbar #ex-bbar-tabs-btn') && css.includes('.ex-bbar #ex-bbar-onego-btn') && /#ex-bbar-tabs-btn[\s\S]*?display:\s*none !important/.test(css));
ok("移动端 OH 搜索胶囊改为平铺搜索条", css.includes('.ex-bbar .ex-bbar-center') && css.includes('.ex-bbar .ohx-capsule'));
ok("移动端样式只作用于非简洁壳（.explorer-shell:not(.is-simple)）", rules.every(([, sel]) => sel.split(",").filter((p) => p.includes(".is-phone")).every((p) => p.includes(".explorer-shell:not(.is-simple)") || p.includes(".schedule-") || p.includes(".og-tabs") || p.includes(".seg-") || p.includes(".settings-") || p.includes(".thuinfo-home-"))));
ok("日程页隐藏竖向列线与今日列底色", /\.schedule-col\s*\{[^}]*border-left:\s*0 !important/.test(css) && /\.schedule-col\.is-today\s*\{[^}]*background:\s*transparent !important/.test(css));
ok("日程页只保留整点横线（隐藏半小时线）", /\.schedule-grid-line\s*\{[^}]*display:\s*none !important/.test(css) && /\.schedule-grid-line\.is-hour\s*\{[^}]*display:\s*block !important/.test(css));
ok("日程页隐藏当前时刻红线", /\.schedule-now\s*\{[^}]*display:\s*none !important/.test(css));
ok("课块改成 info 式 4px 圆角纯色块", /\.schedule-block\s*\{[^}]*border-radius:\s*4px !important/.test(css) && /\.schedule-block\s*\{[^}]*padding:\s*4px !important/.test(css));
ok("课块保留左右留白，不做横向贴合", /\.schedule-block\s*\{[^}]*box-shadow:\s*none !important/.test(css) && !css.includes("box-shadow: 0 0 0 2px var(--og-c-schedule-block"));
ok("没课的时间段压缩为浅横线（CSS 变量与标记）", css.includes("thuinfo-sched-collapsed .schedule-block") && css.includes(".thuinfo-gap-rule") && css.includes("var(--thuinfo-sched-h") && css.includes(".thuinfo-sched-collapsed .schedule-gutter-label"));
ok("选中态图标 info 式填充主题紫（描边深色）", css.includes("fill: var(--accent) !important") && css.includes(".thuinfo-tab-active svg *") && css.includes("color: var(--text-1) !important"));
ok("移动端底栏选中态样式（首页/中间三项/设置）", css.includes("thuinfo-tab-active .og-btn-icon") && css.includes("thuinfo-tab-active::after") && css.includes(":has(.settings-panel)"));

ok("今天在星期表头用 info 式紫色下划线", css.includes(".schedule-day-cell.is-today small::before") && css.includes("width: 18px"));
ok("移动端日程页可上下滚动", /\.is-phone \.schedule-timeline\s*\{[^}]*overflow-y:\s*auto !important/.test(css) && /\.is-phone \.schedule-timeline\s*\{[^}]*overscroll-behavior-y:\s*contain/.test(css));
ok("移动端日程主体加高并吸顶星期表头", /\.is-phone \.schedule-body\s*\{[^}]*height:\s*var\(--thuinfo-sched-h/.test(css) && /\.is-phone \.schedule-day-head\s*\{[^}]*position:\s*sticky !important/.test(css));
ok("移动端底栏最左为首页、最右为设置", css.includes('> .ex-tb-home-mark::after') && css.includes('content: "首页"') && css.includes('button:not(.ex-tb-home-mark)::before') && css.includes('content: "设置"'));
ok("设置标签用 ::before，不占用宿主 .og-btn::after 状态层", !css.includes('button:not(.ex-tb-home-mark)::after'));
ok("移动端底栏中间只保留 3 个快捷入口（data-thuinfo-slot=off 隐藏其余）", css.includes('.oneshot > .oneshot-button[data-thuinfo-slot="off"]') && css.includes('.oneshot-slots > .oneshot-button[data-thuinfo-slot="off"]') && /\[data-thuinfo-slot="1"\]\s*\{[^}]*grid-column:\s*2 !important/.test(css) && /\[data-thuinfo-slot="2"\]\s*\{[^}]*grid-column:\s*3 !important/.test(css) && /\[data-thuinfo-slot="3"\]\s*\{[^}]*grid-column:\s*4 !important/.test(css));
ok("未同步设置时回退到宿主 OneShot 第 2/3/4 项", css.includes('.oneshot > .oneshot-button:not([data-thuinfo-slot]):nth-child(1)') && css.includes('.oneshot > .oneshot-button:not([data-thuinfo-slot]):nth-child(5)') && css.includes('.oneshot-slots > .oneshot-button:not([data-thuinfo-slot]):nth-child(5)'));
ok("移动端隐藏顶栏占位并让内容上移", /\.is-phone \.explorer-shell:not\(\.is-simple\) > \.explorer-topbar\s*\{[^}]*height:\s*0 !important/.test(css) && /\.is-phone \.explorer-shell:not\(\.is-simple\) > \.explorer-content\s*\{[^}]*padding-top:\s*calc\(var\(--og-safe-top/.test(css));
ok("移动端分段导航条单行横滑且选中态实心紫", css.includes(".og-tabs.og-tabs--segmented") && css.includes("flex-wrap: nowrap !important") && css.includes("> .og-tabs-indicator") && css.includes("background: var(--accent) !important"));
ok("其他页面使用 info 式无描边白卡（12px 圆角）", css.includes(".explorer-panel:not(.is-home-canvas) .og-surface.og-card") && css.includes("border-color: transparent !important") && css.includes("border-radius: 12px !important"));
ok("信息/生活页隐藏灰色滚动指示条", css.includes(".seg-ov .seg-indi") && /\.seg-ov \.seg-indi\s*\{[^}]*display:\s*none !important/.test(css));
ok("表格表头去灰底改为轻量列头", css.includes(".data-table th") && css.includes("background: transparent !important"));
ok("待办页作业轮播拉平为 info 式倒计时列表", css.includes('.explorer-panel[data-tab-page="tasks"] .tasks-flow-wrap') && css.includes(".hw-card::before") && css.includes("WebkitMaskImage" === "x" ? "x" : "-webkit-mask-image: none !important"));
ok("所有布局重排规则都限定在主题作用域内", rules.every(([, sel]) => sel.split(",").every((p) => p.trim().startsWith(SCOPE))));


/* ── 移动端滑周手势守卫（默认导出 activate） ── */
const pluginNS = await import("./plugin.js");
ok("导出手势守卫激活函数", typeof pluginNS.default === "function");
const added = [];
globalThis.window = { addEventListener: (t, fn, o) => added.push({ t, fn, capture: !!(o === true || (o && o.capture)) }), removeEventListener() {} };
const classSet = new Set(["is-phone"]);
globalThis.requestAnimationFrame = (fn) => { fn(); return 1; };
globalThis.cancelAnimationFrame = () => {};
globalThis.MutationObserver = class { observe() {} disconnect() {} };
globalThis.localStorage = { getItem: () => null };
globalThis.location = { hash: "" };
globalThis.getComputedStyle = () => ({ getPropertyValue: () => "" });
globalThis.document = { documentElement: { classList: { contains: (c) => classSet.has(c) } }, querySelector: () => null, querySelectorAll: () => [], body: {} };
const handle = pluginNS.default();
ok("手势守卫返回 dispose", handle && typeof handle.dispose === "function");
const wheelL = added.find((l) => l.t === "wheel" && l.capture);
ok("注册了捕获阶段的 wheel 监听", !!wheelL);
const fakeEvt = (over = {}) => { const s = { prevented: false, stopped: false, deltaX: 0, deltaY: 0, target: { closest: (sel) => (sel === ".schedule-timeline" ? {} : null) }, preventDefault() { s.prevented = true; }, stopImmediatePropagation() { s.stopped = true; }, ...over }; return s; };
const vEvt = fakeEvt({ deltaY: 80 });
if (wheelL) wheelL.fn(vEvt);
ok("移动端纵向滚轮被拦截（不翻周，且不阻止原生滚动）", vEvt.stopped && !vEvt.prevented);
classSet.delete("is-phone");
const dEvt = fakeEvt({ deltaY: 80 });
if (wheelL) wheelL.fn(dEvt);
ok("桌面端纵向滚轮不拦截（保持原行为）", !dEvt.prevented && !dEvt.stopped);
handle && handle.dispose();
delete globalThis.window; delete globalThis.document; delete globalThis.requestAnimationFrame; delete globalThis.cancelAnimationFrame; delete globalThis.MutationObserver; delete globalThis.localStorage; delete globalThis.location; delete globalThis.getComputedStyle;

console.log(`\n结果：${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);

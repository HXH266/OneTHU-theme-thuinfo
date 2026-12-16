# THUInfo 主题（OneTHU 主题插件）

> 对齐清华信息助手 **THUInfo**（[thu-info-community/thu-info-app](https://github.com/thu-info-community/thu-info-app)）的自动明暗主题：单插件、零权限，安装即用。

配色逐项取自 `apps/thu-info-app/src/assets/colors/light.ts` 与 `dark.ts`。本插件**不使用 THUInfo 的图标 / logo 素材**：OneTHU 自有的 `(One THU)` 品牌字标与线性图标全部保留，并按 info 风格统一着色（主题紫，底栏选中态填充主题紫）。

## 特性

- **THUInfo 配色**：品牌紫 `#8B55E4`（`themePurple`）、主色 `#671E7F`、页面底 `#F6F6F6`、纯白卡片、`12px` 圆角、系统字体栈。
- **OneTHU 图标 info 化**：保留 OneTHU 自有图标与 `(One THU)` 品牌字标，不引入 THUInfo 图标素材；字标染成主题紫，底栏选中项图标填充主题紫（描边保持深色，参考 info 的选中填充效果）。
- **自动明暗（单插件双配色）**：同一个主题 id（`onethu.theme.thuinfo`）在系统深色模式下通过 `@media (prefers-color-scheme: dark)` 切换为 THUInfo 暗色调色板（`#000000` 页面底 / `#222222` 卡片 / `#CCCCCC` 正文），无需安装亮色、暗色两个插件。
  > 说明：当前 OneTHU 插件加载器一个插件只稳定保留一个主题 id，因此采用「单主题 + `prefers-color-scheme`」实现自动亮 / 暗，而不是同一插件声明两个可选主题。
- **首页（完整模式）**：重排为 THUInfo 式居中卡片流 —— 顶部是 OneTHU 品牌的紫调渐变卡头：左侧 `(One THU)` 字标（主题紫，沿用宿主 `.brand-logo` 排版），右侧为等宽眉题 `ONETHU`、品牌语「清华万物 在此汇集」与渐变短线，角落带淡紫圆环装饰；常用功能 5 列宫格；「日程概览 + 倒计时提醒」合并为一张卡片（紫色标题、4px 课程彩条、16px 粗体课名、右侧等宽时间 / 截止日期）；通知公告列表；收起时钟、问候语、天气、空状态等干扰卡片；不显示校园卡余额。
- **日程页（课表）**：THUInfo 风格 —— 去掉竖向列线、今日列底色、半小时线与当前时刻红线，只保留整点浅横线；课块为 4px 圆角纯色块 + 白色粗体课名 + 小号地点（保留左右列间留白）。
  - 移动端可上下滚动看全天；**整段没课的时间自动压缩成一条浅横线**（插件 JS 按当前周所有课块计算空白区间并注入浅横线，有课区间保持比例）。
  - 移动端翻周只响应**左右滑**（触屏横滑、横向滚轮、鼠标横向拖动），上下滑 / 纵向滚轮只滚动课表，不翻周。
- **移动端底栏**：贴底标签栏为「首页 + 中间三个快捷入口 + 设置」；中间三项可在「插件 → THUInfo 主题 → 设置」里分别选择（默认：全部作业 / 班级 / 课表；可选全部作业 / 班级 / 课表 / 学习 / 寻迹；若所选入口不在当前 OneShot 五项中则沿用该位置原入口），自动隐藏首尾两项；选中项图标**填充主题紫**（描边保持深色）且文案紫加粗，未选中为黑色 / 灰色线稿；顶栏不再占位；去掉「标签页」与 OneGO! 底部按钮；OH 搜索胶囊收为一条平铺搜索条；分段筛选导航条单行横向滑动。
- **其他页面 info 化**：学习 / 待办 / 信息 / 生活 / 全部作业等页面统一 info 式白卡（无描边、无投影、12px 圆角）；待办页作业轮播改成与首页一致的倒计时列表（彩条 + 作业名 / 课程 + 右侧等宽截止时间）；表格表头去灰底改为轻量列头；移动端隐藏分段条下方的灰色滚动指示条，设置面板选中标签改为实心主题紫。
- **桌面端**：保持 OneTHU 原有底栏与交互不变。

## 安装与启用

- **插件市场**：收录后在 OneTHU「插件 → 插件市场」搜索「THUInfo 主题」安装。
- **GitHub 仓库直装**：插件页 → 安装插件 → GitHub 仓库，输入 `用户名/OneTHU-theme-thuinfo`。
- **粘贴安装**：复制 `plugin.js` 全文粘贴到「插件 → 安装插件 → 粘贴 JS 模块」。
- 启用：设置 → 外观（或插件页主题区）选择「THUInfo 主题」。系统切换深色模式时自动跟随为暗色外观。

权限：`permissions: []`（零权限）。插件不联网、不访问存储、不收集任何数据；附带的 `activate` 仅在首页顶部注入 OneTHU 自有字标，并在移动端（`html.is-phone`）做手势守卫 / 底栏选中态 / 空白时段压缩，全部在宿主现有插件机制内运行，不改动宿主代码。

## 文件

- `plugin.js`：插件本体（`manifest` + `theme` + 默认导出 `activate`，单文件 ES 模块）
- `manifest.json`：与模块内 `manifest` 一致的清单（文件夹 / 压缩包导入用）
- `test.mjs`：离线自检（`node test.mjs`，464 项断言：清单、令牌白名单、light.ts 原值保真、自动暗色覆盖、对比度、不使用 info 图标素材、CSS 作用域、手势守卫）
- `MARKET-ENTRY.json`：OneTHU-Market `registry.json` 待追加条目模板
- `package.json`、`LICENSE`（MIT）

## 提交到 OneTHU 官方插件市场

1. 在 GitHub 新建公开仓库（建议名 `OneTHU-theme-thuinfo`），把本目录内容推到默认分支；确认根目录存在 `plugin.js`。
2. 把 `MARKET-ENTRY.json` 里的 `repo`（示例为 `HXH266/OneTHU-theme-thuinfo`）和 `author` 改成实际仓库地址与作者名。
3. Fork [smartThise/OneTHU-Market](https://github.com/smartThise/OneTHU-Market)，把条目追加到 `registry.json` 的 `plugins` 数组：

   ```json
   {
     "id": "onethu.theme.thuinfo",
     "name": "THUInfo 主题",
     "version": "2.0.0",
     "author": "HXH266",
     "description": "对齐清华信息助手 THUInfo（thu-info-app）的自动明暗主题……",
     "repo": "HXH266/OneTHU-theme-thuinfo",
     "entry": "plugin.js",
     "tags": ["主题", "配色", "THUInfo", "清华信息助手", "自动暗色"]
   }
   ```

4. 提交 Pull Request。人工审查要点：仓库可访问、`plugin.js` 可拉取可解析、`manifest` 的 `id / name / version` 与条目一致、权限与功能匹配（本插件零权限）、无混淆 / 远程动态拼装 / 凭据收集。
5. 合并即收录；OneTHU 客户端刷新或等待缓存过期（5 分钟）后可见。后续发布新版本只需更新插件仓库，无需再次提交市场仓库（版本号实时读取插件仓库的 `manifest`）。

## 边界与致谢

- 配色数值来自 [thu-info-app](https://github.com/thu-info-community/thu-info-app)；未使用其图标 / logo 素材，界面图标与品牌字标均为 OneTHU 自有。本插件为社区主题复刻，与 THUInfo 官方无关。
- 首页 / 日程页 / 移动端样式依赖 OneTHU 现阶段的 `.home-free`、`.schedule-*`、`.oneshot-*` 等内部结构；宿主未来大改 DOM 时可能需要同步微调 CSS。
- 本插件原创代码以 MIT 许可发布（见 [LICENSE](./LICENSE)）。

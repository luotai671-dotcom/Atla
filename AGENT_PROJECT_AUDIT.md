# AGENT_PROJECT_AUDIT.md — 机场 Atlas 项目初始审计与差异化基线

- **项目名称**：机场 Atlas（JICHANG ATLAS）
- **主域名**：`https://jichangatlas.shop`
- **审计时间**：2026-12-17
- **审计结论**：全新空白工程目录（无历史遗留代码、无冲突模板、无历史 Git 记录），完全按第一阶段全新架构重建。

---

## 一、环境与仓库扫描结果

| 检查项 | 扫描结果 | 说明 |
| --- | --- | --- |
| 工作区路径 | `c:\Users\ASUS\Desktop\12.11 机场 Atlas` | 起始文件数为 0，纯净目录 |
| Git 状态 | 初始无 `.git` 目录 | 已执行 `git init` 建立全新可控版本库 |
| 运行时环境 | Node `v24.20.0` / npm `11.19.0` | 满足 Astro 5 + TypeScript + Pagefind 构建要求 |
| 包管理器 | `npm` 可用（`pnpm` 未安装） | 统一使用 `npm` 进行依赖管理与脚本执行 |
| 本地验证浏览器 | Microsoft Edge 可用 | 可用于无头浏览器桌面端与移动端真实渲染验收 |
| 历史邀请码 / 推广数据 | 目录下无历史数据文件 | 新建 `src/data/brands.ts` 时通过可空受保护字段隔离 |

---

## 二、数据保护与安全边界设计

1. **真实数据与推广链接保护**：
   - 在 `src/data/brands.ts` 中显式预留受保护字段：`affiliateUrl: string | null`、`inviteCode: string | null`。
   - 第一阶段严格设置为 `null`，绝不伪造、猜测或篡改任何推广链接或邀请码；前台所有品牌交互跳转至站内档案页 `/brands/[slug]/` 与评测页 `/reviews/[reviewSlug]/`。
2. **新旧架构隔离**：
   - 采用全新的 `Astro 5 + TypeScript + MDX + Pagefind` 静态门户架构，不存在任何旧模板耦合文件。
3. **搜索引擎索引与前台隐藏规范**：
   - 通过 `@astrojs/sitemap` 与 `public/robots.txt` 生成标准 `sitemap-index.xml`，同时严格禁止在页脚或任何前台页面暴露 Sitemap 链接入口。

---

## 三、《标题差异化清单》（对照历史品牌基线）

依据永久规范《博客搭建永久规范（规范一至三）》，下表核对 **机场 Atlas** 与历史基线品牌（机场 Scope、机场 Lens、机场 Pilot）在视觉、左侧导航、顶部架构与标题体系上的全面差异：

### 1. 视觉体系差异

| 维度 | 历史基线（机场 Scope · 森林编辑室） | 新建品牌（机场 Atlas · 现代科技图鉴杂志） |
| --- | --- | --- |
| 页面主背景 | `#F1EFE7`（暖米灰） | `#F7F9FC`（清透实验室浅灰蓝） |
| 侧边导航背景 | `#202B27`（森林墨绿） | `#FFFFFF`（明亮图鉴白 + 极细经纬线描边 `#E4EAF1`） |
| 主品牌色 | `#477A68`（苔藓绿） | `#2878C8`（主品牌蓝）+ `#173B63`（深海蓝） |
| 辅助强调体系 | 单一香槟铜 `#B77A4D` | 多彩栏目色系：绿 `#159B83`、橙 `#F28C45`、紫 `#8068D9`、珊瑚红 `#EF6B65`、黄 `#F3C75B` |
| 品牌图形隐喻 | 森林观察站 / 望远镜 | 全球经纬图鉴、罗盘航线、测速雷达仪表 |

### 2. 左侧边栏与导航标题差异对照

| 历史基线（机场 Scope 4 组 22 项，禁止复用） | 机场 Atlas 全新左侧图鉴导航（4 组 15 项） | 对应路由 |
| --- | --- | --- |
| **核心观测**：网站首页、机场推荐、23家机场档案、机场测评、机场价格对比、机场购买指南 | **图鉴总览与榜单**：门户总览、综合实力榜、品牌图鉴库、多维横向对比 | `/`, `/rankings/`, `/brands/`, `/compare/` |
| **专线与网络技术**：IEPL 专线技术、IPLC 专线技术、VLESS 与 Reality、线路速度与稳定性、网络知识、网络故障排查 | **高性价比与特惠图谱**：免费试用图谱、高性价比推荐、一元试错专题、闪电鼠主推档案 | `/free/`, `/budget/`, `/one-yuan/`, `/brands/shandianshu/` |
| **索引与工具**：热门搜索、最新文章、AI 工具大全 | **实测与深度研究**：长周期深度评测、测速实验室、避坑与风险预警 | `/reviews/`, `/speedlab/`, `/risk-alerts/` |
| **全平台软件教程**：软件教程、Windows 教程、macOS 教程、Linux 教程、iOS 教程、Android 教程、iPadOS 教程 | **线路技术与指南**：客户端上手教程、网络传输架构、术语知识百科、高频问题解答 | `/tutorials/`, `/tech/`, `/wiki/`, `/faq/` |

### 3. 顶部一级导航（10 项门户架构 + Mega Menu）

`首页` · `机场排行榜` · `免费机场` · `便宜机场` · `机场评测` · `品牌数据库` · `使用教程` · `网络技术` · `测速实验室` · `知识百科`

---

## 四、第一阶段技术骨架规划

- **框架**：Astro 5（Static SSG）+ TypeScript（Strict）+ MDX + `@astrojs/sitemap` + Pagefind 全文索引
- **目录结构**：`src/components/{layout,brand,review,content,ui}/`、`src/content/{reviews,tutorials,tech,wiki}/`、`src/data/`、`src/layouts/`、`src/pages/`、`src/styles/`、`src/utils/`、`scripts/`
- **统一组件系统**：`Header`、`Footer`、`MegaMenu`、`MobileMenu`、`Sidebar`、`Breadcrumb`、`ArticleLayout`、`ReviewLayout`、`CategoryLayout`、`BrandCard`、`RankingTable`、`SearchBox`、`FAQ`、`ArticleTOC` 等全部可复用组件。
- **内容边界控制**：第一阶段仅建设 8 篇核心种子 MDX 文档（2 篇评测 + 2 篇教程 + 2 篇技术 + 2 篇百科），确保所有栏目有真实正文支撑且绝不提前批量铺量。

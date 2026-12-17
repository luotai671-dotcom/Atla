# AGENT_DIRECT_LINK_REPORT.md — 机场 Atlas 取消推广中转页改为官网直达验收报告

- **项目名称**：机场 Atlas（JICHANG ATLAS）
- **正式域名**：`https://jichangatlas.shop`
- **完成时间**：2026-12-18 00:42 (+08:00)
- **改造目标**：彻底删除 `/go/[slug]` 外部跳转中转确认页面，将全站全部 23 个品牌的 CTA 按钮、卡片、排行榜、对比矩阵、评测文档、工具组件统一改为从 `src/data/services.json` 读取原始 `homepage` 字段直接新标签页打开官网（保留完整域名、路径、Hash 与大小写 `?code=` 邀请码），并在页面内及页脚保留简洁合规推广披露。

---

## 一、架构清理与改动清单

1. **彻底删除中转路由**：
   - 删除 `src/pages/go/[slug].astro` 及 `src/pages/go/` 目录，构建产物中 `dist/go` 不复存在（`dist/go exists: false`）。
   - 更新 `public/robots.txt`（及同步产物 `robots.txt`），移除已废弃的 `Disallow: /go/`。
2. **统一官网直达 CTA 与披露常量**：
   - 新增 `AFFILIATE_DISCLOSURE` 于 `src/data/site.ts`（`本站部分链接包含推广关系，用户通过相关链接注册可能为本站带来佣金。本站与所推荐品牌保持独立编辑评价。`）。
   - 新建 `src/components/brand/BrandDirectLink.astro`，供 MDX 评测文档直接调用，零硬编码推广 URL。
   - 更新全站 CTA 与展示组件：`AffiliateLinkButton.astro`（移除 `useGoRoute` 参数，默认按钮文案为 `立即访问官网`）、`BrandCard.astro`、`RankingTable.astro`、`CompareMatrix.astro`、`BudgetSelector.astro`、`AirportFilter.astro`、`BrandCompareTool.astro`、`BrandSpecsTable.astro`、`ReviewLayout.astro`、`Footer.astro`、`src/pages/index.astro`、`src/pages/brands/[slug].astro`。
   - 批量更新全部 `23` 篇品牌深度评测（`src/content/reviews/*-review.mdx`），改用 `<BrandDirectLink id="<slug>" />` 直达官网，取消 `/go/<slug>/` 链接引用。
   - 所有推广链接统一携带：`target="_blank" rel="nofollow sponsored noopener noreferrer"` 与 `data-affiliate-id="<slug>"`。
3. **默认规则固化**：
   - 代码层面已不存在 `/go/` 路由与 `useGoRoute` 开关；后续新增任何机场品牌时，仅需维护 `src/data/services.json` 的 `homepage` 字段，所有列表、卡片、评测页及决策工具均默认直接跳转官网，不再生成离站确认页。

---

## 二、23 家品牌官网直达与邀请码逐一核验表

以下命令扫描构建产物 `dist/rankings/index.html`、`dist/brands/<id>/index.html` 与 `dist/reviews/<id>-review/index.html`，实测结果全部匹配 `src/data/services.json` 原样字符串：

| 固定排名 | 品牌名称 | ID | 原样直接跳转官网 URL（含 Hash 与参数） | 邀请码 | 排行榜 | 品牌页 | 评测页 | 状态 |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| #1 | 闪电鼠（主推） | `shandianshu` | `https://chenpin.shandianshuaff.com/#/?code=m28TvPVX` | `m28TvPVX` | PASS | PASS | PASS | 直达无中转 |
| #2 | 大佬云 | `dalaoyun` | `https://chenpin01.dalaoyunaff.com/#/?code=GQ6CL6Km` | `GQ6CL6Km` | PASS | PASS | PASS | 直达无中转 |
| #3 | 神行加速 | `shenxingjiasu` | `https://chenpingan01.shenxingaff.com/#/?code=RZ48f9wP` | `RZ48f9wP` | PASS | PASS | PASS | 直达无中转 |
| #4 | 榴莲云 | `liulianyun` | `https://chenpingan.liulianyunaff.com/#/?code=7pdjs9zt` | `7pdjs9zt` | PASS | PASS | PASS | 直达无中转 |
| #5 | 环球梯 | `huanqiuti` | `https://chenpingan01.huanqiutiaff.com/#/?code=FGCcYdFo` | `FGCcYdFo` | PASS | PASS | PASS | 直达无中转 |
| #6 | 云界线 | `yunjiexian` | `https://chenpinga.yunjiexianaff.com/#/?code=rTCMGvQT` | `rTCMGvQT` | PASS | PASS | PASS | 直达无中转 |
| #7 | 极连云 | `jilianyun` | `https://haozevpn.jlyvipaff.com/#/?code=6h2TMD5b` | `6h2TMD5b` | PASS | PASS | PASS | 直达无中转 |
| #8 | 隐形人 | `yinxingren` | `https://lw.invisibleaff.com/#/?code=8msgQBgl` | `8msgQBgl` | PASS | PASS | PASS | 直达无中转 |
| #9 | 星岛梦 | `xingdaomeng` | `https://rweqr.xdmttt4.click/#/?code=lSVhHFnY` | `lSVhHFnY` | PASS | PASS | PASS | 直达无中转 |
| #10 | 鲲鹏加速 | `kunpengjiasu` | `https://kunpengjiasu.com/#/register?code=oBWoiCcv` | `oBWoiCcv` | PASS | PASS | PASS | 直达无中转 |
| #11 | 二猫云 | `ermaoyun` | `https://server.ermaotztz3.homes/#/?code=Vf45aB7S` | `Vf45aB7S` | PASS | PASS | PASS | 直达无中转 |
| #12 | 闪跃 | `shanyue` | `https://koolykh88.flashleapaff.com/#/?code=vIqdvntr` | `vIqdvntr` | PASS | PASS | PASS | 直达无中转 |
| #13 | 光年梯 | `guangnianti` | `https://gnt001.gntvipaff.cc/#/?code=rN3ybxa7` | `rN3ybxa7` | PASS | PASS | PASS | 直达无中转 |
| #14 | 边缘节点 | `bianyuanjiedian` | `https://wep.edgenovaaff.com/#/?code=papME7sh` | `papME7sh` | PASS | PASS | PASS | 直达无中转 |
| #15 | 暮光加速 | `muguangjiasu` | `https://njn.twilightaff.com/#/?code=AwUDlUfF` | `AwUDlUfF` | PASS | PASS | PASS | 直达无中转 |
| #16 | 梯子云 | `tiziyun` | `https://hz.ladderaff.com/#/?code=F0toRraB` | `F0toRraB` | PASS | PASS | PASS | 直达无中转 |
| #17 | 瞬云 | `shunyun` | `https://ddd.jichang.best/#/register?code=weN73kGq` | `weN73kGq` | PASS | PASS | PASS | 直达无中转 |
| #18 | 浪网 | `langwang` | `https://sa.wavenetaff.com/#/?code=SYKgKyc7` | `SYKgKyc7` | PASS | PASS | PASS | 直达无中转 |
| #19 | 云图 | `yuntu` | `https://super.ytjcok.org/#/register?code=BKvuyYJI` | `BKvuyYJI` | PASS | PASS | PASS | 直达无中转 |
| #20 | 灵动云 | `lingdongyun` | `https://xv.lingdongaff.com/#/?code=o90hdEVFl` | `o90hdEVFl` | PASS | PASS | PASS | 直达无中转 |
| #21 | 光速云 | `guangsuyun` | `https://hu8jnfv.gsyvipaff.com/#/?code=vELLETdq` | `vELLETdq` | PASS | PASS | PASS | 直达无中转 |
| #22 | 速界 | `sujie` | `https://pygllc.speedworldaff.cc/#/?code=ll8LjYBJ` | `ll8LjYBJ` | PASS | PASS | PASS | 直达无中转 |
| #23 | 飞V | `feiv` | `https://xz.flyvaff.com/#/?code=MfoDYZhb` | `MfoDYZhb` | PASS | PASS | PASS | 直达无中转 |

- **闪电鼠特别核验**：主推卡片、排行榜、品牌页与评测页的直达链接均实测为 `https://chenpin.shandianshuaff.com/#/?code=m28TvPVX`，邀请码 `m28TvPVX` 大小写完整保留；根目录预览入口 `index.html` 中同样精确匹配且 `/go/` 出现次数为 `0`。

---

## 三、全站构建、静态验收与浏览器实测结果

| 验收项 | 实测输出摘要 | 结论 |
| :--- | :--- | :---: |
| 残余 `/go/` 扫描 (`src/` & `public/`) | `Residual hits in src/ and public/: 0`；`dist/go exists: false` | **PASS** |
| `npm run check` | `Result (90 files): 0 errors, 0 warnings, 0 hints` | **PASS** |
| `npm run build` | `425 page(s) built in 8.93s`；Pagefind `v1.6.0` 索引 `424` 页（`41,696` 词）；`SYNC-ROOT-ENTRY PASSED` | **PASS** |
| `node scripts/validate-brands.ts --strict-source` | `23/23` 原样品牌字段检验通过（`homepage=23/23`、`priceStart=23/23`、`coupon=16/23`） | **PASS** |
| `npm run validate:ranking` | 固定种子 `jichang-atlas-stage02-seed-20261217`、顺序与 HTML 行顺序一致 | **PASS** |
| `npm run validate:content` | `101 MDX articles verified (guides=38, reviews=23, tech=16, tutorials=12, wiki=12)`，`max pairwise similarity=8.15%` | **PASS** |
| `npm run validate:links` | `425` 个 HTML 扫描完成，`0` 个 `/go/` 中转页，`23/23` 品牌均有直达外链，`0` 断链，`308` 个推广锚点全带规范 `rel` 与 `target="_blank"` | **PASS** |
| `npm run validate:sitemap` | 唯一 `/sitemap.xml` 收录 `424` 条规范索引 URL，`0` 子地图，`0` `noindex/404/go` URL，`0` 前台暴露链接 | **PASS** |
| `npm run validate:seo` | `425` 个 HTML 全过 Title/Desc/Canonical/OG/Twitter、`robots.txt`、`llms.txt`、`llms-full.txt` 与 8 类 Schema，`0` 虚构评分 | **PASS** |
| `npm run verify` | `425 HTML files`、`73 required routes`、`0` 断链、`0` 暴露 sitemap 链接 | **PASS** |
| `npm run verify:runtime` | `38 endpoints 200 OK`；Edge 无头桌面 `1440×900` 与移动 `390×844` 各 `12` 条路由 `0` 溢出 `0` JS 异常；实测首页 `goLinkCount: 0`、闪电鼠 `href="https://chenpin.shandianshuaff.com/#/?code=m28TvPVX"`、`target="_blank"`、`rel="nofollow sponsored noopener noreferrer"` | **PASS** |

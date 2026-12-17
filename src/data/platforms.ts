export interface OsPlatformGuide {
  slug: 'windows' | 'macos' | 'linux' | 'ios' | 'android' | 'ipados';
  name: string;
  headline: string;
  description: string;
  primaryKeyword: string;
  clientMatchName: string;
  steps: Array<{ title: string; detail: string }>;
  tips: string[];
  faq: Array<{ question: string; answer: string }>;
}

export const OS_PLATFORMS: OsPlatformGuide[] = [
  {
    slug: 'windows',
    name: 'Windows',
    headline: 'Windows 代理客户端安装、系统代理与 TUN 虚拟网卡手册',
    description: '覆盖 Windows 10/11 (x64 & ARM64) 主流客户端选择（Clash Verge Rev、FlClash、v2rayN）、WebView2/.NET 运行库依赖与常见端口冲突处理。',
    primaryKeyword: 'Windows机场使用教程',
    clientMatchName: 'Windows',
    steps: [
      { title: '1. 从官方开源仓库获取安装包', detail: '优先下载 Clash Verge Rev、FlClash 或 v2rayN，务必核对 GitHub 官方 Releases 地址，切勿运行不明第三方打包版。' },
      { title: '2. 补齐桌面运行库与安全白名单', detail: 'Clash Verge Rev 需 Microsoft Edge WebView2 Runtime；v2rayN 需 .NET 8 Runtime。若杀毒软件误报核心进程，请先核验包哈希后再加入排除目录。' },
      { title: '3. 导入机场订阅并切换 Rule 分流模式', detail: '复制订阅地址至软件配置页更新，保持默认的 Rule（规则分流）模式，保证国内直连满速、海外走专线节点。' },
      { title: '4. 按需启用系统代理或 TUN 服务模式', detail: '纯网页浏览打开系统代理即可；开发终端（Git/CLI）及 AI 编辑器需在设置中安装 Service Mode 后开启 TUN 模式。' },
    ],
    tips: [
      'Windows 双系统用户若遭遇全部节点超时，优先点击桌面右下角时间同步北京时间。',
      '非正常退出或强杀进程后若断网，检查“设置 → 网络和 Internet → 代理”并关闭残留系统代理。',
      '切勿同时开启游戏加速器与代理软件的虚拟网卡，避免路由表抢占冲突。',
    ],
    faq: [
      { question: 'Windows 选 Clash Verge Rev 还是 v2rayN？', answer: '追求现代化图形规则管理与 Mihomo 内核体验选 Clash Verge Rev 或 FlClash；需要轻量单文件多内核调度与详细节点测试工具可选 v2rayN。' },
      { question: '为什么开启 TUN 开关灰色或无效？', answer: 'Windows 下新建虚拟网卡需要管理员级系统服务权限，请在软件“设置 → 服务模式”点击安装 Service Mode 后重启应用。' },
      { question: '关闭软件后打不开国内网页怎么办？', answer: '通常是系统代理残留或 Fake-IP DNS 缓存未清除，关闭系统代理并在终端执行 `ipconfig /flushdns` 即可恢复。' },
    ],
  },
  {
    slug: 'macos',
    name: 'macOS',
    headline: 'macOS (Apple Silicon / Intel) 客户端与 Gatekeeper 配置手册',
    description: '适用于 macOS M1–M4 及 Intel 机型的 Clash Verge Rev、FlClash、Stash 与 Mihomo 安装指南、安全隔离处理与终端分流技巧。',
    primaryKeyword: 'macOS机场使用教程',
    clientMatchName: 'macOS',
    steps: [
      { title: '1. 区分芯片架构下载 DMG/PKG', detail: 'Apple Silicon（M 系列芯片）选择 `aarch64 / arm64` 安装包；老款 Intel Mac 选择 `x64 / x86_64`，切勿下错架构。' },
      { title: '2. 处理系统首次打开安全提示', detail: '如 macOS 提示“无法验证开发者”，前往“系统设置 → 隐私与安全性”点击“仍要打开”；部分开源软件还可用官方说明移除隔离扩展属性。' },
      { title: '3. 导入订阅并启用增强/TUN 模式', detail: '导入订阅后切换为 Rule 规则分流。Mac 终端与 Homebrew、Docker 用户推荐开启 TUN（Enhanced Mode）并输入开机密码授权系统网络扩展。' },
      { title: '4. 配合菜单栏快捷切线与自动测速', detail: '在菜单栏图标快速切换不同国家分组，针对 AI 或流媒体服务可在规则策略组单独指定日本/美国节点。' },
    ],
    tips: [
      'Mac 盒盖休眠唤醒后若出现短暂断流，打开客户端刷新核心连接或切换一次节点即可恢复。',
      '同时使用公司内网 VPN 时，建议在配置 `skip-proxy` 与 `tun.route-exclude-address` 中保留公司私有网段。',
    ],
    faq: [
      { question: 'macOS 打开软件弹出“已损坏，移到废纸篓”怎么办？', answer: '在确认下载源自官方 GitHub 仓库的前提下，这是 macOS Gatekeeper 对未公证开源应用的隔离属性所致，可在隐私设置或用官方提供的终端指令解除隔离。' },
      { question: 'iTerm2 / zsh 命令行怎么走代理？', answer: '开启 TUN 模式后终端默认直接接管；若只用系统代理，可在终端执行 `export http_proxy=http://127.0.0.1:7897 https_proxy=http://127.0.0.1:7897`。' },
      { question: 'Mac 上 Stash 和 Clash Verge Rev 怎么选？', answer: 'Clash Verge Rev 免费开源且全桌面端通用；Stash 为 iOS/macOS 生态付费应用，适合希望与 iPhone/iPad 通过 iCloud 同步规则的苹果生态用户。' },
    ],
  },
  {
    slug: 'linux',
    name: 'Linux',
    headline: 'Linux 桌面、无头服务器与 OpenWrt 软路由配置手册',
    description: '涵盖 Ubuntu/Debian/Arch 桌面端（Clash Verge Rev、FlClash、Hiddify）以及服务器/OpenWrt 终端运行的 Mihomo、sing-box 与 OpenClash 指引。',
    primaryKeyword: 'Linux机场使用教程',
    clientMatchName: 'Linux',
    steps: [
      { title: '1. 根据环境选择 GUI 或纯内核 CLI', detail: '带图形界面的 Ubuntu/Fedora 可装 Clash Verge Rev / FlClash AppImage；无桌面服务器或树莓派建议直接运行 Mihomo 或 sing-box 二进制服务。' },
      { title: '2. 配置 systemd 守护与配置文件权限', detail: '将转换后的 `config.yaml` 或 `config.json` 置于 `/etc/mihomo/` 或 `/etc/sing-box/`，配置 systemd 守护确保开机自启与日志可查。' },
      { title: '3. 启用 TUN + auto-route 或环境变量', detail: '容器编译与包管理器建议直接开启内核自带 TUN（配合 `nftables` 自动路由）；若仅临时代理终端，则设置 `HTTP_PROXY` / `ALL_PROXY`。' },
      { title: '4. 对接 Web 控制面板管理节点', detail: '在配置中打开 `external-controller: 127.0.0.1:9090` 并配合本地面板切换节点，安全起见勿向公网裸露控制端口。' },
    ],
    tips: [
      'AppImage 无法双击运行时，先执行 `chmod +x` 赋予可执行权限并检查 FUSE 依赖。',
      'Ubuntu 启用 `systemd-resolved` 的系统若开启 TUN 出现 DNS 死循环，优先核对 53 端口监听冲突。',
    ],
    faq: [
      { question: 'Linux 服务器命令行如何快速拉取包？', answer: '启动内核监听本地混合端口（如 `7897`）后，在当前 Shell 注入 `export https_proxy=http://127.0.0.1:7897`，用完执行 `unset` 即可，安全可控。' },
      { question: 'OpenWrt 软路由推荐哪个插件？', answer: 'OpenWrt 生态主流推荐 OpenClash（基于 Mihomo/Clash Meta 内核）或配合 sing-box 内核包实现家庭局域网统一分流。' },
      { question: '无头环境怎样更新机场订阅？', answer: '可将机场 `subscription-url` 写入 `proxy-providers` 自动拉取间隔，或编写定时 `curl -A "clash-verge"` 拉取并校验 YAML 语法后重启服务。' },
    ],
  },
  {
    slug: 'ios',
    name: 'iOS',
    headline: 'iPhone iOS 客户端（Shadowrocket / Stash / Karing）配置手册',
    description: '详述 iPhone 端通过外区 Apple ID 下载 Shadowrocket（小火箭）、Stash 与 Karing 的规范流程、订阅更新及锁屏保活要点。',
    primaryKeyword: 'iOS机场使用教程',
    clientMatchName: 'iOS',
    steps: [
      { title: '1. 准备合规外区 Apple ID 下载正版应用', detail: '在 App Store 中切换至支持对应应用的海外账号（务必仅在 App Store 内切换登录，切勿在系统“设置”顶部的 iCloud 里登录陌生共享账号以防锁机）。' },
      { title: '2. 核对应用开发者后再安装', detail: '主流推荐 Shadowrocket（轻量全协议性价比高）、Stash（Clash 规则全兼容）、Karing（多内核免转换开源免费）。' },
      { title: '3. 一键导入或手动粘贴订阅链接', detail: '在机场面板复制通用或专用订阅链接，于客户端右上角“+”选择类型 `Subscribe` 粘贴更新；或启用后台自动定时更新。' },
      { title: '4. 启用按需连接并授予 VPN 描述文件权限', detail: '首次连接按系统弹窗点击“允许”并验证面容 ID；建议保持“规则分流”模式防止误耗蜂窝流量与高倍率配额。' },
    ],
    tips: [
      '严禁在手机“设置 → iCloud”登录别人提供的公用 Apple ID，极其容易导致整台设备被远程锁定。',
      'iOS 全局只允许同时存在一个活跃 VPN 隧道；打开公司移动 VPN 时需先关闭代理客户端。',
    ],
    faq: [
      { question: 'Shadowrocket 和 Stash 买哪个更好？', answer: '仅需简洁稳定连外网、支持全主流协议（含 VLESS Reality/Hysteria 2）选 Shadowrocket（约 2.99 美元）；若习惯电脑端 Clash YAML 复杂规则体系且想双端一致则选 Stash。' },
      { question: '有没有免费开源的 iOS 客户端？', answer: 'Karing、Hiddify 与 sing-box 官方均在 App Store 海外区免费提供，功能完整支持现代协议。' },
      { question: '为什么导入订阅后看视频还是提示当前地区不可用？', answer: '检查客户端全局路由模式是否被误置于“直连”或“配置（未覆盖流媒体规则）”，并切换至支持对应地区的节点分组。' },
    ],
  },
  {
    slug: 'android',
    name: 'Android',
    headline: 'Android 安卓手机（FlClash / v2rayNG / Hiddify / Karing）手册',
    description: '介绍 Android 手机端主流开源客户端 APK 官方获取方式、防后台杀进程保活设置、分应用代理与 VLESS/Hysteria 2 支持对比。',
    primaryKeyword: 'Android机场使用教程',
    clientMatchName: 'Android',
    steps: [
      { title: '1. 从 GitHub 或 F-Droid 下载官方 APK', detail: '优先推荐 FlClash、v2rayNG、Hiddify、Karing 或 Clash Meta for Android，均免费开源；下载时匹配手机架构（现代机选 `arm64-v8a`）。' },
      { title: '2. 导入订阅并切换规则分流', detail: '使用机场面板的“一键导入”或复制订阅链接粘贴进软件配置组，更新完成后启用基于 GeoSite/GeoIP 的规则模式。' },
      { title: '3. 设置分应用代理（Per-App Proxy）', detail: '在软件设置中可将国内银行、外卖、高清视频 App 设为绕过代理直连，既节省手机电量和机场流量，又避免银行 App 风控弹窗。' },
      { title: '4. 关闭激进省电策略防止断连', detail: '在手机系统“电池优化”中将客户端设为“无限制/允许后台运行”，避免锁屏几分钟后系统杀死 VPN 服务。' },
    ],
    tips: [
      '部分国产安卓定制系统默认禁止后台自启，需同时在最近任务视图加锁并在应用管理中允许自启动。',
      '不要安装微信群或贴吧流传的无源码“破解版”安装包，防范权限窃取风险。',
    ],
    faq: [
      { question: '安卓手机怎么给电脑开共享热点且带代理？', answer: '部分安卓系统共享热点默认不走 VPN 隧道，需电脑端自行运行桌面客户端，或在支持的安卓软件中开启局域网允许连接并用电脑手动设代理端口。' },
      { question: 'FlClash 和 v2rayNG 推荐哪个？', answer: 'FlClash 界面现代统一（桌面端和手机端一致）且基于 Mihomo 内核；v2rayNG 极致轻巧省电且更新极其迅速，两者均为优选。' },
      { question: '更新订阅提示失败怎么办？', answer: '检查是否忘记先关闭正在连接的失效旧节点，或者机场更新域在当前移动 5G 下需切换备用订阅链接。' },
    ],
  },
  {
    slug: 'ipados',
    name: 'iPadOS',
    headline: 'iPadOS 客户端分屏、Stash / Shadowrocket / Karing 使用手册',
    description: '针对 iPad 生产力与大屏影音场景优化的 iPadOS 代理客户端推荐、分屏/外接键盘快捷键、Safari 与独立应用分流策略指南。',
    primaryKeyword: 'iPadOS机场使用教程',
    clientMatchName: 'iPadOS',
    steps: [
      { title: '1. 复用已购 iPhone 应用无需二次付费', detail: 'Shadowrocket、Stash、Karing 与 sing-box 均采用 iOS/iPadOS 通用授权（Universal Purchase），在 iPad 登录同一购买账号可直接免费重装。' },
      { title: '2. 借助 iCloud 同步电脑端与手机端规则', detail: 'Stash 和 Shadowrocket 支持 iCloud 同步配置文件，iPad 端开机即可与 iPhone 保持同一套分组规则与偏好设定。' },
      { title: '3. 善用场景按需路由与低倍率视频节点', detail: 'iPad 屏幕大、视频默认分辨率常拉到 1080P/4K，在播放长视频时优先选用 `1x` 或低倍率大带宽节点以防流量快速耗尽。' },
      { title: '4. 分屏办公时保持规则分流开启', detail: '左侧用国内办公 App、右侧用海外学术工具时，务必确保处于 Rule 规则模式下，实现内外网零切换无感并行。' },
    ],
    tips: [
      '部分老旧 iPad 机型（运行内存较小）在使用超大规则集时如发生内存闪退，可切换更轻量的精简规则集或关闭冗余分流日志。',
      'iPad 连接台前调度外接显示器时，若遇企业内网域名解析失败，将对应域加入跳过代理列表。',
    ],
    faq: [
      { question: 'iPad 需要单独再买一份 Shadowrocket 吗？', answer: '不需要。只要在 iPad 的 App Store 使用同一购买过该软件的外区 Apple ID 登录，已购项目里可直接免费下载。' },
      { question: 'iPad 看 4K 视频总是突然转圈怎么优化？', answer: '除了切换低延迟专线节点外，在软件里固定选用特定稳定节点而非激进短周期自动切换组，可避免视频缓冲中途换 IP 中断连接。' },
      { question: 'iPad 能不能用免费的通用客户端？', answer: '可以。Karing、Hiddify 与 sing-box 在 iPadOS App Store 外区均免费提供且支持分屏适配。' },
    ],
  },
];

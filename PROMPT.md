# Surge AI 一键配置 Prompt

把下方代码块中的完整提示词直接复制发给具备读写本地文件/执行命令能力的 AI Agent（如 Antigravity、Claude Code、Codex、Cursor），或普通对话 AI 帮你生成可用配置。

> **建议准备**：你的主机场 Surge 订阅链接（可选：中转订阅链接、自建节点信息、Tailscale / Surge Ponte 设备名）。

````markdown
请帮我基于 GitHub 仓库 `OAT233/RuleSets` 中的脱敏模板，为我生成可直接使用的 Surge 配置文件。

## 1. 拉取模板（请先读取以下最新文件）
- 主配置（iOS / 公共策略组 & 规则 & MITM 底座）：
  https://raw.githubusercontent.com/OAT233/RuleSets/main/Profile/SIRN-Stable.conf
- macOS 配置（通过 `#!include SIRN-Stable.conf` 复用策略组、规则与 MITM）：
  https://raw.githubusercontent.com/OAT233/RuleSets/main/Profile/SIRN-Mac.conf
- 可选模块（Telegram 本机 MTProto 代理）：
  https://raw.githubusercontent.com/OAT233/RuleSets/main/Module/MTProto.sgmodule

## 2. 先通过一轮简洁提问收集我的信息（不要猜测或编造链接与密钥）
在开始修改或输出配置前，请一次性向我确认以下问题（我未提供的可选项按“不需要”处理）：
1. **目标设备与输出路径**：
   - 仅 iOS、仅 macOS，还是双端通过 iCloud Drive 共用（`~/Library/Mobile Documents/iCloud~com~nssurge~inc/Documents/`）？
   - 若直接修改本机文件，请先确认配置目录路径（若目录中已有同名 `.conf`，修改前必须先备份）。
2. **机场订阅**：
   - 主订阅链接（填入 `[Proxy Group]` 的 `Nodes`）。
   - 是否有中转订阅链接（填入 `[Proxy Group]` 的 `Relay`）？没有则清理 `Relay` 组及引用。
3. **自建节点（可选）**：
   - 是否有自建 VPS 节点？如果有，请提供协议（VLESS Reality / Snell v6 / Hysteria2 / AnyTLS）、地址、端口、密码/UUID/PSK、SNI 及是否支持 IPv6；若无固定命名习惯，建议统一按 `<地区>-<标识>-<协议缩写>`（如 `XT`/`SN`/`HY`/`AT`）命名。
   - 请我确认哪些自建节点需要加入 `Clean`（Clean IP fallback 组）、`Download`（大带宽/下载组）、`IPv6`（Telegram 等双栈/v6 组）。
4. **可选高级功能**：
   - 是否使用 **Surge Ponte**？（需提供 `[Ponte]` 的 `server-proxy-name` 以及 `Proxy` 中的 `DEVICE:xxx` 设备名）
   - 是否使用 **Tailscale** 集成？（macOS 与 iOS 的节点名及 `[Tailscale Mac]` / `[Tailscale iOS]` 的 `hostname`）
   - 是否需要启用本机 **MTProto 模块**？
   - `http-api` 与 `external-controller-access` 密码是由你自动生成随机强密码，还是由我指定？

## 3. 替换与裁剪规则（严格遵守）
1. **替换全部占位符**：
   - 生成或填入强密码替换 `YOUR_API_PASSWORD`、`YOUR_CONTROLLER_PASSWORD`，并保持仅绑定 `127.0.0.1`（避免暴露在局域网/校园网）。
   - 将 `https://sub.example.com/main?target=Surge` 替换为我的主订阅链接；如有中转订阅，替换 `https://sub.example.com/relay?target=Surge`。
   - 将 `[Proxy]` 中的 `Example-VLESS`、`Example-Snell`、`Example-Snell-Relay`、`Example-Hysteria2`、`Example-AnyTLS` 替换为我的真实节点。
   - 如使用自建 VPS，在 `[Rule]` 自定义规则区取消注释并添加对应 VPS IP 直连规则：`IP-CIDR,<VPS_IP>/32,DIRECT,no-resolve`，避免测速或底层连接回环。
2. **按需裁剪未启用项（避免引用不存在的策略报错）**：
   - **无自建节点**：删除 `Example-*` 节点；从 `Download` 和 `IPv6` 移除 `Example-*` 引用（若 `IPv6` 为空且不用可将 `Telegram` 中的 `IPv6` 一并移除）；`Clean` 若无干净 IP 节点可删除 `Clean` 组并把 `Proxy`、`AI` 首个策略改为地区分组或自选节点。
   - **无中转订阅**：删除 `Relay` 策略组及 `Mainland`、`Download`、`Example-Snell-Relay` 对 `Relay` 的引用。
   - **不用 Surge Ponte**：删除 `[Ponte]` 节以及 `Proxy` 中的 `DEVICE:YOUR_DEVICE`。
   - **不用 Tailscale**：删除 `[Proxy]` 中的 `Tailscale`、`[Tailscale Mac]` / `[Tailscale iOS]` 节，以及 `AI`、`Manual`、`Mainland` 中对 `Tailscale` 的引用。
   - **若启用 MTProto 模块**：随机生成 32 位十六进制 `secret`，并严格保持 `interface = 127.0.0.1`（禁止绑定 `0.0.0.0`）。
3. **禁止破坏的核心结构（必须原样保留）**：
   - `[Rule]` 中自定义规则必须位于所有 IP 规则之前；保留 Apple Music QUIC `REJECT-DROP` 规则，避免国内 CDN UDP 443 卡顿。
   - 严格保持 Sukka RuleSet 的先后顺序与 `extended-matching` 参数（例如 `download.conf` 必须位于 `cdn.conf` 之前）。
   - 保持 `[MITM]` 中的 `ca-passphrase` 与 `ca-p12` 为注释状态，由用户的 Surge 客户端本地生成并信任各自设备证书。
   - 若同时生成 `SIRN-Mac.conf` 与 `SIRN-Stable.conf`，确保 `SIRN-Mac.conf` 中同步了 `[Proxy]`，且 `[Proxy Group]`、`[Rule]`、`[MITM]` 继续使用 `#!include SIRN-Stable.conf`。

## 4. 校验与交付
- 如果你在本地 macOS 环境执行且存在 Surge，务必在修改后运行：
  `/Applications/Surge.app/Contents/Applications/surge-cli --check <配置文件路径>`
  确认所有配置文件均输出 `OK`（若无本地 CLI 环境，请逐条核对 `[Proxy Group]` 与 `[Rule]` 引用的策略名是否存在拼写或断链）。
- 最后向我汇报：生成/修改的文件清单、关键改动说明，以及需要我在 Surge App 中手动确认的事项（如信任新 MITM CA 证书、登录 Tailscale、刷新外部策略组订阅等）。
````

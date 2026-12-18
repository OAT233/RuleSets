# Surge RuleSets & Profiles

自用 Surge 分流规则集、模块与脱敏配置模板，基于 [Sukka RuleSet](https://github.com/SukkaW/Surge) 规则顺序与最佳实践整理。

## AI 一键配置

想直接套用本仓库配置，无需手动逐行修改占位符：

1. 打开 [PROMPT.md](PROMPT.md)（或 [Raw 地址](https://raw.githubusercontent.com/OAT233/RuleSets/main/PROMPT.md)），复制提示词代码块。
2. 发给任意 AI Agent（如 Antigravity、Claude Code、Codex、Cursor）或对话 AI，并按提示提供你的订阅链接与自建节点信息即可自动生成并校验配置。

## 配置模板（已脱敏）

> 所有节点均已精简为按协议命名的模板占位符（`Example-VLESS`、`Example-Snell`、`Example-Snell-Relay`、`Example-Hysteria2`、`Example-AnyTLS` 与 `Tailscale`），不含任何地区/厂商信息；所有 IP、端口、密钥、订阅链接、Ponte 设备名及 MITM CA 证书均已脱敏。

| 文件 | 适用端 | 说明 |
| --- | --- | --- |
| [Profile/SIRN-Stable.conf](Profile/SIRN-Stable.conf) | iOS / 公共底座 | 主配置文件，提供完整的 `[Proxy Group]`（`Core` / `Apps` / `Regions` 分级分类）、`[Rule]`（自定义规则前置 + Sukka RuleSet 严格顺序 + Apple Music QUIC `REJECT-DROP` 修复）与 `[MITM]` 底座 |
| [Profile/SIRN-Mac.conf](Profile/SIRN-Mac.conf) | macOS | Mac 端配置，自带本地控制端口（仅绑定 `127.0.0.1`）、`[Ponte]` 与 `[Tailscale Mac]`，并通过 `#!include SIRN-Stable.conf` 复用公共策略组、规则与 MITM |

## 自维护分流规则

独立整理到 `List/non_ip/` 中，避免主配置文件规则段冗长：

| 规则文件 | 默认策略建议 | 用途 | Raw 链接 |
| --- | --- | --- | --- |
| [List/non_ip/direct.list](List/non_ip/direct.list) | `DIRECT` | 直连补充（NTP 对时、轻小说站点、香港数字银行等） | `https://raw.githubusercontent.com/OAT233/RuleSets/refs/heads/main/List/non_ip/direct.list` |
| [List/non_ip/download.list](List/non_ip/download.list) | `Download` | 大文件下载补充（GitHub Releases 对象存储域名） | `https://raw.githubusercontent.com/OAT233/RuleSets/refs/heads/main/List/non_ip/download.list` |
| [List/non_ip/ai.list](List/non_ip/ai.list) | `AI` | AI 域名补充（Muse AI / Meta AI 等） | `https://raw.githubusercontent.com/OAT233/RuleSets/refs/heads/main/List/non_ip/ai.list` |
| [List/non_ip/bank.list](List/non_ip/bank.list) | `DIRECT` | 香港数字银行域名（已合并至 `direct.list`，保留兼容） | `https://raw.githubusercontent.com/OAT233/RuleSets/refs/heads/main/List/non_ip/bank.list` |

## 自用模块与脚本

- [Module/MTProto.sgmodule](Module/MTProto.sgmodule) — Surge 本机 MTProto 代理模块（已脱敏，默认仅监听 `127.0.0.1:6159`，开启 `ipv6 = true`）
- [Module/DuolingoMax.sgmodule](Module/DuolingoMax.sgmodule) — Duolingo Max 解锁模块，安装后自动对 `duolingo` 相关域名启用 MITM，配套脚本见 [Scripts/duolingo-max.js](Scripts/duolingo-max.js)

### 第三方模块备份

- [Module/SiriLLM.sgmodule](Module/SiriLLM.sgmodule) — **Siri 大模型（Siri LLM）模块备份（已脱敏，不含 API 密钥），原作者为 baby**（上游 `SirilLM/siri-llm`，脚本与完整源码同步维护于自用 Fork [OAT233/siri-llm](https://github.com/OAT233/siri-llm)）。
  - 模块 Raw 地址：`https://raw.githubusercontent.com/OAT233/RuleSets/main/Module/SiriLLM.sgmodule`
  - Fork 模块 / 脚本源：`https://raw.githubusercontent.com/OAT233/siri-llm/main/Siri.LLM.sgmodule`
- [Module/NeteasemusicAd.sgmodule](Module/NeteasemusicAd.sgmodule) / [Scripts/wyyad.js](Scripts/wyyad.js) — **网易云音乐去广告模块与脚本，原作者为 Yu9191**（原仓库 `Yu9191/NeteasemusicAd`）。因原仓库已关闭，特在此备份模块与脚本以确保个人配置长期可用。
  - 模块 Raw 地址：`https://raw.githubusercontent.com/OAT233/RuleSets/main/Module/NeteasemusicAd.sgmodule`
  - 脚本 Raw 地址：`https://raw.githubusercontent.com/OAT233/RuleSets/main/Scripts/wyyad.js`

## 参考与推荐

### Surge 配置文件推荐
- [我有特别的 Surge 配置和使用技巧————Sukka](https://blog.skk.moe/post/i-have-my-unique-surge-setup/)
- [强迫症福音：一份遵循“奥卡姆剃刀”原则的极简配置指南](https://linux.do/t/topic/1506501)
- [深港有喵](https://github.com/Rabbit-Spec/Surge)

### 寻找分流规则
- [BM7](https://github.com/blackmatrix7/ios_rule_script)
- [Sukka](https://github.com/SukkaW/Surge)

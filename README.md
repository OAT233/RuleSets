# For Self Use

### Surge 配置文件推荐
[我有特别的 Surge 配置和使用技巧————Sukka](https://blog.skk.moe/post/i-have-my-unique-surge-setup/)   
[强迫症福音：一份遵循“奥卡姆剃刀”原则的极简配置指南](https://linux.do/t/topic/1506501)     
[深港有喵](https://github.com/Rabbit-Spec/Surge)   


### 寻找分流规则
[BM7](https://github.com/blackmatrix7/ios_rule_script)    
[Sukka](https://github.com/SukkaW/Surge)

### 自用模块
- [Duolingo Max 解锁（Surge）](Module/DuolingoMax.sgmodule) — 模块安装后自动对 `duolingo` 相关域名启用 MITM，脚本见 [Scripts/duolingo-max.js](Scripts/duolingo-max.js)
- [MTProto 代理模块（已脱敏）](Module/MTProto.sgmodule) — 本机 `127.0.0.1:6159` + `ipv6 = true`

### 自维护规则集
- [direct.list](List/non_ip/direct.list) — 直连补充（NTP、轻小说、香港数字银行）
- [download.list](List/non_ip/download.list) — 大文件下载（GitHub Releases）
- [ai.list](List/non_ip/ai.list) — AI 补充（Muse AI / Meta AI）
- [bank.list](List/non_ip/bank.list) — 香港数字银行（已合并至 `direct.list`，保留兼容）

### Surge 配置备份（已脱敏）
> 所有节点均已替换为 `Example-*` 模板占位符，IP、端口、密钥、订阅链接、Ponte 设备名及 MITM CA 证书均已脱敏。
- [SIRN-Stable.conf](Profile/SIRN-Stable.conf) — iPhone 主配置 & 公共策略组/规则/MITM 底座
- [SIRN-Mac.conf](Profile/SIRN-Mac.conf) — macOS 配置（引用 `SIRN-Stable.conf` 策略组与规则）

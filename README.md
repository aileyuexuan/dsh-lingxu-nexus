# 灵枢核心 NEXUS · v2.3.3

[![Release](https://img.shields.io/badge/release-v2.3.3-blue)](https://github.com/aileyuexuan/dsh-lingxu-nexus/releases) [![License](https://img.shields.io/badge/license-NOTICE-orange)](NOTICE.md)

DeepSeek Harness（DSH）的普通插件：在设置页切换五档工作模式、思考策略和运行行为，在「更新」页从本仓库公开的 GitHub Releases 检查、下载、校验并安装新版。

## 在 DSH 里安装

打开 DSH 的 **插件 → 添加插件**，把下面的地址或文件路径粘贴进去，点「安装」。无需令牌，也无需先解压或运行命令行脚本。

| 安装来源 | 粘贴内容 | 说明 |
|---|---|---|
| **在线安装包（推荐）** | `https://raw.githubusercontent.com/aileyuexuan/dsh-lingxu-nexus/main/dist/dsh-lingxu-nexus-2.3.3.tgz` | 公开 HTTPS 直链，DSH 会识别为「压缩包」。 |
| **本地文件** | `D:\你的下载目录\dsh-lingxu-nexus-2.3.3.tgz` | 从[最新正式版](https://github.com/aileyuexuan/dsh-lingxu-nexus/releases/latest)下载后，填该文件的绝对路径。 |
| **GitHub 仓库** | `https://github.com/aileyuexuan/dsh-lingxu-nexus` | 需要本机能访问 GitHub Git 服务；同样由「添加插件」直接识别。 |

安装成功后点「立即启用」（或关闭弹窗后刷新插件列表），侧栏出现「灵枢核心」即可使用。升级到新版本时，可在插件详情中卸载后重新安装，或直接使用已安装版本的「更新」页。

### 支持的 DSH

- **正常桌面／便携版 DSH，启用插件页面即可使用**，不需要定制宿主或改宿主文件。
- 当前实测：**Windows DSH 0.4.1-alpha.1** 的插件安装、启用、设置页与自动更新；设置界面在 DSH Portable Community 1.8.19 的隔离副本也验证过。
- 包声明兼容 `@deepseek-ai/dsh >=0.2.0-rc.1 <0.5.0-0`。更新器和安装工具需要 Node.js ≥ 20（DSH 自带运行时）；直接使用插件中心安装不需要另装环境。

## v2.3.3｜带内输出审核错误的可回滚恢复

- **修复类型识别缺口**：有些上游把输出审核失败放进流的终态错误（例如 `PI_AI_ERROR`），旧守卫只识别抛出的 `CONTENT_REFUSED`，因此会在没有可见正文时直接显示失败。现在可识别这一种失败，并在同一有界预算内重采样。
- **不把半截或错误当成成功**：只有完整结束并通过交付复核的候选才替代原输出；候选空交付或再次以审核错误结束会被丢弃，预算耗尽回放原始流和原错误。无关服务错误、原本已有可见正文或工具调用的情况不触发该类重试。
- **仍是尽力而为**：这不是关闭上游审核，也不能保证换模型或重试必然成功；输入侧拦截、模型确实拒答、账号或参数错误是不同情况。v2.3.2 修复的原始 Bai 资源继续保留并有字节校验。
- **已有安装**：在「更新」页检测到 v2.3.3 后下载并更新，按提示重启 DSH，新会话才会使用新逻辑。

## v2.3.2｜原始 Bai 资源恢复与打包防回归

- **修复实际回归**：此前整合时 `prompts/bai.md` 被误覆盖成一段通用系统说明，导致默认 Bai 模式没有使用原版讲席人格。本版恢复原来的 Bai 提示词，五档引擎、宿主控制与界面保持 v2.3.1。
- **防止再次发错包**：离线测试现在固定核对恢复后提示词资源的 SHA-256 与长度；任何后续构建或发布若再次替换该文件，校验会直接失败。其它提示词文件原本就与来源一致，本版未修改。
- **已有安装**：在「更新」页检测到 v2.3.2 后点「下载并更新」，按提示重启 DSH。更新会校验摘要并备份旧版；重启后新请求才读取恢复后的资源。
- 每个正式版本的 tgz 继续保存在本机、仓库 `dist/` 和 GitHub Releases。完整记录见 [VALIDATION.json](VALIDATION.json)、[UPGRADE-NOTES.md](UPGRADE-NOTES.md) 与[发行页](https://github.com/aileyuexuan/dsh-lingxu-nexus/releases)。

## 更新页

- 顶卡：当前版本、最新状态、「检测更新」；有新版时显示「下载并更新」。
- 自动检查默认开启，周期可选 1／3／6／12／24 小时；自动安装默认关闭，开启后才会自动下载安装。
- 下卡：当前公开正式版的标题、日期、大小、Releases／tgz／SHA256／仓库链接和原始更新说明。
- 更新校验归档大小、SHA-256、`SHA256SUMS.txt` 和包身份；更新前自动备份旧版，保留最近 3 份，校验或替换失败时恢复旧版并保持原安装。新代码重启 DSH 后生效。
- 更新状态在 `<DSH_HOME>/dsh-lingxu-nexus/`；公开仓库的检查和下载不需要账号或访问令牌。

## 遇到安装失败

- 提示 `ERR_PNPM_UNEXPECTED_VIRTUAL_STORE`：这是 DSH 用户配置目录从旧位置复制后留下的 pnpm 缓存路径问题，不是安装包或仓库权限问题。请退出 DSH，在 DSH 自带运行时中用同一版本的 pnpm 为该 profile 重新执行 `pnpm install`，再打开 DSH 安装；不要直接删除其它插件目录。
- 提示连接 GitHub 超时：这是当前网络到 `github.com` 的连通性问题。直接使用上表第一条公开 HTTPS 压缩包直链，不需要经过 Git。

## 维护者

- 源码按 `package.json` 的 `files` 白名单打包；运行 `npm test`、`npm run syntax-check` 做离线校验。
- 新版本使用独立版本号和新的 `dsh-lingxu-nexus-<版本>.tgz`，旧归档不覆盖；本机项目根目录、本仓库 `dist/`、GitHub Releases 三处均保留。
- `scripts/publish-release.mjs` 负责草稿上传、回读摘要和正式发布，发布令牌只由维护者环境或凭据管理器提供；`scripts/sync-github.mjs` 与提交钩子负责把交付提交同步到 `main`。

## 配置与许可

- 运行配置由宿主实例解析，schema 3；新装默认 `enabled=true`、`variant=bai`、`scope=global`、`lowDefault=true`、`autoRecover=true`、`showBadge=true`，技能通道与增强救援默认关闭。
- 许可与随包声明见 [LICENSE](LICENSE)、[NOTICE.md](NOTICE.md) 和 [THIRD-PARTY-MIT-LICENSE.txt](THIRD-PARTY-MIT-LICENSE.txt)；第三方署名保留在「关于」中。

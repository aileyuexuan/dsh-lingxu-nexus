# 灵枢核心 NEXUS · v2.3.1

[![Release](https://img.shields.io/badge/release-v2.3.1-blue)](https://github.com/aileyuexuan/dsh-lingxu-nexus/releases) [![License](https://img.shields.io/badge/license-NOTICE-orange)](NOTICE.md)

DeepSeek Harness（DSH）的普通插件：在设置页切换五档工作模式、思考策略和运行行为，在「更新」页从本仓库公开的 GitHub Releases 检查、下载、校验并安装新版。

## 在 DSH 里安装

打开 DSH 的 **插件 → 添加插件**，把下面的地址或文件路径粘贴进去，点「安装」。无需令牌，也无需先解压或运行命令行脚本。

| 安装来源 | 粘贴内容 | 说明 |
|---|---|---|
| **在线安装包（推荐）** | `https://raw.githubusercontent.com/aileyuexuan/dsh-lingxu-nexus/main/dist/dsh-lingxu-nexus-2.3.1.tgz` | 公开 HTTPS 直链，DSH 会识别为「压缩包」。 |
| **本地文件** | `D:\你的下载目录\dsh-lingxu-nexus-2.3.1.tgz` | 从[最新正式版](https://github.com/aileyuexuan/dsh-lingxu-nexus/releases/latest)下载后，填该文件的绝对路径。 |
| **GitHub 仓库** | `https://github.com/aileyuexuan/dsh-lingxu-nexus` | 需要本机能访问 GitHub Git 服务；同样由「添加插件」直接识别。 |

安装成功后点「立即启用」（或关闭弹窗后刷新插件列表），侧栏出现「灵枢核心」即可使用。升级到新版本时，可在插件详情中卸载后重新安装，或直接使用已安装版本的「更新」页。

### 支持的 DSH

- **正常桌面／便携版 DSH，启用插件页面即可使用**，不需要定制宿主或改宿主文件。
- 当前实测：**Windows DSH 0.4.1-alpha.1** 的插件安装、启用、设置页与自动更新；设置界面在 DSH Portable Community 1.8.19 的隔离副本也验证过。
- 包声明兼容 `@deepseek-ai/dsh >=0.2.0-rc.1 <0.5.0-0`。更新器和安装工具需要 Node.js ≥ 20（DSH 自带运行时）；直接使用插件中心安装不需要另装环境。

## v2.3.1｜真实融合内核与可靠恢复

- **融合的是核心能力，不是安装目录**：本插件把原有的流式续跑/交付守卫内核，与另一套拒答分类、分级恢复、硬约束审计和可回退宿主策略合并到同一个引擎，并叠加灵枢自己的五档模式、Low 档动态控制、交付形态审计和紧凑设置/更新界面。没有把另一版本的整套面板原样装入，也没有把多个便携版的数据目录互相覆盖。
- **流式恢复改为先完成、后提交**：模型输出先暂停保留；候选必须正常结束，并复核为有实质内容的交付，才替换原文并计为“已恢复”。重试开头看似成功、随后报错或只剩空话，都不再计入恢复。
- **失败回放原文**：所有候选耗尽、上游异常或用户取消时，回放完整的第一轮原文；不再把最后一次重试的拒绝开头当成恢复结果。普通输出逐块透传，推理前的安全讨论不会被关键词误判成拒绝，压缩、标题等辅助任务不触发重试。
- **身份和旧记录**：新注入与恢复消息标记为 `plugin:dsh-lingxu-nexus`；旧会话里的历史标记仍可识别，旧配置与回滚备份保留。模型本身是否愿意配合仍由模型和上游策略决定，插件不承诺让每个模型都无条件服从。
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

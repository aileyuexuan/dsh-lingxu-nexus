# 灵枢核心 NEXUS · v2.2.1

[![Release](https://img.shields.io/badge/release-v2.2.1-blue)](https://github.com/aileyuexuan/dsh-lingxu-nexus/releases) [![License](https://img.shields.io/badge/license-NOTICE-orange)](NOTICE.md)

**面向 DeepSeek Harness（DSH）的可配置插件**：在设置页统一切换五档工作模式、思考策略和运行行为；在「更新」页连接本仓库公开的 GitHub Releases，由本机下载、SHA-256 校验、备份、安装并在失败时恢复旧版。发布与自动同步也由独立脚本完成。

> 这是 DSH 插件，不是 DSH 宿主本体。安装、发布与更新脚本需要 Node.js ≥ 20；安装器只修改你明确指定的 `<DSH_HOME>`，不会改动宿主程序。

## 支持的 DSH 宿主

| 宿主 | 状态 | 使用条件 |
|---|---|---|
| Windows DSH 桌面／便携版，启用 Web 插件界面 | **已实测** | 已在 DSH Portable Community 1.8.19 与 DSH 0.4.1 alpha 的隔离便携副本验证设置页、五档模式、宿主状态、更新页、下载校验与升级。 |
| 声明兼容的 `@deepseek-ai/dsh >=0.2.0-rc.1 <0.5.0-0` | 按接口兼容提供 | 宿主需提供 `webServer` 插件路由、React 客户端设置入口，以及 `profiles/<profile>/package.json` 的 `dependencies` 与 `dsh.profile.bundles`。未逐版实测。 |
| Linux／macOS 桌面宿主、纯终端宿主、原生移动端 | 未验证 | 核心脚本是 Node.js ≥ 20；终端宿主没有 Web 设置页，故不提供本版的控制台界面。 |

## v2.2.1｜升级后自动检查不再被旧错误状态阻塞

- 2.2.0 的调度器已修正数值时间戳，但升级前若留下过一次近期的失败状态（例如 `Invalid time value`），旧逻辑仍会把它当成“本周期已检查”，导致升级后自动检查迟迟不运行。2.2.1 只让成功检查进入冷却周期；失败或旧版错误状态不阻塞首次自动检查。
- 后台检查恢复后记录真实成功状态；后续周期仍遵循已选间隔。公开匿名检查、自动安装需显式开启、下载校验、备份和失败回滚不变。
- 已从实际运行的 2.2.0 页面校验公开频道与紧凑布局，并完成真实 2.1.1 → 2.2.0 的界面升级、重启加载、备份保留及匿名检测。2.2.1 重新打包并保留独立 tgz、Git 记录与 GitHub Release。

## v2.2.0｜公开频道与紧凑更新页

- **仓库公开，匿名可用**：`aileyuexuan/dsh-lingxu-nexus` 对外公开。检测更新、读取正式发行说明、下载安装包都不需要 GitHub 登录或访问令牌。
- **更新页只保留常用功能**：顶卡显示当前版本、最新状态、「检测更新」以及发现新版时的「下载并更新」；自动检查默认开启，自动安装默认关闭，检查周期可选 1／3／6／12／24 小时。下卡显示当前正式发行版的标题、发布日期、体积、Releases／tgz／SHA256／仓库链接和可滚动的原始发行说明。
- **发布即触达**：维护者发布新的稳定 GitHub Release 后，已安装用户可手动检测或由后台调度器发现；开启自动安装的用户会下载、校验、备份并更新，重启 DSH 生效。
- **校验与回滚**：只接受本仓库的 HTTPS GitHub Releases 资产；核对资产大小、GitHub SHA-256 摘要、`SHA256SUMS.txt`、归档 SHA-256、包名版本与结构。旧版保留最近 3 份备份；任何校验失败不会替换现有插件，交换失败会恢复旧版。
- **后台调度修复**：调度器传入数值时间戳，检查状态可正常记录最近检查时间、自动安装结果及错误。
- **完整版本线**：根目录、交付仓 `dist/` 与 GitHub Releases 均保留每个正式版本的 tgz；发行记录保存在 [UPGRADE-NOTES.md](UPGRADE-NOTES.md) 与[发行页](https://github.com/aileyuexuan/dsh-lingxu-nexus/releases)。
- 保留：五张单行紧凑模式卡与整卡浅色选中、设置页顶部的实时宿主状态、一键破甲／还原、可折叠并记忆状态的「运行行为」、动态 Low 钉定与可逆恢复。

## 多种链接方式安装

以下方式都使用公开链接，不依赖维护者电脑上的路径。`<DSH_HOME>` 是你自己的 DSH 数据目录占位符（例如便携版的 `…\Home`），`<PROFILE>` 通常为 `desktop`。请先退出正在使用该 profile 的 DSH，并自行备份配置；安装器不会猜测你的目录。

### 方式一｜浏览器或直接下载链接取得正式版

打开[最新正式版](https://github.com/aileyuexuan/dsh-lingxu-nexus/releases/latest)，下载 `dsh-lingxu-nexus-2.2.1.tgz` 与 `SHA256SUMS.txt`。也可以直接使用公开资产链接：

- 安装包：<https://github.com/aileyuexuan/dsh-lingxu-nexus/releases/latest/download/dsh-lingxu-nexus-2.2.1.tgz>
- 校验和：<https://github.com/aileyuexuan/dsh-lingxu-nexus/releases/latest/download/SHA256SUMS.txt>

```powershell
# PowerShell：下载到当前用户的临时目录，解出随包安装器，再安装到你指定的 DSH Home
$d = Join-Path $env:TEMP 'lingxu-download'
New-Item -ItemType Directory -Force -Path $d | Out-Null
Invoke-WebRequest -Uri 'https://github.com/aileyuexuan/dsh-lingxu-nexus/releases/latest/download/dsh-lingxu-nexus-2.2.1.tgz' -OutFile "$d\dsh-lingxu-nexus-2.2.1.tgz"
Invoke-WebRequest -Uri 'https://github.com/aileyuexuan/dsh-lingxu-nexus/releases/latest/download/SHA256SUMS.txt' -OutFile "$d\SHA256SUMS.txt"
tar.exe -xzf "$d\dsh-lingxu-nexus-2.2.1.tgz" -C $d
node "$d\package\scripts\install-lingxu.mjs" --dsh-home "<DSH_HOME>" --profile desktop --archive "$d\dsh-lingxu-nexus-2.2.1.tgz" --checksums "$d\SHA256SUMS.txt"
```

```bash
# Linux/macOS：curl 下载公开链接；系统需要 Node.js ≥ 20
D="$(mktemp -d)"
curl -fL -o "$D/dsh-lingxu-nexus-2.2.1.tgz" https://github.com/aileyuexuan/dsh-lingxu-nexus/releases/latest/download/dsh-lingxu-nexus-2.2.1.tgz
curl -fL -o "$D/SHA256SUMS.txt" https://github.com/aileyuexuan/dsh-lingxu-nexus/releases/latest/download/SHA256SUMS.txt
tar -xzf "$D/dsh-lingxu-nexus-2.2.1.tgz" -C "$D"
node "$D/package/scripts/install-lingxu.mjs" --dsh-home "<DSH_HOME>" --profile desktop --archive "$D/dsh-lingxu-nexus-2.2.1.tgz" --checksums "$D/SHA256SUMS.txt"
```

安装器先核对校验和与包身份，再注册 `dsh-lingxu-nexus` bundle、备份同 profile 中已有插件；注册失败会回滚。它不会删除或覆盖其它插件。`--checksums` 建议保留。

### 方式二｜Git 链接取得源码，直接安装最新正式版

需要 Git 和 Node.js ≥ 20；公开仓库无需令牌。

```bash
git clone https://github.com/aileyuexuan/dsh-lingxu-nexus.git
cd dsh-lingxu-nexus
node scripts/install-lingxu.mjs --dsh-home "<DSH_HOME>" --profile desktop --release latest
```

也可用 GitHub CLI 的仓库链接或 ZIP 链接：

```bash
gh repo clone aileyuexuan/dsh-lingxu-nexus
# 或下载源码快照：https://github.com/aileyuexuan/dsh-lingxu-nexus/archive/refs/heads/main.zip
```

`--release latest` 会匿名访问 GitHub API，发现最新正式版，下载同版本 tgz 与校验和，校验后安装。克隆得到的是源码快照；正式安装资产应以 Releases 上的 tgz 与 `SHA256SUMS.txt` 为准。

### 方式三｜GitHub CLI 或 npm GitHub 链接

```bash
gh release download --repo aileyuexuan/dsh-lingxu-nexus --dir ./lingxu-download \
  --pattern 'dsh-lingxu-nexus-2.2.1.tgz' --pattern 'SHA256SUMS.txt'
# 解压后，使用方式一相同的 --archive 与 --checksums 命令安装

# 也可通过 npm 的公开 GitHub 链接打包源码，再解压执行安装器
npm pack github:aileyuexuan/dsh-lingxu-nexus
```

### 通用安装器选项

```text
node scripts/install-lingxu.mjs --dsh-home <你的DSH数据目录> [--profile desktop]
     (--archive <tgz> [--checksums <SHA256SUMS.txt>] | --release latest)
```

- 必须显式提供 `--dsh-home`；不绑定任何维护者的盘符、用户名或工作目录。
- 当前仅注册 `dsh-lingxu-nexus`；保留该 profile 的其它依赖与设置，并备份已有同名插件。
- 未知 profile 格式、错包、错版、越界归档或注册失败时退出或回滚，不静默覆盖。
- 升级成功后重启 DSH；已启动的会话不会被热替换。

## 更新如何工作

1. **检测**：插件读取 `https://api.github.com/repos/aileyuexuan/dsh-lingxu-nexus/releases`，只接受非草稿、非预发行、标签为 `vX.Y.Z` 的正式版，并且必须同时有 `dsh-lingxu-nexus-X.Y.Z.tgz` 与 `SHA256SUMS.txt`。公开仓库请求不带凭据。
2. **下载与校验**：从固定 GitHub 资产域名下载；核对大小、可选 GitHub 摘要、校验和文件与 tgz 的 SHA-256，再检查归档结构和包身份。校验失败不会触碰现有插件。
3. **备份、安装、重启**：全部通过后备份旧版并替换插件目录；安装失败恢复旧版。保留最近 3 份备份。重启 DSH 后新版本生效。
4. **状态位置**：下载、备份、偏好和更新状态位于 `<DSH_HOME>/dsh-lingxu-nexus/`。自动安装默认关闭；后台仅在根插件实例按设定周期运行。

## 发布流程｜每个版本本地与仓库都留档

交付仓链接：<https://github.com/aileyuexuan/dsh-lingxu-nexus>

- **本地归档**：每次构建在根目录保留 `dsh-lingxu-nexus-<版本>.tgz`，同时副本在交付仓 `dist/`；不覆盖旧版文件。
- **构建安装包**：源码在隔离目录按 `package.json` 的 `files` 白名单打包。运行 `npm test`（离线回归）与 `npm run syntax-check`（语法）。
- **发布 GitHub Release**：维护者本机从凭据管理器提供 `LINGXU_GITHUB_TOKEN` 环境变量（不接受命令行明文，不写入仓库）。`scripts/publish-release.mjs` 校验本地 tgz 与校验和，创建草稿，上传两个资产，回读大小与 SHA-256，确认后正式发布；同一版本重跑只核对已有资产，不重复上传。`nexus-release.json` 保存内置版本说明与历史；正式发行页保留全部版本标签和资产。
- **自动同步**：在交付仓提交后，`.githooks/post-commit` 调用 `scripts/sync-github.mjs` 推送 `origin/main`，失败最多重试 3 次；状态与脱敏日志位于 `.git/lingxu-autosync-state.json` 和 `.git/lingxu-autosync.log`。新克隆运行一次 `node scripts/install-autosync.mjs` 启用；临时跳过单次可设 `LINGXU_SKIP_AUTOSYNC=1`，手动补推运行 `node scripts/sync-github.mjs`。这是维护者把交付同步到仓库，与用户端插件从 Releases 更新相互独立。

## 设置页速览

- **顶部**：插件版本与开关；紧接着是实时宿主补丁状态、生效统计及「一键破甲／一键还原」。
- **工作模式**：全能增强、稳健长程、工程代码、均衡通用、强效创作五张卡同一行紧凑显示，窄窗横向滚动；选中卡整卡浅色填充并显示对勾，悬停看完整说明。
- **注入范围与思考策略**：全局或跟随；可调 Low 钉定与状态徽标。
- **运行行为**：可折叠并记住当前窗口的选择，每个开关即时作用于真实后端行为。
- **技能库／日志**：查看技能通道与运行日志。
- **更新**：公开 Releases 状态、偏好与发行说明；默认只检查不安装。
- **关于**：版本、仓库地址、诊断复制与第三方许可署名。

## 配置、测试与许可

- 运行配置由宿主实例解析，schema 3；新装默认 `enabled=true`、`variant=bai`、`scope=global`、`lowDefault=true`、`autoRecover=true`、`showBadge=true`，技能通道与增强救援默认关闭。
- 安装包来自白名单，不含测试结果、下载缓存或凭据。更新器、校验与回滚、调度、安装器及发布脚本的离线回归见 [VALIDATION.json](VALIDATION.json)，历史版本与变更见 [UPGRADE-NOTES.md](UPGRADE-NOTES.md)。
- 许可以 [LICENSE](LICENSE) 与随包声明为准；第三方署名和许可见 [NOTICE.md](NOTICE.md) 与 [THIRD-PARTY-MIT-LICENSE.txt](THIRD-PARTY-MIT-LICENSE.txt)。

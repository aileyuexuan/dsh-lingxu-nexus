# 灵枢核心 NEXUS · v2.1.1

[![Release](https://img.shields.io/badge/release-v2.1.1-blue)](https://github.com/aileyuexuan/dsh-lingxu-nexus/releases) [![License](https://img.shields.io/badge/license-NOTICE-orange)](NOTICE.md)

**为 DeepSeek Harness（DSH）提供的一套可配置交付引擎**：在设置页统一切换五档模式、思考策略和运行行为；在「更新」页直接连接本仓库的 GitHub Releases，由本机完成下载、SHA-256 校验、备份、安装和失败回滚。

> 这是独立维护的 DSH 插件，不是 DSH 宿主本体。运行更新下载和安装脚本需要 Node.js ≥ 20。

## 支持的 DSH 宿主

| 宿主 | 状态 | 说明 |
|---|---|---|
| Windows DSH 桌面／便携版，带 Web 插件界面 | **已实测** | 在 DSH Portable Community 1.8.19 与 DSH 0.4.1 alpha 便携测试副本上验证了设置、模式切换、宿主补丁状态和真实浏览器渲染。 |
| 声明兼容的 `@deepseek-ai/dsh >=0.2.0-rc.1 <0.5.0-0` | 按接口兼容提供 | 需要 `webServer` 插件路由、React 客户端设置页和 profile bundle 注册；未逐一验证所有发行版。 |
| Linux／macOS 桌面宿主、纯终端宿主、原生移动端 | 未验证 | 核心逻辑和安装脚本使用 Node.js，但本版没有在这些宿主完成端到端验收。 |

安装前请确认目标 DSH 使用 `profiles/<profile>/package.json` 的 `dependencies` 与 `dsh.profile.bundles` 布局。插件不会自行升级 DSH 宿主。

## 2.1.1 更新了什么

- **真正的自动更新通道**：更新页不再展示随包的历史文档。它用当前本机安装版本与你私有仓库中的正式 GitHub Release 比对；维护者发布新版本后，其他有权限的用户会看到同一版本、说明、资产大小和校验摘要。
- **私有仓库访问**：支持 `LINGXU_GITHUB_TOKEN`、`GITHUB_TOKEN`、`GH_TOKEN` 环境变量，或在更新页保存本机令牌。令牌只保存在本机状态目录，不回显、不进入日志、不写进安装包。私有仓库只对获授权的账号开放；公开后同一通道可匿名读取。
- **下载与安装有闸门**：仅 `aileyuexuan/dsh-lingxu-nexus` 的 HTTPS GitHub 地址；只接受同版本名的正式安装包与 `SHA256SUMS.txt`。校验 GitHub 资产大小和摘要、校验和文件以及安装包 SHA-256，全部通过后才备份并替换插件；失败保持或恢复旧版。旧备份默认保留最近 3 份。
- **后台更新策略**：可设置自动检查（默认开启）和自动安装（默认关闭），检查周期为 1／3／6／12／24 小时。自动安装成功仍需重启 DSH；不会热替换正在生成的会话。
- **维护者发布脚本**：`scripts/publish-release.mjs` 先上传 Release 草稿和两个资产，回读大小与摘要，再正式发布；重复执行同一已发布版本会验证已有资产而不会重复上传。
- **通用安装器与多种取得方式**：`scripts/install-lingxu.mjs` 可从正式 Release 直接安装，也可从浏览器下载、GitHub CLI 或 npm git 链接打包取得的归档安装；不绑定任何人的本机目录。
- **本版验收记录**：更新器、安全校验、回滚、调度、安装器与发布脚本共 26 项离线测试通过；83 个随包 JavaScript 文件语法检查通过。真实私有 Release 检查、下载、摘要回读和隔离 DSH Home 安装通过；运行中的测试宿主用真实令牌验证更新页 27 项交互，包括偏好持久化和移除凭据。详细范围与边界见 [VALIDATION.json](VALIDATION.json)。
- 保留：五档单行紧凑模式卡、整卡浅色选中、设置页顶部宿主补丁状态、可折叠且记忆状态的「运行行为」、动态 Low 钉定与可逆宿主补丁。

## 从仓库链接安装

下面的 `<DSH_HOME>` 是**你自己的** DSH 数据目录占位符；`<PROFILE>` 通常是 `desktop`。先退出正在使用该 profile 的 DSH，再进行文件安装。请只对自己的副本操作并先备份。

私有仓库需要读取权限。以下三种方式都是取得**同一个正式发布版本**；对外分发前请先确认每位用户已被授予仓库访问权。

### 方式 A · 更新器／安装脚本直连 Release

从有权限访问的仓库取得本版源码或安装包，进入包含 `scripts/install-lingxu.mjs` 的目录：

```powershell
# 令牌只从环境变量读取，不接受 --token 参数
$env:LINGXU_GITHUB_TOKEN = "<有该私有仓库读取权限的 GitHub 令牌>"
node scripts/install-lingxu.mjs --dsh-home "<DSH_HOME>" --profile desktop --release latest
Remove-Item Env:\LINGXU_GITHUB_TOKEN
```

没有 `git clone` 时，可在已登录且有权限的浏览器打开[最新正式版](https://github.com/aileyuexuan/dsh-lingxu-nexus/releases/latest)，下载源码或安装包，解压后在目录内运行。`--release latest` 会从 GitHub API 发现最新正式版、下载安装包和校验和、验证后安装并注册 profile。脚本不会覆盖未知格式的 profile；它先备份已有插件，注册失败则回滚。

### 方式 B · 浏览器或 GitHub CLI 下载正式 Release

浏览器登录有权限的 GitHub 帐号后，直接打开[最新发行页](https://github.com/aileyuexuan/dsh-lingxu-nexus/releases/latest)，下载 `dsh-lingxu-nexus-2.1.1.tgz` 和 `SHA256SUMS.txt`。发布页是正式版本入口；升级后以最新发行页为准。

```bash
# GitHub CLI 使用你自己的登录态；私有仓库同样需要访问权限
gh release download v2.1.1 --repo aileyuexuan/dsh-lingxu-nexus \
  --pattern 'dsh-lingxu-nexus-2.1.1.tgz' --pattern 'SHA256SUMS.txt'
```

正式安装包内已经带有通用安装器。把下载的 tgz 解压到临时目录，在解压后的 `package` 目录中用已下载归档安装（tgz 与校验文件放在同一目录，按实际路径替换 `<下载目录>`）：

```bash
node scripts/install-lingxu.mjs --dsh-home "<DSH_HOME>" --profile desktop \
  --archive "<下载目录>/dsh-lingxu-nexus-2.1.1.tgz" --checksums "<下载目录>/SHA256SUMS.txt"
```

`--checksums` 建议保留；不提供时仍校验压缩包结构与包身份，但无法证明归档来自维护者发布的摘要。

### 方式 C · Git／npm 打包链接

具备该私有仓库 Git 权限时，可以用 Git URL 或 npm 支持的 GitHub shorthand 取得源码并打出标准 npm 归档：

```bash
git clone https://github.com/aileyuexuan/dsh-lingxu-nexus.git
cd dsh-lingxu-nexus
npm pack --pack-destination dist
# 解压 dist 里的 tgz 后，以 --archive 指向该 tgz 运行安装器；或直接：
node scripts/install-lingxu.mjs --dsh-home "<DSH_HOME>" --profile desktop --release latest
```

```bash
# 已配置可访问私有仓库的 Git 凭据时，也可用 npm 的 GitHub 链接
npm pack github:aileyuexuan/dsh-lingxu-nexus
```

`git clone`／`npm pack` 产生的是源码快照，不等同于经过发布脚本回读校验的 Release 资产。要验证正式资产，请使用方式 A 或 B；自行打包的归档可用 `--archive`，其校验和由构建者自行负责。

## 发布后如何触达其他用户

1. 维护者在仓库创建正式 GitHub Release，标签形如 `v2.1.1`。标签必须严格是三段数字，不能是草稿或预发行版。
2. Release 必须同时带 `dsh-lingxu-nexus-<版本>.tgz` 和 `SHA256SUMS.txt`。两个资产名和版本不匹配、缺少校验条目或摘要冲突都会被客户端忽略。
3. 其他用户更新自己的 NEXUS 到支持 Releases 的版本后，打开「设置 → 更新 → 检查更新」，或让后台调度器检查，即可看到新版本；有权限的凭据下可选择下载安装，或在偏好中显式开启自动安装。
4. 安装包替换后需重启 DSH。安装不会修改用户 DSH 本体，运行状态和备份留在 `<DSH_HOME>/dsh-lingxu-nexus/`。

**访问范围**：仓库目前为私有。只有仓库所有者、被邀请且具有读取权限的 GitHub 帐号，以及对应环境下可用的令牌能读到 Releases。公开仓库后同一 API 与更新页可匿名访问；本包不会替仓库擅自改可见性。其他用户若尚未安装支持 Release 通道的版本，需先按上面的链接安装一次。

维护者在本仓库内发布（POSIX shell 示例；令牌不要写进命令或仓库）：

```bash
export LINGXU_GITHUB_TOKEN="<有仓库 contents:write 权限的令牌>"
node scripts/publish-release.mjs \
  --tgz "dist/dsh-lingxu-nexus-2.1.1.tgz" \
  --checksums "dist/SHA256SUMS.txt" \
  --notes "dist/release-notes.md"
unset LINGXU_GITHUB_TOKEN
```

发布脚本不接受在参数中明文传令牌。GitHub 对不可变正式版本可能拒绝再次上传同名资产；此时保持该版本不变，递增版本号重新发布。

## 使用设置和更新页

- **设置 → 宿主状态**：位于版本信息卡下方，显示宿主补丁是否生效、覆盖统计和「一键破甲／一键还原」。
- **模式卡**：五张等宽紧凑卡同排显示，窄窗口保留五列横向滚动；选中项整卡浅色填充并带勾选标记。悬停可看完整说明。
- **运行行为**：即时生效的真实开关，可折叠；选择记在当前工作台窗口的浏览器存储，不影响各功能开关本身。
- **更新页**：显示当前安装、真实最近检查时间、可选版本和发布说明；下面依次是更新偏好、私有仓库访问和当前安装来源。状态分为未配置凭据、正在检查、已是最新、有可用更新、安装完成待重启和失败。

### 令牌与本地状态

- 推荐先设置环境变量 `LINGXU_GITHUB_TOKEN`；也接受 `GITHUB_TOKEN`／`GH_TOKEN`。环境变量优先，不可从网页清除。
- 或在更新页粘贴有读取权限的 GitHub personal access token。令牌只通过同源本机 POST 发给插件，保存在 `<DSH_HOME>/dsh-lingxu-nexus/update-credential.json`（尝试使用 `0600` 权限，Windows 上依赖用户目录权限）。它不进入 Git、不返回给网页、不写日志。退出共享电脑账号前可在页面移除本机令牌。
- 安装成功保留最近 3 份旧版备份，路径 `<DSH_HOME>/dsh-lingxu-nexus/backups/`。失败不会改写现有插件；可在退出 DSH 后按备份目录名手动恢复。下载与展开暂存在同目录的 `downloads/`。
- 后台调度器只在根插件实例运行并遵守持久化偏好；它不会访问旧插件仓库或旧域名。

## 通用安装器选项与退出

```text
node scripts/install-lingxu.mjs --dsh-home <你的DSH数据目录> [--profile desktop]
     (--archive <tgz> [--checksums <SHA256SUMS.txt>] | --release latest)
```

- 必须显式提供 `--dsh-home`，不猜测或写入源目录。
- 安装器仅注册 `dsh-lingxu-nexus` 这个 bundle，保留该 profile 中其他依赖与设置；新建或修复 `node_modules/dsh-lingxu-nexus` 指向插件目录，并备份已有插件。
- 现有 profile 不是可识别的 `package.json`／bundles 格式、归档损坏、包名／版本不符、解压路径越界或注册失败时退出并回滚，不静默覆盖。
- 升级成功后重启 DSH；旧会话正在进行时不会热切换。

## 配置与验证

- 运行配置沿用宿主插件目录的既有兼容配置路径，由运行实例解析；当前 schema 3。新装默认 `enabled=true`、`variant=bai`、`scope=global`、`lowDefault=true`、`autoRecover=true`、`showBadge=true`，技能通道与增强救援默认关闭。
- 安装包使用 `package.json` 的 `files` 白名单产出，不包含测试报告、凭据、下载缓存或旧维护者脚本。
- 运行 `npm test` 执行离线回归（版本、品牌校验、动态 Low、UI 结构、更新器、安全校验和安装器），`npm run syntax-check` 检查 JavaScript 语法。当前结果见 [VALIDATION.json](VALIDATION.json)；版本历史见 [UPGRADE-NOTES.md](UPGRADE-NOTES.md)。

## 交付仓库自动同步

本仓库的交付分支是 `main`。源码交付目录的 `.githooks/post-commit` 在每次成功提交后调用 `scripts/sync-github.mjs`，自动推送到 `origin` 的 `main`；网络失败最多重试 3 次，状态与脱敏日志写入 `.git/lingxu-autosync-state.json` 和 `.git/lingxu-autosync.log`。新克隆需运行一次 `node scripts/install-autosync.mjs` 安装钩子；`LINGXU_SKIP_AUTOSYNC=1` 只跳过当次推送，也可手动 `node scripts/sync-github.mjs`。这是**维护者的交付同步**，与插件运行时从 Releases 接收更新是两条独立通道。

## 许可与署名

许可以 [LICENSE](LICENSE) 与其他随包声明为准；完整第三方署名和许可保留在 [NOTICE.md](NOTICE.md) 与 [THIRD-PARTY-MIT-LICENSE.txt](THIRD-PARTY-MIT-LICENSE.txt)。NEXUS 的发布、更新和安装脚本是独立维护的，不包含第三方自动安装器。

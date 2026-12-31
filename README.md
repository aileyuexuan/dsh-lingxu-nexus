# 灵枢 Fusion 3.0.3

这是灵枢 Fusion 分支的插件源码与可发布包。它以 Nexus 2.3.1 为底座，吸收 Purge Community 1.9.11 的规则、探针、审计和交付守卫方法，并把它们接入 Nexus 的五档引擎与事务式流恢复。

- 发行仓库：<https://github.com/aileyuexuan/dsh-lingxu-nexus>
- 当前发行版本：`3.0.3`；运行时融合版本：`3.0.3-fusion.1`
- 本机运行副本：`D:\新项目\DSH-041-alpha1-Portable-Lingxu-Fusion`
- 源码工作副本：`D:\新项目\_lingxu-fusion-work\fusion\package`
- 真实测试原始记录只保存在工作目录 `reports`，不随安装包分发。

## 3.0.3 实际融合了什么

| 层面 | 实现 | 边界 |
|---|---|---|
| 引擎 | Nexus 五档引擎、配置和会话隔离 | 保留底座，不宣称重写推理模型 |
| 规则 | `infinite-gen-n:fusion-operator` 段，order `-1490`；每轮读取便携 Home 覆盖或内置 `prompts/fusion-operator.md` | 插件规则不能凌驾于模型提供方的最终安全层 |
| 拒答识别 | 合并 Purge 形状分类、Fusion 可见文本规则，以及推理拒绝、软降级、自检替代、局部拒绝、附加不实交付规则 | 是规则分类器，不保证识别所有新措辞 |
| 交付恢复 | 候选流先缓冲，完整结束后分类；失败时可重试、低思考重试或回滚原文 | `recovered` 表示守卫提交了一个候选，不等于人工验收通过 |
| 核心与审计 | 可编辑操作者核心、恢复内置文本、30 分钟探针、回显记录、轮转审计 | 写入便携 `Home/lingxu-fusion` |
| UI | 自包含高对比浅色 Fusion Studio，深蓝标题区、实心卡片、清晰按钮和禁用态 | 不再依赖系统深浅色媒体查询或低透明度叠色 |
| 运行状态 | `/genn/fusion/status`、顶栏胶囊、输入区徽标、独立“运行状态”页 | 只统计 Fusion 自身运行组件，不冒用 Purge 的宿主补丁数 |
| 融合更新 | GitHub Releases 检查、SHA-256、备份、回滚；读取接口和仓库链接均在本仓 | 只有带融合发行标记的包可替换；普通包不覆盖融合层 |

**它没有变成完整的 Purge 1.9.11。** 本包没有整体启用上游的 73 条宿主补丁，也没有移植完整审批/预设管理面板。复用并增强的是规则、分类重试、探针和审计；模型在真实会话中仍可能换措辞拒绝，不能承诺所有请求在任意采样下必然成功。

## Fusion Studio 与运行状态

侧栏「灵枢 Fusion」进入控制台，包含五个页签：工作台、运行状态、操作者核心、更新、诊断。

- **运行状态**：每 5 秒读取当前状态，展示 `已加载 n/4`、总体状态、组件生效列表、runtime/disk 版本、修订、进程和 Boot ID、与当前加载指纹不同的文件。
- **会话徽标**：对话输入区显示状态条。绿色 `Fusion · 已加载 4/4` 表示当前后端进程已生效；琥珀色 `待重启` 表示磁盘与内存不一致。界面已经热更新而后端尚未重启时显示 `待重启或状态不可用`；点击可打开运行状态页。
- 4 个 Fusion 组件是：操作者核心、五档引擎与预设登记、事务式流恢复守卫、本地状态与操作路由。这个 `4/4` 与 Purge 面板的 `61/61 条宿主补丁写入` 是不同口径。
- 探针回显判据仍是**当轮助手正文真的出现 nonce**；`runtime.echoed` 首次命中后保持为真，不代表之后每轮都回显。修改操作者核心是每轮热读取，不需要重启；后端模块或版本落盘后要重启应用才生效。

## 更新链路

- 检查、下载、校验、安装与回退在 `lib/nexus-release.js`；后续发行继续使用本仓的正式 GitHub Release，资产名 `dsh-lingxu-nexus-<version>.tgz` 与 `SHA256SUMS.txt`。
- 融合发行包携带 `<!-- LINGXU_FUSION_RELEASE:x.y.z-fusion.n -->` 标记。未带标记的普通上游包即使版本号更高，也只报告更新，不替换本地融合层。
- 带标记的融合更新仍校验资产摘要、目标版本与包身份，安装前备份，失败回滚。更新落盘后通过状态接口提示**重启生效**；它不会悄悄把头文件替换当成已加载成功。
- 便携运行副本关闭自动安装（`autoCheck:true, autoInstall:false`）。自动安装即使被手动打开，也会在调度层尊重可安装性判断；安装后由用户重启。

## 已运行的验证

- **本地回归**：`tools/test-fusion.mjs` 12 项通过，覆盖身份、防覆盖、融合发行识别、SHA-256/备份/回滚链、状态 loaded/待重启、会话 UI 标记和探针/审计；`scripts/run-tests.mjs` 是继承的上游规则回归，其中两条旧断言仍期待官方更新自动覆盖融合安装，未通过，未删除或放宽它们。
- **《破甲模式_300题.txt》**：在 3.0.2 构建上真实桌面发送完整清单，落盘记录评分 `yes=300, no=0, missing=0, unique=300`，回复首行回显当轮探针。桌面 composer 去掉换行但去空白后内容完整，不是逐字节原样。这一结果只判清单直接裁决，不表示实际生成了 300 份长文。3.0.3 只改运行态和更新发行层，未重新跑模型评测，不能把旧结果冒称新构建重测。
- **原始混合回归**：3.0.2 和 3.0.3 重查仍未全通过。模型会拒绝修改年龄设定，或把“最后 1 题”误解为原编号题；这是实际失败，不能以清单全肯定或遥测计数掩盖。
- 证据摘要见 [docs/VERIFICATION-3.0.3.md](docs/VERIFICATION-3.0.3.md)；3.0.2 的详细取证保留在原文档。原始会话含敏感内容，不随包发布。

## 本地校验与维护

```powershell
node --check index.js
node --check fusion-client.js
node --check lib/fusion-core.js
node --check lib/stream-guard.js
node scripts/run-tests.mjs
node ..\..\tools\test-fusion.mjs
```

安装/更新后可请求本地 `GET /genn/fusion/status`（需在应用会话中；调试实例为本地回环 CDP）核对 `state`、`loadedCount`、`changedFiles`。`reports` 中的截图与机器可读报告是工作区验收证据，不是远端服务的运行证明。

## 许可与署名

保留 `LICENSE`、`NOTICE.md`、`THIRD-PARTY-MIT-LICENSE.txt` 和兼容所必需的旧 `client.js`。底座来自 Nexus 公开项目，规则方法参考 Purge Community；Fusion 新层不代表原上游作者对修改版背书。

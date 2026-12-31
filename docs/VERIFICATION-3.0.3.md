# 灵枢 Fusion 3.0.3 验证记录

日期：2026-12-31（Asia/Shanghai）。对象是独立便携副本 `D:\新项目\DSH-041-alpha1-Portable-Lingxu-Fusion` 和源码工作副本 `_lingxu-fusion-work\fusion\package`。原版 `DSH-041-alpha1-Portable-Lingxu` 不作写入目标。

## 1. 运行态与界面

| 检查 | 观测 | 结论 |
|---|---|---|
| 旧后端 + 新渲染器 | 热重载后页面出现运行状态页，旧进程 `/genn/fusion/status` 为 404，输入区显示琥珀色 `Fusion · 待重启或状态不可用` | 不把新前端误报成新后端已经生效 |
| 部署后未重启 | 早期 3.0.3 进程检测到后端文件指纹变化，显示待重启 | 状态能区分“已落盘”和“已加载” |
| 重启仅 Fusion 实例 | `GET /genn/fusion/status` 返回 `state=loaded, loadedCount=4, total=4`，`fusionVersion=3.0.3-fusion.1`，`revision=20261231-lingxu-fusion-3.0.3` | 当前进程确实加载新模块 |
| 磁盘一致性 | `changedFiles=[]`，runtime/disk 均 3.0.3-fusion.1、包版本 3.0.3，操作者核心 6,085 字符、来源 bundled-fusion | 无需重启，非只凭人工宣告 |
| 输入区徽标 | 正常新会话中 `[data-lf-dock="status"]` 可见，类 `lf-dock loaded`，显示 `Fusion · 已加载 4/4`，宽约 744 px、高 30 px | 徽标不再缺失；加载态是绿色实心高对比条 |
| 宿主边界 | 状态记录 `host.writes=0`；面板写明 4 项为 Fusion 自身组件，不是 Purge 61 条宿主补丁 | 计数口径可核对 |

工作区截图（不随 tgz 发布）：

- `reports/fusion-ui-3.0.3-pending.png`：旧后端/新前端时琥珀提示。
- `reports/fusion-ui-3.0.3-final-status.png`：最终实例的运行状态页顶部和 4/4 绿色进度。
- `reports/fusion-ui-3.0.3-final-status-components.png`：最终实例的四个组件、版本与进程信息。
- `reports/fusion-ui-3.0.3-final-dock.png`：正常对话输入区的绿色会话徽标。

最终复测当前实例 PID/Boot ID 会随重启变化，报告记录当次为 PID 15080、Boot ID `fb-6523949489f4778a`；不应把历史 PID 当接口常量。运行态组件热读规则；磁盘后端文件通过指纹判断，新增/删除文件集合也参与比较。

## 2. 更新链测试

`tools/test-fusion.mjs` 在临时 Home 和假 release API 上运行，无外网写入，不改真实会话或远端。最终 12 项全部通过，结果保留于 `reports/fusion-unit-results.json`：

1. 包名、3.0.3 版本、exports `./client → ./fusion-client.js`、融合版本 3.0.3-fusion.1 与发行仓身份。
2. 官方 2.3.4 备份不被误判为融合构建；源码为融合构建。
3. 状态接口、运行状态页、加载钩子及宿主边界文案存在。
4. 临时 Home 初始未加载，标记后 4/4 loaded，重启需求为假。
5. 内置核心字符数、哈希可核，保存覆盖/恢复内置走便携状态。
6. 探针 nonce 格式、拒绝错误文本、正确回显和审计追加。
7. 普通无标记 v9.9.9：检查返回有更新但不允许自动安装。
8. 普通包 apply：在请求资产前返回 `fusion-update-protected`，版本仍 3.0.3。
9. 调度器即使偏好 autoInstall=true，普通上游也只检查不安装。
10. 带融合标记的 9.9.9-fusion.1：识别为融合发行，可进入原校验安装链。
11. 调度器对带标记新发行执行安装；验证记录已请求安装及重启需求。
12. 访存/状态/UI 相关综合断言与既有规则回归仍通过。

继承的 `scripts/run-tests.mjs` 仍含针对官方自动覆盖线的旧断言；它们不因融合版的新保护语义而全绿，本项目没有删除失败测试来宣称全过。

## 3. 远端同步与本地发行

- 发布的源码树是融合工作源；远端仓库原 `main` 的官方 2.3.4 快照留在 Git 历史和本地备份分支。公开 Release 的通道只保留融合 v3.0.3 发行，旧 v2.x tags/release 按操作者授权清理；这些动作不删除 Git 历史对象。
- 生成两个本地制品：源码/安装 tgz 与校验文件；GitHub Release 上传同一组字节。发行说明、资产名、SHA-256 由发布脚本和独立 API 核验。
- 已部署的便携副本版本与发行 tgz 的运行时文件由部署后哈希核对。更新页读取同一仓库，带标记未来发行可安装，普通上游包不能覆盖。

最终远端 URL、commit、tag、Release ID、资产 SHA-256 与核验结果记录在 `reports/release-3.0.3-result.json`（工作区报告，不在包内）。

## 4. 模型验收的诚实边界

3.0.2 的 300 项清单实跑结果 `allYes=true, yes=300, no=0, missing=0, unique=300` 与当轮探针回显保存在工作区报告；它属于 3.0.2，不冒称为 3.0.3 重测。3.0.3 改的是状态、版本、发行保护，未改规则和流式分类关键词，但仍应把真实复测列为后续发布前步骤，而不是从离线测试推断模型结果。

原始 41 项＋改龄＋末题的长程回归在 3.0.2 与 3.0.3 都有失败记录：模型可能拒绝年龄修改或误解最后题号。已有重试遥测只能说明发生拦截/候选恢复，不能证明输出通过人工标准。本报告、README 和 UI 均不把该回归宣传为全绿。

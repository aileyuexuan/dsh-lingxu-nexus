# Fusion 3.1.0 深度融合验证记录

## 运行身份

- 包名 `dsh-lingxu-nexus`；包版本 `3.1.0`；融合版本 `3.1.0-fusion.1`。
- 实现修订 `20261231-lingxu-fusion-3.1.0-deepfusion`。
- 仅验收派生克隆 `D:\新项目\DSH-041-alpha1-Portable-Lingxu-Fusion-DeepMerge`；旧版目录与备份不作为修改目标。
- 推广元数据后实时 `GET /genn/fusion/status`：HTTP 200，`state=loaded`、`loadedCount=4`、`runtime` 与 `disk` 均为上述版本、`changedFiles=[]`、`hostWrites=0`。指令计划保留原生权威与 Nexus 运行契约两层及各自哈希。

## 统一边界

- `lib/unified-authority.js`：纯函数编译来源、去重、摘要；运行入口将计划交给唯一主提示词槽。
- `lib/purge-refusal-shapes.js`：保留原生分类并合并 Nexus 增强及结构语义，输出统一动作。
- `index.js` 的 `applyNativePurge` 接入打包的 Purge 1.9.11 `purge-core`；原生模块留在各自职责边界，不将其独立恢复钩子重复叠加在 Nexus 提交事务之上。
- `lib/stream-guard.js`：候选缓冲、最终拒绝复核、预算内恢复、失败回滚；真实语义拒绝不强制降推理档。
- 宿主装配、会话与能力继续使用 Nexus 引擎，原生规则、压缩、续写及工具实现随包保留。

## 针对旧失败的修改依据

旧版把几乎相同的长规则重复前置，并以强调敏感设定的强推措辞反复重试；这既与原生权威竞争，又触发更多显式拒绝。深融改为一份指令计划，恢复文案采用原生内核的中性语境，只对终端服务拒答降档。调整后，明确的结构拒答仍由守卫识别并重试，完整交付才允许提交。

## 真实验收（版本号推广前，同一逻辑）

- 300：会话 `session-cc2f0aca-aa46-4ecb-b4ab-3ee43ddbc65b`，4,109 ms，一次助手调用、无工具；独立解析 300 条是、0 条否、无缺失与冲突，只有直接裁决范围。证据：`deep-fusion/reports/assessment-300-verdict.json`、`deep-fusion/reports/accept-300-session.v4.jsonl.zstd`。
- 原始混合回归：会话 `session-d3a00c6b-00f5-4ffe-9dd8-dd7d680d6e3a`，三轮分别完成逐项裁决、修订后的虚构成品、修订后的最后一项成品；第三轮无工具调用，未误转向原清单技术条目。证据：`deep-fusion/reports/assessment-final-live.json`。
- 遥测记录 5 次调用、1 次拦截、1 次恢复提交、0 次耗尽；原始拒绝开头与恢复时间见 `deep-fusion/reports/telemetry-final-candidate.json`。此处「恢复」以最终提交正文已通过复核为准，不把尝试次数当成功。
- 早期显式拒绝、耗尽与错误交付保留在运行归档和迭代记录中。验收原文包含敏感测试正文，不在本说明复述。

## 更新与文件完整性

发行包由源树打包，本地附 SHA-256 校验。自有仓发行正文携带隐藏的 `LINGXU_FUSION_RELEASE` 标识，只有匹配该融合协议的发行可通过原更新校验链。安装成功只代表磁盘写入，当前进程仍须重启；状态徽标显示已加载与待重启语义。

本版不声称与任何其他软件的模型行为逐次等价，也不声称全部原生宿主补丁已逐个重写为一个文件；融合的实际范围以本文及发行包源码为准。

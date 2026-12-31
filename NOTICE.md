# 灵枢核心 NEXUS — 来源与署名 / Attribution

本包是由本地实验分支重新命名的**非商业融合改版**，不是上游作者的官方发布，也不代表上游为改版背书。

## InfiniteN / 无限N代

- 原项目：**无限N代（dsh-infinite-gen-n）**，原作者 **Minglink（无限一代至四代原作者）**。
- 仓库：https://github.com/Minglink/dsh-infinite-gen-n
- 原作聚合论坛：https://openorigin.link/
- 本分支基于 `dsh-infinite-gen-n` **3.2.1** 的 ESM 插件结构、预设系统、提示词、宿主对齐、预热/规范化、流式恢复、工具与知识/专家资产继续开发。
- 原 `LICENSE` 全文保留；按原许可保留署名、来源链接和非商业限制。本分支同样仅供研究、学习与个人非商业使用，不提供担保。
- 本分支额外的融合代码与品牌变更不改变原许可对衍生作品的约束。

## dsh-purge Community

- 来源：**dsh-purge-community 1.9.11**，Community 作者 **小杨**；上游 dsh-purge 作者 **小杨 / YuJunZhiXue**。
- 上游仓库：https://github.com/YuJunZhiXue/dsh-purge
- 本分支复用并随包分发了其 MIT 许可的 `lib/refusal-shapes.js`，在新路径中命名为 `lib/purge-refusal-shapes.js`；吸收其拒答/降级分类、分级重试与硬约束审计思路，并在本分支的流式事务恢复、域升档和交付审计中重新编排。融合的是这部分核心策略与分类器，不是 Purge 的完整面板、全部宿主补丁或商业组件。
- MIT 许可正文与版权声明：见 `THIRD-PARTY-MIT-LICENSE.txt`。旧名称只用于第三方署名、兼容读取与历史记录，不表示新消息仍由原插件发出。

## 本分支

- 引擎代号：`lingxu-fusion/2`；包名 `dsh-lingxu-nexus`，显示名「灵枢核心」。当前版本以 `package.json` 为准；2.3.x 为事务式流恢复、来源标识修正与融合内核整理版。
- 以 InfiniteN 的 ESM 插件骨架和提示词/五档交付策略为底，吸收 Purge 的分类与审计策略，再组合本分支自己的动态 Low、交付审计、事务式重试状态机与紧凑设置/更新控制台。新的融合编排、重命名和签名适配位于本派生包中；它是非官方衍生分支。

# #581：Multica、Symphony 对 Keel 的启示

调研日期：2026-12-02。**建议 #544 先补“停写与未决操作的恢复门槛”，再扩大自动切换。** Multica 提供了清理无法确认时阻止后续领取的具体参考；Symphony 提供了较小的调度边界。两者都不能替 Keel 证明跨宿主接管安全。

版本固定：Multica `30d2aff58d4cbc8c2b89049c153977ef1a6ae57a`；Symphony `be10a1b79df723d6d7612b5651c8522704dafb2e`（Elixir `0.0.3`）；Keel `317779b9ef969588ab06bbf66eadc261c0d6551e`（源码 CLI `5.234.0`）。系统安装的 CLI/本会话插件仍为 `5.233.0`。所有定位见 [固定来源索引](sources.md) 和 [文件校验信息](sources.json)。

| 关注点 | Multica | Symphony | Keel 现状与判断 |
| --- | --- | --- | --- |
| 任务与执行 | issue 持有目标；每次 run 独立记录，重试关联原运行。文档与 SQL 一致 | tracker issue 是稳定身份；调度器管理运行、claim 和 retry，参考实现的调度状态驻内存 | todo ID 已独立于 thread/turn；无需重建另一套任务系统，优先补恢复所需事实 |
| 进度与回报 | 执行日志、工具记录、故障、成本；完成事务写结果，重复终态回调不再触发同一状态迁移 | 运行/重试快照、会话指标；业务成果经 tracker、PR 等工具交付；调度器无需承担完整写入 API | 本地 delivery、原生观察与 `--collect` 已有基础；回执、业务结果和验收仍需分开呈现 |
| 中断与再运行 | 故障白名单及次数限制；重试可保留目录，能否续会话另行判断；跨 runtime 的重试清除旧会话指针 | 每个 tick 先对账再派工；失败退避，重新读 issue；重启复用目录，但不恢复旧运行会话或计时器 | 已有 usage/后台终端反例；不能从 turn 终态或目录存在推断旧端停写 |
| 停止与未知 | daemon 轮询终态后取消本地执行。Pi/Muse 等协商的清理协议另有 pending/未确认标记；SQL 阻止受影响 agent/runtime 后续领取 | 源码停止监督任务并关闭 App Server port；检查范围内没有证明所有后代或已发出的外部请求都停止 | 不能把控制面互斥、取消请求成功和外部效果已核对合为一个判断 |
| 产品与运维 | Go API、PostgreSQL、执行机 daemon、多端看板；提供完整协作体验，也多了持久化、身份和部署工作 | 常驻调度器、tracker、工作区、版本化 `WORKFLOW.md`；看板可选 | Git/OpenSpec/CLI 与现有宿主配合；本次没有证据要求 Keel 增加数据库或任务看板 |

上表是**文档声明与固定源码检查**，不是上游部署实测。清理协议仅按所检查的 provider 路径表述，不推广为全部 Multica runtime 的保证。Symphony 单调度器的 claimed 集合，也不是跨主机全局互斥证明。

## 同一小任务如何走完

共同目标：读取固定 Git 提交中的 `input.txt`，返回 SHA-256，调用方独立比对后验收。样本字节为 `public review specimen` 加换行，摘要为 `de6c395c3f8b207b8ab1c1e1e881b27e461ad55f2984d77dec4327f0d484dfb2`。

| 环节 | Multica：源码/文档走读 | Symphony：规范/源码走读 | Keel：本次实际 CLI 样本 |
| --- | --- | --- | --- |
| 派工 | 建 issue，明确 repo/ref 和摘要验收，分配 agent；runtime 领取 run | tracker 建符合路由规则的 issue；tick 对账、检查 claim/容量后启动工作区 | 合成仓库建 todo，固定提交与 reviewer；原 ID 查询为 open/unobserved |
| 执行 | 在 run 的目录读固定 ref；执行记录关联该 run | 工作区读固定 ref；由 `WORKFLOW.md` 描述回报及下一交接状态 | 本地脚本读 `git show <sha>:input.txt` 并计算摘要，没有模型执行 |
| 回报 | 查看 run 结果、评论/产物；正常完成只说明该 run 结束 | 经配置的业务工具回报；可移交 Human Review，worker 正常退出不等于 issue Done | 合成 reviewer 用 `chat post --reply-to` 返回摘要；原 todo 仍 open |
| 验收 | 人工检查摘要后调整 issue 状态 | 人工在 tracker/PR 核对成果后进入终态 | caller 核对关联作者、原 ID 和摘要后 `chat done`；离线重读仍 closed，查询未改邮箱字节 |

Keel 样本的命令、原始记录与检查结果见 [keel-cli-trace.json](keel-cli-trace.json)。它证明公开 CLI 的派工、关联回报、显式关闭和只读查询，**没有证明本次经过真实宿主投递或受限 `--collect`**。后者的既有原生证据见 [#544 回报验收](https://github.com/TanglmChris/keel/issues/544#issuecomment-7186685002)。本轮未启动 Multica/Symphony；两列是可复核的流程映射，不是两端跑通报告。

中断分支：在“已经读到内容，回报是否送达未知”处断开。Multica 的完成 CAS 可避免同一 run 重复终态回报；重试会产生新运行，不能由此推断外部动作只发生一次。其 Muse 协议明确要求执行停止证据，失联时标记清理未确认。Symphony 重启后重新读取 tracker、复用工作区；保留下来的文件及旧会话身份不等于可安全重放。Keel 已有后台工具在 turn 失败后继续写入的[实测反例](https://github.com/TanglmChris/keel/issues/544#issuecomment-7125242791)。**这三条路径都仍需单独验证外部动作对账、权限/预算继承及旧端恢复后的争写。**

## 三条建议，按优先级

1. **先形成可核验的恢复门槛。** 场景：额度耗尽或宿主退出后，另一端准备接手。收益：将“旧执行已结束”“仍有工具”“无法确认”和“外部动作待核对”分别留下事实。现有基础：原投递回执、`--observe`、角色锁、迟到结果拒绝。最小验证：隔离环境让旧端启动延迟写入并发出一项可查询的模拟外部请求；触发故障，确认清理与请求结果，才启动继任；再恢复旧端，检查没有第二次写入、没有重做外部操作，未知时保持等待。Multica 的清理 pending/未确认标记及领取阻断是参考；**是否用进程组、原生终端或其他机制必须由真实宿主证据决定**。
2. **围绕原任务 ID 展示执行沿革与验收依据。** 场景：上层询问“做到哪里、谁在执行、为何等待、拿到什么”。收益：减少从聊天总结猜状态。现有基础：todo、原 thread/turn 回执、持久化 result 和 closureRecordId。最小验证：同一任务先失败、后成功、旧结果迟到；查询能区分各次执行和当前归属，原结果可离线读取，运行结束/结果收到均不自动变为验收通过。先验证现有查询够不够用，再决定是否增加接口。
3. **只对已证明安全的故障开放有界重试。** 场景：未提交便失败、配额耗尽、执行结果未知。收益：避免把短暂网络故障与需要人工处理/资源恢复的状态都变成重跑。现有基础：持久化 unknown claim、同角色串行、独立角色派工隔离。最小验证：提交前拒绝、提交后丢回执、预算不足分别注入；允许项仅在既定上限内重试，未知外部效果不重放、健康独立任务仍前进。Multica 的失败白名单与 Symphony 的退避/重读规则可参考，但不直接继承其次数和授权策略。

这些是 #544 的设计输入，尚未实施。**本轮不建议增加产品看板或引入上游框架依赖**：可见性应先由可靠的任务事实支撑。

## 来源、复用与未验证范围

Multica 当前 `LICENSE` 包含 Apache 2.0 正文和额外条件，`server/ee`、`packages/ee` 另有商业许可；不能只按 Apache 2.0 看待整个仓库。Symphony 为 Apache 2.0。这里只阅读、链接和独立分析，没有复制实现、引入依赖或分发上游程序。[Multica 原许可](https://github.com/multica-ai/multica/blob/30d2aff58d4cbc8c2b89049c153977ef1a6ae57a/LICENSE) · [Symphony 原许可](https://github.com/openai/symphony/blob/be10a1b79df723d6d7612b5651c8522704dafb2e/LICENSE)

未验证：上游实际部署、完整双宿主故障恢复、进程后代逃逸、不可逆外部效果、迁移时权限与预算的强制继承。实现和生产验收由 [#544](https://github.com/TanglmChris/keel/issues/544) 继续持有；本研究不将上述缺口报告为已交付。

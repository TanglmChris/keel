# #581：对 Keel 最有用的三点启示

2026-12-02｜**#544 下一步应先验证旧端停写和未决操作，再扩大自动切换。** Multica 有可参考的清理确认机制，Symphony 有较小的调度边界；两者都没有替 Keel 证明跨宿主接管安全。

固定源码：Multica `30d2aff58d4c`、Symphony `be10a1b79df7`、Keel `317779b9ef96` / `5.234.0`。本机安装的 CLI/插件仍为 `5.233.0`。完整提交、文件哈希和定位见 [来源索引](sources.md)；方法、许可和中断分支见 [详细证据](inspection-notes.zh-CN.md)。

| 对照 | Multica | Symphony | 对 Keel 的意义 |
| --- | --- | --- | --- |
| 任务身份 | issue 管目标，每次 run 独立留记录 | tracker issue + 单调度器 claim/run/retry | todo 与 thread/turn 已分开，继续完善沿革即可 |
| 回报与验收 | 正常完成 run 不等于 issue 验收 | 结果交回 tracker/PR，进入人工交接状态 | delivery、result、closure 分开，不能从其中一个推断全部完成 |
| 中断恢复 | 故障白名单、重试链；部分 provider 清理未确认会阻止相关后续领取 | 每 tick 先对账再派工；重启重读 issue、复用工作区，不恢复旧运行会话 | 取消请求、旧结果拒绝和真正停写需要分别证明 |
| 产品负担 | API、数据库、daemon、多端看板 | 常驻调度器、tracker、工作区、`WORKFLOW.md` | 先补任务事实，没有证据要求增加数据库或看板 |

共同小任务是“读取固定提交中的 `input.txt` → 返回 SHA-256 → 调用方比对后验收”。Multica 路径为分配 issue、runtime 领取 run、回报、人工检查；Symphony 路径为 tracker 入队、tick 启动、工具回报、人工交接。**这两端为文档与源码走读，未部署实测。**

Keel 的临时仓库实际跑了 `chat todo → chat post --reply-to → chat show → chat done`：收到正确摘要后任务仍 open，caller 显式关闭后为 closed，离线重读未改邮箱字节，产品工作树保持干净。没有调用模型或真实宿主。[原始命令与结果](keel-cli-trace.json)

1. **先验证恢复门槛。** 用于额度耗尽/宿主退出后接手，防止旧工具继续写入。已有回执、`--observe`、角色锁和迟到结果拒绝可复用。最小验证：隔离旧端延迟写入并发出可查询的模拟外部请求；故障后核对停写和请求结果，未知则等待；继任后恢复旧端，验证没有争写或重复外部效果。参考 Multica 的清理 pending/未确认状态，机制仍需真实宿主证据决定。
2. **围绕原任务 ID 查询执行沿革。** 用于回答谁在执行、为何等待、拿到什么。已有 todo、原 thread/turn、result 和 closureRecordId。最小验证：一次失败、一次成功、旧结果迟到；查询可区分执行与归属，结果可离线读取，运行结束不自动验收。先验证现有接口，再决定是否扩展。
3. **只对安全故障开放有界重试。** 用于区分提交前拒绝、额度不足和提交后丢回执。已有 unknown claim、同角色串行及独立派工隔离。最小验证：三种故障分别注入；安全项按上限重试，未知外部效果不重放，独立健康任务仍前进。参考故障白名单与退避，不直接继承上游次数和权限策略。

这是 [#544](https://github.com/TanglmChris/keel/issues/544) 的设计输入，尚未实施。生产双宿主恢复、外部效果对账及权限/预算继承仍未验证。没有复制上游实现或引入依赖；Multica 的许可含额外条件，不能仅按 Apache 2.0 理解；Symphony 为 Apache 2.0，详见证据中的原许可链接。

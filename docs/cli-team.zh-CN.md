# Keel 托管执行

[English](cli-team.md)

`portable-project-check` 使用 Codex 与 AGY 启动投影，未启动真实会话。对照 Keel 6.1.0，无角色样例的提示保持 501 字节。带指南的评审检出从 526 增至 625 字节，包含绝对路径。未新增宿主调用。指南省去一次人工查路径，便条仍需主动查看。宿主能稳定提供相同检出、方法和本地便条计数后，可移除重复提示。原生规则重载仍需手动核对。

## 核对职责与项目验收

用 `keel role` 和 `keel context` 核对当前检出。把项目指南和验收脚本纳入 Git，换宿主后直接复跑。上一个 tick 结束后可由调用方切换执行端，新尝试分配新 record。遇异常先核对原 record、外部效果和验收证据，由负责人决定是否继续。

绑定 `review` 的检出可在 `keel/roles/review.md` 链接项目方法。从 Keel 6.2.0 起，context 和 SessionStart 只提示路径，索引应在检出内且可读。例如评审者阅读项目技能，只检查 `result.txt`，交由负责人签收。在无插件的项目中，把 `grep -Fxq ready result.txt` 写进 `check.sh`，让文件只有一行 `pending`，运行 `sh check.sh` 应退出 1，改成 `ready` 后应退出 0。

从 Keel 6.2.0 起，用 `keel worktrees --role review` 列路径，星号指当前检出。到目标目录用 `keel role --expect review` 核对，失配返回非零，目录不变。Codex CLI 0.177.4 的 /cd 按 manual 处理，未证实规则重载和可写根切换。有疑问时用 `codex -C "/绝对路径"` 新开会话，核对 `pwd`、项目指令与可写范围，重跑 `keel context`。

在另一检出执行 `keel role --share review` 可共享职责，可重复执行。失效时核对原绑定。共享不授予角色权限或托管执行身份。

换会话前运行 `keel note check` 核对本地改动、上游和任务状态。用 `printf '先等试点确认，再重构' | keel note save --title 试点` 保存决定。用 `keel note list` 和 `keel note show <id>` 复核分支、基线或角色变化。仅 `keel note clear <id>` 清除该份。便条保存在工作树私有 Git 目录，独立于提交和旧 shift。删除工作树前先复制需要的内容。

context 和 SessionStart 仅提示本地便条数和 `keel note list`。主动查看正文，便条不会选择任务或覆盖 HANDOFF。

工作流结果不可用时，分开核对投递、执行和结果。阻塞原因可能为 `resource-exhausted`，失败原因可能为 `model-unavailable`。未知状态保留待核，和负责人核对原回执及外部效果。子代理的观测不能单独证明完成。

## 跟踪交付目标

接单时创建目标。截止时间使用带时区的 ISO 格式，预计耗时单独填写，两项均可省略。

```bash
keel workflow goal start --id package-42 --title 'Deliver package' --owner maint --acceptor release-owner --criteria 'Package smoke test and sign-off' --deadline 2026-12-14T09:30:00+08:00 --estimate-minutes 45
keel workflow goal attempt --id package-42 --record package-42.a1 --role worker
keel workflow goal observe --id package-42 --record package-42.a1
keel workflow goal evidence --id package-42 --evidence qa/run-42.json
keel workflow goal accept --id package-42 --actor release-owner --evidence qa/run-42.json
```

在派工所用工作树上登记每次尝试的托管角色。随后可从同一份本地仓库的任一工作树检查。角色的原工作流结果提供执行和回执证据。手工任务登记时省略角色。使用 `observe --phase received --evidence <reference>` 记回执，或用 `--phase failed` 记失败。项目负责核验签收人和证据。收到回执后，目标仍待签收。

在 `keel/delivery-goals.json` 中设置 `{"receiptThreshold": 0.5}`，指定新目标的无回执提醒阈值。用 `goal extend --id <id> --deadline <ISO timestamp> --reason <text>` 追加延期记录。`goal show` 和 `goal list` 显示总用时和无法归因的间隔。数据通过 Git 公共目录在本机不同工作树和宿主间共享。

受信宿主可轮询 `keel workflow goal alerts --refresh --json`，发送前重核状态，使用提醒 ID 去重，发送后执行 `keel workflow goal ack --id <goal> --alert <alert-id>`。宿主未启用轮询时，下次运行 `keel context` 或检查提醒时显示待处理项。`ack` 只确认提醒，业务签收用单独命令。

## 核对交付收尾

合入或交接前将交付包保存为 JSON，用 `keel workflow closeout track --file package.json --json` 登记。

```json
{
  "issue": "team/project#42",
  "task": "1.1",
  "candidate": "35dde50fb85f1e74a52e40dca28bbbd5a42db29a",
  "prs": [{"pr": "team/project#46", "target": "main", "head": "35dde50fb85f1e74a52e40dca28bbbd5a42db29a"}],
  "related": [{"issue": "team/dependency#21", "state": "closed"}],
  "change": "prepare-package",
  "goal": "package-42",
  "attempt": "package-42.a1",
  "owner": "maint",
  "trigger": "核验安装包并取得 release-owner 签收。",
  "refs": ["refs/heads/scratch/package-42"]
}
```

用 `closeout check --dry-run --json` 通过 `gh` 读取 GitHub 当前状态并检查目标的原始回执。附加的合入条件填入 `prs`，父子单依赖填入 `related`，本地临时 Git 引用填入 `refs`。Keel 会报告保留引用、检出引用和有未提交改动的工作树。无需 OpenSpec 的工作将 `change` 设为 `null`。使用 OpenSpec 时，在保留候选原始变更证据的检出中检查。只有归档而缺少原始证据时，检查会列出缺口。

审阅确切候选后，已登记的签收人用 `workflow goal evidence` 和 `workflow goal accept` 登记并签收检查输出的 `acceptanceReference`。换候选后重新签收。用风险 ID 去重，处理提醒后执行 `closeout recover --id <id> --ack <risk-id>` 保存当前 issue 状态和提醒确认。延期、重复或被取代的决定用 `closeout disposition --id <id> --state <state> --reference <decision>` 记录。`context` 仅读取本地对账入口。

原 issue 所属仓的默认分支须在 `keel/config.yaml` 声明 `issue-close:owner/repo`，可限定工作树角色。用 `closeout close --id <id> --dry-run` 检查当前证据，逐次确认关单后执行 `closeout close --id <id> --confirm <digest>`。证据或权限变更后重新预览。每张 issue 指定一位操作者。Keel 先持久记录请求再提交，并回读 issue。中断或重开后，用 `closeout check` 核对日志和当前状态。保留日志并由 issue 负责人核实结果，再决定后续操作。

## 交付后盘点分支

交付后用 `keel branches inventory --json` 查看本地分支、缓存的 origin 提交、已知负责人和检出。手动核实开放 PR 和远端时效。补丁或目录树相同仅是线索。长期分支用 keel/config.yaml 的 `branches.keep` 保护。盘点不拉取、不删除。

已授权的 `keel branches prune` 在删除前通过 `gh` 核验 GitHub 开放 PR 的源和目标。未知网络托管方、拉推地址不一致、查询失败或开放 PR 达 1000 个时停止删除。本地文件远端无需托管查询。保留提交已变化或已检出的分支。核对输出的恢复命令。

## Keel 6.2.0 的托管 Codex 角色换代

新建 Codex 托管线程的标题包含角色、代次和 UTC 创建时间，精确到分钟。旧 handover 命令用短线程标识表示接续。恢复和压缩都会保留已有标题。派工始终使用经核验的登记。

在登记检出执行 `keel codex doctor --role worker --json`。只读检查不会恢复线程。分别看状态和策略核验结果。未加载、身份不明、待核回执、登记冲突、队列、目标或后台终端都会阻止换代。已登记前台或已升级登记需要单独审批。执行 /clear 新建聊天不会转移角色。

1. 先暂停独立写入方，用 `keel codex reset --role worker --json` 或 `keel codex retire --role worker --json` 预览，核对线程、代次、端点和检出。
2. 在同一命令上追加预览返回的 `--confirm <digest>`。原状态有变请重新检查。若只读接口不提供有效权限，确认后可对已核验且已加载的空闲原线程使用带 `excludeTurns` 的 `thread/resume` 比对权限。不会激活冷原线程。换代在同一宿主创建空线程，不复制登录材料、旧对话或交接便条。
3. 再次检查 doctor。退休后禁止投递。历史结果用 `keel workflow result --role worker --record <原编号> --json` 查询。中断后保留日志，核对原因后仅可用原确认值接续已记录的接任线程。缺失身份、残留进程锁或权限漂移时需要人工核实。不要删除声明重发。

原生证据来自隔离的 Codex 0.177.4 空线程。历史、并发和中断恢复用隔离宿主替身验证。

前台接任获得单独批准后，请先暂停两个线程的独立写入方。用 `keel codex adopt --role worker --thread <id> --generation <n> --json` 检查目标、端点和当前代次，再追加 `--confirm <digest>`。两个线程须在原端点空闲，目标须见于当前账号。若只读接口没有返回有效权限，确认时可对已加载线程用 `thread/resume` 的 `excludeTurns` 核验。操作保留目标的设置和会话记录。接任后用 `keel codex doctor --role worker --thread <id> --generation <n> --json` 核对新登记。两种投递命令都须为该角色传入 `--generation <n>`。历史结果继续用原编号查询。接任线程需单独核验才能使用部署专用工作流契约。

对已登记且使用 Codex 0.173.0 的 E1 角色，接任保留原登记已核准的受限权限配置。核对两个线程的有效策略与原登记一致，并用 `keel codex inspect-upgrade` 和 `keel codex upgrade` 对接任线程单独完成 E1 登记。历史结果继续按原编号读取。新投递使用新登记凭据，并传入 `--generation <n>`。

可用隔离原生样本复核：

```bash
KEEL_E1_CODEX_BIN=/absolute/native/codex-0.173.0 python3 -B scripts/test_codex_workflow_e1_native.py --adopt
```

## 从旧版迁移

聊天、邮件、巡查派工、换班和本地系统资源管理已经退役。停用旧的消息桥和调度入口后再替换生产版本。
已有角色登记、执行回执和历史记录仍在 Git 公共目录。部署方接手作业并发、磁盘和配额监测。
仍依赖本地 `cpu-heavy` 租约的工具链应先换到自己的资源保护，再升级该环境的 Keel。
使用 `keel role --set <name>` 绑定工作树，派工方只用明确的宿主执行命令。

## 项目旁的 Codex worktree

选择主 checkout 旁的目录和一个新任务分支。默认从所选 checkout 的 HEAD 创建，
也可用 `--base <ref>` 指定其他本地提交。相对目录以 `--repo` 所选 checkout 为基准。

```sh
keel worktrees add --repo /path/to/project --path ../project-worktrees/review --branch codex/review --json
codex -C /path/to/project-worktrees/review
```

将第一条命令返回的 `path` 传给 Codex。要绑定 Keel 角色，在该工作树中运行
`keel role --set review`。用 `keel worktrees --repo /path/to/project`
查看全部工作树及角色绑定。再次使用现有工作树时运行 `codex -C <path>`。

创建需要未占用的目录和分支。结束 Codex 会话后，用 `git -C <path> status`
检查并保留本地改动，再用 `git -C /path/to/project worktree remove <path>` 清理。
普通移除会拒绝有未保存改动的工作树，并保留分支。若角色绑定仍残留，

Codex Desktop 的 Worktree 模式和 Handoff 在 `$CODEX_HOME/worktrees` 管理其工作树。
这里创建的 Git 工作树用于 CLI 流程。

## 派工并读取工作流结果

托管 Codex 和 AGY 角色使用相同的命令。传角色工作树、角色名和唯一执行编号，重查和重复提交使用原编号。

```sh
keel workflow deliver --repo /path/to/role-worktree --role worker --record package-42.a1 --text 'Review the fixed candidate' --json
```

`submission.state` 返回确认、等待、阻塞、未知或拒绝。原执行归属仍可核实的重复提交支持离线确认。
提交结果未知时，先查询原执行。Codex 0.175.0 和 0.177.1 的新执行即使丢失原生响应，结果命令也能从原线程近期历史里按已记录的
消息标识定位原回合。用相同的文本重复提交可保存原回执，供以后离线确认。证据缺失或有歧义时，状态保持未知。
这些操作均不会重发输入。审批沿用角色已登记的宿主策略。要求单宿主限定契约的调用方继续使用原派工契约。

用同一角色和原执行编号读取结果。

```sh
keel workflow result --repo /path/to/role-worktree --role worker --record package-42.a1 --json
```

- `delivery.state` 表示投递回执，取值为 `acknowledged`、`unobserved` 或 `unknown`。
- `execution.state` 按已有证据报告 `running`、`completed`、`failed`、`blocked` 或 `unknown`。
  Codex 明确报额度耗尽，或 AGY ACP 返回 `max_tokens`、`max_turn_requests` 时，均报告
  `blocked`，原因为 `resource-exhausted`。AGY 权限阻塞返回 `permission-blocked`。
  显式 AGY 工作流的原生 `refusal`、`cancelled` 分别显示 `failed`，原因为
  `refused`、`interrupted`。已保存的终止事实可离线查询，部分输出不会作为结果返回。
  原 Codex 回合明确返回 `modelNotFound` 时，执行显示 `failed`，原因为 `model-unavailable`。
- `result.state` 取值为 `available`、`pending`、`unavailable` 或 `unknown`。
  只有 `available` 携带 `text`。

执行完成后可能没有有效结果。AGY 已保存的结果可以离线读取。Codex 端点不可达时，保留已确认的投递回执，
未证实的状态显示为未知。遇到登记冲突时，结果也显示未知。查询不会启动回合或写入回执。交付物仍由上层工作流
自行验证和验收。

结果命令加上 `--observe` 会额外返回原生线程的 `backgroundTerminals`。即使执行已完成且结果可读，
`present` 仍表示观察到后台终端。清单为空且没有后续页时返回 `none-observed`。观测不可用或宿主为
AGY 时返回 `unknown`。同一选项还返回 `approval`。原回合仍在执行且宿主报告正在等待审批时，
返回 `waiting`。活动线程提供了状态标记但未报告等待审批时，返回 `none-observed`。
历史回合、证据不可用或宿主为 AGY 时，返回 `unknown`。审批由宿主处理。部署方须验证旧写入端
确实退出或已隔离，再给后继写入权限。

在 Codex 0.177.1 上，新的原生客户端可以向仍在运行的同一 App Server 调用
`thread/resume`，附着原线程并收到待审批请求。App Server 崩溃后重启的实测中，原投递
仍有回执，`execution.reason` 为 `interrupted`，`approval` 为 `unknown`。决定怎样接续前先查原回执。
统一查询只读取状态，审批由原生客户端呈现并由操作人处理。

## Keel 托管的 Codex 角色

从 5.231.12 起，在同一仓库的任一工作树运行 `keel codex list --repo <path> --json` 即可读取本机登记。`roles` 按角色名排列，每项包含 `role`、`worktree`、`thread`、`socket`、当前有效的 `parked` 和登记 `state`（`managed` 或 `invalid`）。异常项附 `error` 代码，缺失的身份字段为 null。命令成功时也可能列出异常项；空登记返回 `{"roles":[]}`。查询全程离线，保全未读消息和回执。需要核对宿主实时状态时另用 `status`。

每个角色使用独立 Git worktree。用正确的网络环境启动 `codex app-server --listen unix:///path/to/team.sock`，或使用现有托管守护进程。Keel 只连接指定主机，失败时不会另起服务：

```bash
keel codex start --repo /path/to/role-worktree --role worker --socket /path/to/team.sock --json
keel codex status --repo /path/to/role-worktree --role worker --json
keel codex list --repo /path/to/repository --json
keel codex handover --repo /path/to/role-worktree --role worker --note "已完成、待完成和授权边界" --json
```

未指定 `--socket` 时，start 使用 `$CODEX_HOME/app-server-control/app-server-control.sock`，通常位于 `~/.codex/`；后续调用使用记录中的端点。按已登记角色显式投递。

成功的 `start` 和交接后继线程会先获得与角色同名的原生线程名称，再被登记为已托管。原生元数据写入会持久化空白线程，不启动隐藏的模型回合，因此首次投递可以晚于创建连接关闭和宿主卸载。命名或身份校验失败时，已创建的编号保留在待初始化记录中。旧空白编号若已丢失且没有 rollout，便无法恢复；Keel 保留注册并报告错误，不静默换成新编号。

需要指定线程级审核者时，在创建角色时显式选择：

```bash
keel codex start --repo /path/to/role-worktree --role worker --socket /path/to/team.sock --approvals-reviewer auto_review --timeout 30000 --json
```

`--approvals-reviewer user|auto_review` 只用于 `start`。`user` 将批准请求交给用户，
`auto_review` 使用原生自动审核；两者都保留 `on-request` 与 `workspace-write`。
显式选择写入角色记录，并由冷派工和交接后继线程继承。Keel 在报告已托管前，
通过原生 `thread/settings/update` 持久化选择，空白线程也不需要模型预热。
不传该参数的调用保持原有行为。宿主必须支持原生 reviewer 与 settings API；
显式选择审核者的角色使用 experimental API 协商。

原生返回的审核者、批准策略或 sandbox 不符时，在启动工作前报错。
持久化失败会保留原线程或后继线程的待定编号，供后续核实；创建回执超时仍视为
结果未知，不自动重试。显式 `--timeout` 控制每个 RPC 的预算，示例为冷启动预留
30 秒。失败后先核对保留记录与宿主的实际结果，再决定下一步。

显式投递用 `keel codex deliver --role worker --record <稳定编号> --text <内容>`，同时指定工作目录。相同编号只启动一个工作回合；结果不确定时保留 pending，不自动重试。忙碌时返回 waiting，等待明确的后续调用。需要批准的操作仍在原生 Codex 界面处理。宿主不可达时明确报错，不创建替代会话。新记录遇到身份已核实且确实归 Keel 所有的 notLoaded 线程时，会恢复同一线程并重新核验，忙碌则等待。已投记录直接返回原声明，不为去重而恢复；未知声明继续拒绝重放。冷恢复默认预算为 15 秒，显式 `--timeout` 仍优先。现有桌面聊天和换班不因此获得自动恢复。创建或交接结果不确定时先核实宿主和保留的记录，不要删记录重试。

确属 Keel 的角色发生原生 cwd 漂移时，可显式运行 `keel codex recover --repo /path/to/role-worktree --role worker --json`。它只在登记端点通过原生 resume 恢复原线程的 cwd/runtime workspace roots，不迁端点、不接管桌面聊天。活跃线程返回 waiting，不执行 resume。原生 writer 拒绝、状态未知、策略或身份不符及超时都需核查；失败或未知的恢复可能已改变原生 cwd，但角色记录、历史和投递声明保持原样，不启动模型回合或替代线程。成功会核对原 ID/cwd，以及已登记/迁移角色的原生策略快照；旧式角色仍核对 on-request、workspace-write 及显式 reviewer；后续授权投递应验证真实执行目录。该命令不修复 App 项目或侧边栏归属，也不绕过其它仍存活的 writer。

交接使用 `keel codex handover`，旧会话和说明保存在托管登记记录中，后继在下一次收到定向任务时获得说明。专用前台原线程需经过下方显式登记计划，不自动发现或接管桌面聊天，不改变 hook 信任；未实测的守卫与压缩能力仍为 manual。实际双角色验收及限制见 `docs/codex-validation.md`。


用 `keel codex status --repo <path> --role <role> --record <id> --json` 查询单条投递回执。宿主离线时仍可读取本地登记。已确认投递会返回记录中的原线程和回合。旧回执可能缺少原线程并返回 null。未知提交保留原登记，任务验收仍需实际结果的证据。

加上 `--observe` 可从已登记的端点读取原生轮次。`observation.state` 对有明确类型的额度耗尽返回
`resource-exhausted`，其余返回已知的原生轮次状态或 `unknown`。独立的 `backgroundTerminals`
字段返回 `present`、`none-observed` 或 `unknown`。这些是查询当时的观察结果。轮次终止或清单为空
都不足以确认旧执行端已经停写。

### 按工作流执行编号读取结果

工作流为每次执行分配唯一编号，保存它与业务任务 ID 的对应关系，并选用现有的托管角色。

```sh
keel codex deliver --repo /path/to/role-worktree --role worker --record package-42.a1 --text '评审固定候选' --expect-result --json
keel codex result --repo /path/to/role-worktree --role worker --record package-42.a1 --json
```

首次投递在启动原生回合前记录结果请求。已有普通投递或聊天记录无法补登记。
结果命令核对原角色、端点代次、回合和最终答复，在投递回执旁返回 `resultObservation`。
`available` 带 `text`，`pending` 表示原回合仍在运行，
`unavailable` 表示已知无结果或回合失败，`unknown` 表示提交、归属或原生观察存在不确定性。

工作流保存已接受的结果，并依据交付证据判断是否关闭任务。读取结果无需聊天记录，
不会启动回合，也不会在 Keel 写入结果缓存。历史聊天记录仍保留在磁盘。

#### 历史工作流验收基线

已有的单宿主试点使用 `@christang/keel@5.234.1`。执行编号在同一个 Git 公共目录内的
本地托管角色登记中去重。Keel 不会按时间清退回执；只要原声明仍在，重复使用同一编号就会
保留原回合。宿主不可达时用 `keel codex status --record` 读取本地回执。
换一个角色或独立检出，同一字符串可能形成自己的声明。
提交不明确时保留原声明，先核对原执行再考虑另一次执行。

在 `v5.234.1` 标签的检出目录运行公开 CLI 夹具。

```sh
node --test --test-name-pattern='workflow result' scripts/test_codex_host.js
```

夹具不会调用真实模型。它检查首次投递、同编号重复、对已有记录补登记的明确拒绝、提交未知时
拒绝重放，以及按原生回合与执行编号匹配结果。模拟端点断开后，原回执仍可读，结果观测显示未知。

在 PATH 上使用 Codex CLI `0.173.0`，运行真实宿主的边界样本。

```sh
python3 -u openspec/changes/archive/2026-11-24-observe-managed-codex-delivery/evidence/native_probe.py .
```

样本使用隔离 Git 工作区和本地回环提供方。原回合报告额度耗尽时，旧工具仍在写；样本记录最后一次
写入后才观察到终端清单为空。端点断开后，终端清单变为未知。实际工作流交接前要验证旧端停写
或隔离，并核对在途操作的实际效果。任一证据缺失时保留阻塞状态。

### 原地升级已有托管 Codex 角色

从 `@christang/keel@6.0.0-rc.6` 起可用，预发布通道为 `retirement`。固定精确包版本和本机 Codex 0.173.0 App Server。
先查 `keel codex list` 和 `capabilities`。已支持的登记沿用原 ID。已有角色重复登记会被拒绝。
如需换端点，先完成迁移并核清未决状态。迁移完成后仍须单独批准 E1 登记。

冻结全部输入，包括定时任务、前台和旧客户端，核对停写及在途操作的实际效果。
固定独立受控的端点进程、绝对 Unix socket 路径、持久化 Codex home、原线程 rollout、策略、检出和 Git 公共目录。
在受控空闲重启后确认原 ID 仍可读。单凭不同的 socket 路径无法证明进程独立。
原历史丢失时停止升级。计划放在检出外全新的私有文件中。

```sh
keel codex inspect-upgrade --repo "$tree" --role "$role" --thread "$thread" \
  --socket "$socket" --authority "$approval_reference" --json > "$plan"
```

检查可加载原线程，模型回合数应保持不变。核对计划 ID、角色、工作树、线程、端点、版本、沙箱、
工作区根、审批策略、审核者、历史条数和摘要。授权引用记录部署方对这组身份的批准。批准后执行以下命令。

```sh
keel codex upgrade --plan "$plan" --json
keel codex capabilities --repo "$tree" --role "$role" --json
keel codex status --repo "$tree" --role "$role" --record "$old_record" --json
```

核对 E1 为 supported，且 `registration` 等于计划 ID。验证旧回执后，用该 ID 和新的执行编号按下节派工。
后续迁移须重新审批。响应丢失时先查 capabilities，同一已提交计划重复执行返回 `already-upgraded`。
结果未知的原尝试保留待查，禁止盲重发。重启后复核端点进程归属、原身份、策略和能力，再开放输入。

登记和历史仍与升级时一致、输入仍冻结时，可用
`keel codex rollback-upgrade --plan "$plan" --json` 精确撤回本次升级，再查能力与旧回执。
发生后续活动时保全登记，暂停写入并逐项核对原记录。旧版客户端仅用于回读，切换版本无法撤回登记。
端点回迁须另做已授权的迁移。

交接后如需同名角色和全新登记，使用具有独立 Git 公共目录的 clone、独立持久化 Codex home 和专用端点。
新身份重新授权，旧证据留在原库。关联工作树共享登记，独立克隆之间各自去重。

隔离的两次重启验证可运行 `KEEL_E1_CODEX_BIN=/absolute/native/codex-0.173.0 python3 -B scripts/test_codex_workflow_e1_native.py --upgrade`。

### 单宿主工作流合同（E1）

选择声明 `keel-codex-workflow/v1` 的候选构建。基线为 Keel 5.234.1，已验证的宿主是
同机 Codex 0.173.0。部署固定候选构建摘要和原生可执行文件。原 5.234.1 发布包可继续读
旧回执和结果，无法接收 v1 投递参数。

已有托管角色按上节原地升级，未登记的专用线程按下文登记。派工前用 `capabilities --json` 核对 `state: "supported"`、
合同、原生版本、登记计划 ID、角色、工作树、原线程和 socket。部署方独立锁定原生权限配置
和端点进程。投递时提交已批准的登记计划 ID 及请求的 64 位小写 SHA-256。请求的规范格式
由调用方固定，关联当次任务、基线和写入范围。Keel 另算提示原文摘要，并在首投时复核原生
版本和已登记策略。

```sh
keel codex capabilities --repo "$tree" --role "$role" --json
keel codex deliver --repo "$tree" --role "$role" --record "$attempt" --text "$prompt" \
  --expect-result --workflow-contract keel-codex-workflow/v1 \
  --registration "$approved_plan_id" --request-digest "$approved_request_sha256" --json
keel codex status --repo "$tree" --role "$role" --record "$attempt" --observe --json
keel codex result --repo "$tree" --role "$role" --record "$attempt" --json
keel codex view --repo "$tree" --role "$role" --record "$attempt" --json
```

范围限同一个 Git 公共目录内的原角色登记。原声明保留期间，同一规范请求及原文重复提交，
`already-delivered` 直接回读原回执，宿主离线也可读取。摘要或原文冲突、旧声明未按
v1 登记、宿主版本不匹配，均拒绝此次 v1 投递。受理回执不明确时保留原编号和
`unknown`。混合版本切换期间，由部署方关掉旧客户端的写入入口。

`viewObservation` 在证据可用时显示准确原回合。只读前台可调用该命令查看，线程无需
恢复，入口不提供发送文本的操作。部署冻结还要覆盖能直接向原生端点输入的客户端。
投递回执、`resultObservation` 和 `stopObservation` 各自独立。Keel 的停写观测为
`unknown`，原因为 `deployment-proof-required`。回合结束、终端清单为空或端点掉线，
仍需部署方证明受控写入域已全量停写或撤权，并核对实际效果。工作流负责业务签收。

使用真实二进制在候选检出复跑隔离 Linux 工装。样本使用临时 Git 仓、已核实归属的 Unix
端点、专用写目录和回环模型。样本核对部署入口冻结后的前台输入、原回合已完成时仍存活
的工具子进程，以独立进程退出证据和文件摘要核验最终停写。可选混用宿主已用 0.174.0 实跑。

```sh
KEEL_E1_CODEX_BIN=/absolute/native/codex-0.173.0 \
KEEL_E1_MIXED_CODEX_BIN=/absolute/native/codex-0.174.0 \
python3 -B scripts/test_codex_workflow_e1_native.py
```

## 原生共享桌面接入

Keel 5.230.0 已在 Linux App 26.1023.51421 与原生后台 0.167.2 上实测。
默认桌面 App 的 stdio 执行端与独立 daemon 是不同 writer，即使都能列出同一历史。
前台 App 必须连接托管角色使用的同一原生后台；置顶或读到 ID 不代表共享执行。
这是显式原生宿主配置，Keel 不自动切换。其它 App 版本及 macOS 需各自验证。

已实测版本可通过独立资料目录和进程级 WebSocket 地址接入，不必重启现有 App。
先选择私有目录、已安装的 App 程序，以及已运行且可访问模型的团队后台绝对 socket
路径。执行、凭据与配置归原生 daemon；Keel 不另起投递器或改变原 App 的连接。

```sh
CODEX_ELECTRON_USER_DATA_PATH="/path/to/private-team-profile" \
CODEX_HOME="/path/to/private-team-home" \
CODEX_APP_SERVER_WS_URL="ws+unix://localhost/absolute/path/team.sock:/rpc" \
/path/to/installed/ChatGPT --user-data-dir="/path/to/private-team-profile"
```

目录必须专用于该窗口；相同资料目录已有实例时，启动可能转给旧实例。
强制 CLI 的配置会使原生 URL 路径失效。实际核对连接和角色身份后才执行任务。
不要复制认证文件来补私有资料目录的登录。测试私有目录中的可选 ChatGPT Local Work
执行器未认证，本次 Codex 接入验收不代表那项独立功能可用。

私有前台目录**不隔离后台项目信任**。打开新项目可能在后台配置中登记信任；应由
所有者审查，不能承诺全局零变化。本次测试发现该差异后暂停，获得仅临时测试项的
明确授权，最后恢复了原配置精确哈希。生产项目的信任条目不得作为清理被静默删改。

仅在原执行端的真实回合和工具完成、旧 writer 释放后使用现有 owned 角色 ID，保留
登记端点、历史与声明。`recover` 仅在同端点恢复 cwd，不迁端点。其它 daemon 的
notLoaded 或 goal:null 不证明原 App 空闲。writer 拒绝、操作结果未知或身份不符时
停止恢复，不强行接管、不删除注册、不创建替代 ID。

前台忙时，托管投递返回 waiting，后续 tick 再试。此 App 在后台忙时使用原生
**引导（Guide）**更新当前回合，可能改变预期回答，不保证排成一个独立任务。
独立工作应使用稳定定向记录，在空闲后正常托管投递。原生 queue/add 对同一客户端
UUID 会重复入队，不能代替托管声明账本的幂等性。

上线前必须实测前台输入/后台接续、双向忙碌、原 ID/cwd/策略/声明保留，以及该 App
正常关闭时后台继续执行，再重开核对真实回复。仅在专用窗口的已接收回合和工具结束
后正常关闭它，原生后台保持运行。回退为安全正常退出该窗口，再用不带上述进程变量
的原启动器；无法安全退出时保全并报告，不强杀、不重启后台、不重置全局配置。
原先全 App 空闲后重启的路径仍需其独立明确授权。参见
[真实宿主证据](codex-validation.md)与 [#541](https://github.com/TanglmChris/keel/issues/541)。

## 显式登记已授权的前台原线程（#547）

先在原独立工作树用 `keel role --set review` 绑定唯一角色。部署所有者须已授权
明确的原线程、工作树、角色和端点；`--authority` 记录该授权来源，属于调用者声明，
不验证 ACL，也不从名称或普通 DM 推断授权。不要用 `start --thread`，start 会创建新线程。

```sh
keel codex inspect-registration --repo /path/to/owned-worktree --role review --thread ORIGINAL_THREAD_ID --socket /path/to/selected.sock --authority https://example.com/approved-role-list > /tmp/owned-registration.json
cat /tmp/owned-registration.json
keel codex register --plan /tmp/owned-registration.json --json
```

检查只通过原 ID 重新接入原生上下文，不覆盖设置、不发模型请求、不创建替代线程；
原生 resume 可能加载或订阅该线程。同一执行端的活跃线程可登记，无需人为等待全局空闲。
执行时重核唯一规范角色绑定、原生审批/reviewer/沙箱/roots、原身份和当前/历史/待定线程
冲突，再以无覆盖的原子方式登记，不重写现有记录或绑定。计划含端点和身份摘要，请私存。

后续空闲/冷投递及恢复使用原生策略快照。只读 review 保持只读，策略漂移则拒绝，
不扩大权限。已登记前台的 `handover` 拒绝创建替代线程；后继流程需单独授权。
派工方应依据原生回合和产物独立核验交付。

## 迁移单个自有角色端点（#546）

部署所有者须在交接期间管住该源角色的新输入准入：让实际回合、工具和输入正常完成，
保留待定投递声明，并将前台实际接到批准的目标执行端。这不是全 App 空闲要求。
CLI 无法阻止独立前台新输入，也不改变 App 接线；外国宿主的 notLoaded 不证明源已释放。

```sh
keel codex inspect-migration --repo /path/to/owned-worktree --role worker --to-socket /path/to/approved-target.sock --authority https://example.com/approved-migration > /tmp/owned-migration.json
cat /tmp/owned-migration.json
keel codex migrate --plan /tmp/owned-migration.json --json
keel codex migration-status --plan /tmp/owned-migration.json --json
```

计划固定旧登记摘要、身份、完整分页持久历史及有效策略。检查和执行都会在记录迁移意图和
源端退订前读取目标身份及完整分页历史。原生版本之间缺少历史字段也会导致校验失败。
迁移要求源实际空闲、输入队列和后台终端为空且无 Goal。持久记录意图后，仅取消自己的源订阅，
再等待源端报告同一线程为 `notLoaded`。默认等待上限为 75 秒。显式传入的 `--timeout <ms>`
同时限制卸载等待和单次 RPC。超时后保留原登记供核对。目标接入仍由原生 writer 保护裁决，
并要求保留相同的持久 ID、历史和原策略。
登记只改端点并追加迁移审计，原历史、自定义字段和全部投递声明保留，未知声明仍禁止重放。
旧式默认角色迁移后的投递和恢复同样核对审计中的策略快照。

意图记录后的失败表示**结果未知**，不代表原生状态已回退。先检查 `migration-status`；
重复 migrate 不会自动重做交接。核对结果后，才显式使用
`migrate --plan /tmp/owned-migration.json --reconcile`。它核已加载的目标原线程、源释放、
原已完成历史前缀和有效策略，再比较登记并提交，不打断目标的新工作。目标未加载时拒绝，
不重新获取 writer；部署所有者须先按自己的原生恢复授权核验并接入该原 ID，再核查。
登记有并发变化时检查冲突，不手改或替换记录。登记已提交但最终日志中断时，可在精确匹配
后仅补完状态，不重写登记。

原生冷加载可能把空的内建 profile 来源补成 `:read-only` 或 `:workspace-write`；
仅归一化相匹配的隐式表示，审批、reviewer、沙箱字段、roots 和自定义 profile 仍须一致。
空线程在首个真实回合前可能未持久化显式审批；策略变化就拒绝迁移，不热身或自动修策略。
前台接线、项目 trust、服务布局与生产操作仍需各自明确的部署授权。

## 基于按需 ACP 的 AGY 托管角色

对于 Google Antigravity（`agy`），Keel 不维护常驻守护进程，而是按角色持有 `<Git common dir>/keel-chat/agy-roles/` 下的独占文件锁，按需拉起 `agy acp --stdio --sandbox --disable-telemetry` 子进程完成串行投递与交接：

```sh
keel role --set worker
keel agy start --repo /path/to/worktree --role worker --mode auto --json
keel agy list --repo /path/to/worktree --json
keel agy status --repo /path/to/worktree --role worker --record <id> --json
keel agy handover --repo /path/to/worktree --role worker --note "<交接说明>" --json
```

- `keel agy start` 要求角色在 `roles.json` 中唯一绑定到当前工作树，默认使用 AGY 原生 `default` 模式（可通过 `--mode default|accept-edits|auto|plan` 显式声明并持久化，在每次 `deliver` 与 `handover` 时重新应用），始终启用 `--sandbox`，且绝不传递 `--dangerously-skip-permissions`。
- `keel agy deliver` 在客户端基于 `session/list` 强校验 `cwd` 归属，持久化 `pending` / `delivered` / `permission-blocked` 声明防止重复执行，持锁并发调用直接返回 `{ state: "waiting" }`。
- 后台无交互投递期间若收到 `session/request_permission`，Keel 一律回复取消、记录为 `permission-blocked` 交由人工介入并返回非零退出码。
- 托管 AGY 角色是专用后台会话，不建议与前台交互式终端并发共用同一个 `sessionId`。

### 读取 AGY 显式工作流结果

使用工作流选定的执行编号向已有托管角色投递。可选的结果契约沿用 Codex
显式结果的 `attemptId` 和 `result` 字段。

```sh
keel agy deliver --repo /path/to/worktree --role verify --record build-42 --expect-result --text "阅读已批准的构建摘要。" --json
keel agy result --repo /path/to/worktree --role verify --record build-42 --json
```

原生会话的提示正常结束后，Keel 将匹配的 JSON 答复保存在原执行回执中。
结果命令离线读取该回执。有效结果为 `available`。没有匹配答复或工具权限被拒时为
`unavailable`。提交不确定、声明损坏或执行归属未确认时为 `unknown`。
同一编号再次投递会沿用原回执。业务验收和恢复仍由工作流负责。

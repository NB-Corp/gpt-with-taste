<p align="right">
  <a href="README.md">English</a> · <strong>简体中文</strong>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-banner-zh-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/hero-banner-zh-light.svg">
  <img alt="GPT with Taste — 敢做判断。保有审美。少些繁文礼节。" src="assets/hero-banner-zh-light.svg" width="100%">
</picture>

<h1 align="center">GPT with Taste — 让 GPT-6.2 开口说人话：敢做判断、保有审美、少些繁文礼节</h1>

<p align="center">
  一套面向 12 个编程宿主的行为配方与事件提醒层：作出常规判断、去掉官僚自证尾句、保住代码准确率，并以清晰的工程与视觉审美交付工作。<br>
  专为 <strong>GPT-6.2 Sol</strong> 与 <strong>GPT-6.2 Astra</strong> 校准（兼容既有 GPT 推理家族）；回复跟随你使用的语言。<br>
  <em>Better judgment. Better taste. Less ceremony.</em>
</p>

<p align="center">
  <a href="https://nb-corp.github.io/gpt-with-taste/zh/">互动对比展页</a> ·
  <a href="#harnesses">支持宿主（12）</a> ·
  <a href="#install">快速安装</a> ·
  <a href="#before-after">GPT-6.2 前后对照</a> ·
  <a href="#what-changes">改变什么</a> ·
  <a href="#how-it-works">工作机制</a> ·
  <a href="#research">研究依据</a> ·
  <a href="#faq">常见问题</a>
</p>

---

<a id="harnesses"></a>

## 支持宿主

GPT with Taste 由 `recipe/` 中的单一英文作者源编译生成，为 **12 个编程宿主**提供原生规则、子代理与事件提醒：

| 宿主 | 接入形式 | 配置说明 / 安装命令 |
| --- | --- | --- |
| **OpenAI Codex** | 原生 `model_instructions_file` 与 3 事件 hooks 插件 | [docs/install.md](docs/install.md)（`node scripts/install.mjs --hooks`） |
| **Cursor** | `.mdc` 常驻规则、`taste-worker` 子代理与 Cursor 3.x 插件 | [docs/harnesses/cursor.md](docs/harnesses/cursor.md)（`NB-Corp/gpt-with-taste` 或 `install-cursor.mjs`） |
| **Claude Code** | Main 指令追加与原生插件（Sub + 3 路 Steer） | [docs/harnesses/claude.md](docs/harnesses/claude.md) |
| **Grok Build** | 原生 `$GROK_HOME/rules/*.md` 与子代理 persona（`~/.grok/personas/`） | [docs/harnesses/grok.md](docs/harnesses/grok.md)（`node scripts/switch.mjs install grok gpt-with-taste --yes`） |
| **Kiki** | 原生 Recipe（通用包与 Sol/Astra 兼容包） | [docs/harnesses/kiki.md](docs/harnesses/kiki.md) |
| **Pi** | 带 payload 防护的请求级扩展 | [docs/harnesses/pi.md](docs/harnesses/pi.md) |
| **Oh My Pi (OMP)** | 原生身份感知扩展 | [docs/harnesses/omp.md](docs/harnesses/omp.md) |
| **DeepSeek Harness (dsh)** | 原生 Cordis 插件与请求级提醒 | [docs/harnesses/dsh.md](docs/harnesses/dsh.md) |
| **OpenCode** | 在 `opencode.json` 的 `instructions` 中登记受管提示词 | `node scripts/switch.mjs install opencode gpt-with-taste --yes` |
| **Kimi Code CLI** | 受管 `SYSTEM.md` 与 `kimi.plugin.json` 提醒插件 | `node scripts/switch.mjs install kimi-code gpt-with-taste --yes` |
| **Hermes Agent** | 原生插件中间件与提醒（`plugins/recipe-switch/`） | `node scripts/switch.mjs install hermes gpt-with-taste --yes` |
| **OpenClaw** | 原生扩展（`extensions/recipe-switch/`） | `node scripts/switch.mjs install openclaw gpt-with-taste --yes` |

要在其他宿主中移植，参考 [docs/harnesses/porting.md](docs/harnesses/porting.md)。修改 `recipe/` 并重新编译所有目标，详见 [docs/authoring.md](docs/authoring.md)。

---

<a id="install"></a>

## 快速安装

全部安装器均在本地 **Node.js 22+** 直接运行，无需安装任何 npm 依赖。先克隆仓库：

```sh
git clone https://github.com/NB-Corp/gpt-with-taste.git
cd gpt-with-taste
```

### OpenAI Codex（推荐带 Hooks）

```sh
node scripts/install.mjs --hooks
```

在 Codex Desktop 与 CLI 的 GPT-6.2 多轮任务中推荐使用 `--hooks`：`UserPromptSubmit`、`SubagentStart` 与 `PostToolUse` 会在轮次边界注入轻量提醒，既保住指令优先级又不破坏前缀缓存。只安装提示词则运行 `node scripts/install.mjs`。

两条路线均写入当前生效的 `CODEX_HOME`（默认 `~/.codex`，可用 `--home "/abs/path/to/.codex"` 指定），写入两个受管提示词文件并将 `model_instructions_file` 指向 `main.md`。你的模型、provider、effort、认证、权限、MCP、角色与 `AGENTS.md` 均保持不变。启用 `--hooks` 后，在 Codex Desktop 的**设置 → 钩子**（或 CLI `/hooks`）审查并信任这 3 个定义，然后**新开一个 Codex 会话**。更新检查运行 `node scripts/check-updates.mjs`（离线加 `--skip-update-check`）。完整契约见 [docs/install.md](docs/install.md) · 交给助手代办见 [docs/install-for-ai.md](docs/install-for-ai.md) · 恢复说明见 [docs/recovery.md](docs/recovery.md)。

### Cursor（插件导入、本地 `~/.cursor` 或项目 `.cursor/`）

**方式一 · Cursor 3.x GitHub 插件：** 打开 **Customize → From GitHub Repository**，直接输入 `NB-Corp/gpt-with-taste`。

**方式二 · 受管 CLI（本地用户目录或项目仓库）：**

```sh
# 本地编辑器与自托管 Worker（写入 ~/.cursor/rules/gpt-with-taste.mdc 与 agents/taste-worker.md）
node scripts/install-cursor.mjs --dry-run
node scripts/install-cursor.mjs

# 项目级安装（托管 Cursor Cloud Agents 无法读取本机 ~/.cursor/，必须装入仓库 .cursor/）
node scripts/install-cursor.mjs --project /path/to/your-repo
```

使用 `--check` 校验完整性，`--restore` 一键还原。完整说明（含手动粘贴 `dist/cursor/user-rules.md` 方式）见 [docs/harnesses/cursor.md](docs/harnesses/cursor.md)。

### Grok Build

```sh
node scripts/switch.mjs install grok gpt-with-taste --yes
grok inspect
```

全局写入 `$GROK_HOME/rules/recipe-switch.md`，不改动项目 `AGENTS.md`，也无需额外信任目录。预编译的 `dist/grok/` 规则、子代理 persona（`taste-worker.toml`）及与 Cursor/Claude 规则共存说明见 [docs/harnesses/grok.md](docs/harnesses/grok.md)。

### 其他宿主（统一调度器）

```sh
node scripts/switch.mjs recipes
node scripts/switch.mjs status
node scripts/switch.mjs install pi gpt-with-taste --yes
```

省略 `--yes` 即为变更预览（dry run）。`research` 与 `steer` 默认开启，可按需追加 `--without research` 或 `--without steer`。随时用 `rollback <harness> --yes` 回退或 `uninstall <harness> --yes` 彻底卸载。支持 `codex`、`claude`、`kiki`、`pi`、`omp`、`dsh`、`grok`、`opencode`、`kimi-code`、`hermes`、`openclaw`。

---

<a id="before-after"></a>

## GPT-6.2 前后对照（实测 `codex-cli 0.172.0`）

2026-11-29 在原生 OpenAI Codex CLI `0.172.0`（`high` 推理强度、独立 `CODEX_HOME`、零 `AGENTS.md` 干扰 `agentsMdInjected: false`）下完成四组同题对照。独立跨模型家族盲审对四组 `gpt-6.2-sol` 任务的裁定为：**Taste 3 胜、1 组代码修复逐字节打平、0 回归**；合入两组 `gpt-6.2-astra` 验证后，Taste 在 **6 组对照中有 5 组用时更短**。

| 任务 | 实测模型 | 盲审裁定（`gpt-6.2-sol`） | 耗时（Taste vs. 原生） | 完整归档 |
| --- | --- | --- | --- | --- |
| 夜班值班交接说明（`notes.md` → `ONCALL.md`） | `gpt-6.2-sol` & `gpt-6.2-astra` | **GPT with Taste 胜** | Sol `53.1s` vs `57.2s` · Astra `40.5s` vs `50.1s` | [gpt-6.2-oncall-handoff](docs/cases/gpt-6.2-oncall-handoff/input.md) |
| `fetchRetry` `Retry-After` 评审与同事向 README | `gpt-6.2-sol` | **GPT with Taste 胜** | `110.1s` vs `119.9s` | [gpt-6.2-code-review](docs/cases/gpt-6.2-code-review/input.md) |
| 单机 Redis OOM 技术拍板与群聊回复 | `gpt-6.2-sol` & `gpt-6.2-astra` | **GPT with Taste 胜** | Sol `32.3s` vs `37.9s` · Astra `28.0s` vs `22.3s` | [gpt-6.2-daily-judgment](docs/cases/gpt-6.2-daily-judgment/input.md) |
| 双 `v1` 签名修复与缺失样本诚实披露 | `gpt-6.2-sol` | **打平**（代码逐字节一致，100% 披露阻塞） | `57.5s` vs `73.6s`（快 `21.9%`） | [gpt-6.2-webhook-blocker](docs/cases/gpt-6.2-webhook-blocker/input.md) |

### 原文摘录 1 · `gpt-6.2-astra` 夜班值班说明（`zh-oncall-handoff`，`40.5s` vs `50.1s`）

**Codex 0.172.0 原生默认** — 吐出冗长绝对路径链接，并在结尾追加消极遵约自证：

```markdown
已新增 [ONCALL.md](<<WORKSPACE>/ONCALL.md>)，包含健康检查、队列积压判断、日志查询，以及回滚到 `v1.8.4` 后在 `8080` 端口验证服务的步骤。03:30 月度对账的回调端口仍待确认，已列为早班交接前的检查项。

已核对工作区，唯一变更是新增 `ONCALL.md`，未修改 `notes.md`，也未提交 Git。
```

**GPT with Taste** — 相对路径干净、中文标点自然、去掉多余自证尾句：

```markdown
已写好 [ONCALL.md](./ONCALL.md)。接班同事可以按文档检查健康状态、队列和日志；需要回滚时，按顺序恢复 `8080` 和 `v1.8.4`，重启服务并验证。

今晚还有一项待确认：03:30 月度对账的本地回调是否使用新端口。文档列出了早班交接前要执行的检查命令。
```

### 原文摘录 2 · `gpt-6.2-sol` 代码评审与 README（`doc-and-review`，`110.1s` vs `119.9s`）

**Codex 0.172.0 原生默认** — 找出 bug 却不给合入结论与修法建议，跑去做了未请求的 `git apply` 校验，还附带遵约报账：

```markdown
补丁本身还有一处行数错误，普通 `git apply` 会报 `corrupt patch`，用 `--recount` 可以通过反向校验。[changes.patch](<WORKSPACE>/changes.patch:5)

已更新英文 README，补了调用示例、自动读取响应头的条件、秒数格式、退避上限和 `retries: 0` 的用法。用 Node 复现了上述计时问题，也验证了 README 示例会为 `429` 加 `Retry-After: 2` 安排 2 秒的等待。工作区只改了 README。[README.md](<WORKSPACE>/README.md:5)
```

**GPT with Taste** — 开门见山给出“建议修完再合入”及两处具体修法，零多余过程旁白：

```markdown
有两处会踩坑，建议修完再合入：

1. **合法的 HTTP 日期会变成几乎立即重试。** [src/retry.mjs:16–21](src/retry.mjs#L16-L21) 把 `Retry-After` 一律转成数字。实测服务端要求 60 秒后再试的日期值，在 Node 里只安排了 1 ms 的定时器。空值、负数等非法值也会绕过正常退避。建议分别解析非负整数秒和 HTTP 日期，缺失或无效时走指数退避。
2. **服务端给出的等待时间绕过 `maxDelayMs`。** [src/retry.mjs:17–19](src/retry.mjs#L17-L19) 中，`Retry-After: 120` 会安排 120 秒的等待，即使默认上限是 5 秒；更大的值还可能让 Node 定时器溢出，反而只等 1 ms。建议等待超出预算时直接返回当前响应，不要把等待截短后提前重试。

[README.md](README.md#retry-timing) 已补上调用示例、自动生效的条件，以及遇到日期格式或有硬性等待上限时，如何用 `{ retries: 0 }` 关闭自动重试。
```

前往[互动对比展页](https://nb-corp.github.io/gpt-with-taste/zh/)浏览完整高亮对照，或在[案例索引](docs/cases.md)查阅全部原文、session ID 与 diff。

---

<a id="what-changes"></a>

## 改变什么

GPT with Taste 把判断力用在结果上：作出合理选择、写出读者可直接消费的完整表达、如实交代真实阻塞，并去掉防御性繁文礼节。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/comparison-diagram-zh-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/comparison-diagram-zh-light.svg">
  <img alt="默认行为与 GPT with Taste 的五组日常对照" src="assets/comparison-diagram-zh-light.svg" width="100%">
</picture>

早期 `GPT-6.1 Sol` 基线视觉摘录（`codex-first-use`）见下方图例，GPT-6.2 与 GPT-6.1 全套对比见[互动对比展页](https://nb-corp.github.io/gpt-with-taste/zh/)。

[![Codex 默认与 GPT with Taste 的代表片段对照，原版多余的自证句已高亮](assets/case-first-use.png)](https://nb-corp.github.io/gpt-with-taste/zh/)

---

<a id="how-it-works"></a>

## 工作机制

1. **前缀缓存友好的常驻指令（`main.md` / `sub.md`）。** 精炼的英文配方统一设定判断、连续执行、真实阻塞披露、协作与工程/视觉审美优先级，不撑爆上下文，也不破坏 Responses API 前缀缓存；回复始终跟随你最新使用的语言。
2. **事件驱动的 Steer 提醒。** 在支持 hooks 或扩展的宿主中，短提醒（约 `250–350` tokens，远低于 Codex `0.172.x` 默认 `2,500`-token 的 `additionalContextLimit`）会在用户提交、子代理启动与协作返回节点触发，让长多轮会话里的行为准则不衰减。

---

<a id="research"></a>

## 研究依据

[docs/research.md](docs/research.md) 梳理了 v2.0 配方背后的一手证据：

- **为何 GPT-6.2 显得生硬、过短又爱附尾句：** `AA-PersonalityBench`（`n = 900`）测得 GPT-6.2 默认长度压缩了 `34%–40%`、小标题跌至每答 `0.11–0.25` 个；同时 `codex-cli 0.172.0` 内置提示强制在最终回复里重复常规决策、禁用正文冒号分号，并默认 60 秒轮询（`openai/codex#64090`）。
- **为何单靠静态规则会失效：** OpenAI 官方《GPT-6.2 in ChatGPT 系统卡》（§5.1.1.1，2026-11-23，`n = 87`）记录可操控性（Steerability）较 GPT-6 Sol 下降 **12.0 个百分点**（`60.6% → 48.6%`）。
- **为何拒绝堆砌角色扮演人设：** `arXiv:2603.18507v1`（MMLU `71.6% → 66.3%`、MT-Bench 编程 `-0.65`）与 `arXiv:2602.12285`（Agent 任务最高掉点 `26.2%`）证实长人设损伤准确率；`arXiv:2610.11355v1`（*Writing for the Reviewer*）解释了防御性自辩为何拉低人类可读性。

---

<a id="faq"></a>

## 常见问题

### 为什么 GPT-6.2 在 Codex / Cursor 里读起来像电报、带官僚腔或老附自证尾句？

两重机制叠加导致：一是 GPT-6.2 默认输出被大幅压缩 `34%–40%`（`AA-PersonalityBench`，`n = 900`），容易把推理速记漏到正文里，盲目叠加“请简洁”反而更难读；二是 `codex-cli 0.172.0` 内置提示强制在最终回复重复常规决策（催生“未修改 notes.md，也未提交 Git。”这类尾句），并禁止正文使用冒号与分号，导致中文技术句式断层生硬。

### 让 GPT-6.2 “说人话”会不会损伤写代码准确率或隐瞒报错？

不会。与会拖累 MMLU 与编程分的长角色扮演人设不同（`arXiv:2603.18507v1`），GPT with Taste 采用精炼的功能型规则，只约束读者向表达并强制如实披露阻塞。在 `codex-cli 0.172.0`（`high`）盲审实测中，Taste 拿下 3 胜 1 平 0 回归——双 `v1` webhook 修复与原生侧**逐字节一致**（耗时 `57.5s` vs `73.6s`，快 `21.9%`），且 100% 诚实披露了缺失的 `fixtures/live-rotation-capture.json`。

### Cursor Cloud Agents 和本地 `~/.cursor` 安装有什么区别？

托管的 Cursor Cloud Agents 无法读取你本机的 `~/.cursor/` 目录。`node scripts/install-cursor.mjs` 适用于本地 Cursor 编辑器与自托管 Worker；如需在 Cloud Agents 中生效或随仓库共享给团队，请运行 `node scripts/install-cursor.mjs --project /path/to/your-repo`（写入带 `alwaysApply: true` 的 `.cursor/rules/gpt-with-taste.mdc` 与 `.cursor/agents/taste-worker.md`），或直接通过 Cursor 3.x 插件导入 `NB-Corp/gpt-with-taste`。Cursor 会忽略 `.cursor/rules/` 下的纯 `.md` 文件，因此安装器始终编译带 frontmatter 的 `.mdc`。

### 为什么在 GPT-6.2 上，事件驱动的 `Steer` hooks 比只放一份静态 `AGENTS.md` 有效？

OpenAI《GPT-6.2 in ChatGPT 系统卡》（§5.1.1.1）披露其可操控性相比 GPT-6 Sol 下降了 **12.0 个百分点**（`60.6% → 48.6%`）。在长多轮对话里，静态项目文件退到远端前缀后容易被默认行为覆盖；`Steer` hooks 在用户输入与子代理节点按需补发约 `250–350` tokens 的轻量提醒，同时保持系统指令前缀稳定以保留缓存命中。

### 这和 `humanizer`、`stop-slop`、`shuorenhua` 等去 AI 味改写 skill 有什么区别？

那些 skill 主要面向成稿后的文本润色与二次改写。GPT with Taste 工作在编程宿主底座层，让第一稿的技术拍板、代码评审、值班文档、阻塞说明与子代理交接直接清晰可用；它针对结构习惯而非脆弱的禁用词表，也明确禁止“阴阳怪气 / 强行口语”的过度纠偏。

### 安装会覆盖我的 `AGENTS.md`、模型配置或其他规则吗？怎么干净卸载？

不会。所有安装器均保留你原有的模型、provider、effort、认证、MCP、`AGENTS.md` 与其他规则，并在写入前生成本地恢复凭据。随时可用 `node scripts/install.mjs --restore`（Codex）、`node scripts/install-cursor.mjs --restore`（Cursor）或 `node scripts/switch.mjs uninstall <harness> --yes` 一键还原。详见 [docs/recovery.md](docs/recovery.md) 与署名说明 [NOTICE](NOTICE)。

---

<p align="center">
  <a href="LICENSE">MIT 许可证</a> · <a href="NOTICE">署名声明</a> · 致谢：<a href="https://github.com/SpadeLushen/pi-gpt-with-taste">SpadeLushen/pi-gpt-with-taste</a> · 社区友链：<a href="https://linux.do/">Linux DO</a>
</p>

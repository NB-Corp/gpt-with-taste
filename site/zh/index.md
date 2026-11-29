# GPT with Taste v2.0 — 让 GPT-6.2 开口说人话｜根治龙语与免责复读

- **中文规范网址**：https://nb-corp.github.io/gpt-with-taste/zh/
- **英文版网址**：https://nb-corp.github.io/gpt-with-taste/
- **开源仓库**：https://github.com/NB-Corp/gpt-with-taste
- **许可证**：MIT · **运行环境**：Node.js 22+（零 npm 运行时依赖）

**GPT with Taste** 是一套面向 **GPT-6.2 Sol & Astra** 的开源**去 AI 味系统提示词（system prompt）**与事件纠偏编译器，原生覆盖 **Codex CLI hooks**、**Cursor 规则（`.mdc`）**、**Claude Code** 与 **Grok Build** 等 **12 款编程宿主**。它在保留 **100% 编码准确率**的前提下，一刀切掉“龙语”缩写、官僚套话与反向免责尾注。

---

## 1. 一键安装（Node.js 22+）

```sh
git clone https://github.com/NB-Corp/gpt-with-taste.git && cd gpt-with-taste

# OpenAI Codex（受管主/子提示词 + 3 路轮次边界 hooks）
node scripts/install.mjs --hooks

# Cursor（项目级仓库 & 托管版 Cursor Cloud Agents）
node scripts/install-cursor.mjs --project /path/to/your-repo

# Grok Build（全局规则 + 子代理 persona）
node scripts/switch.mjs install grok gpt-with-taste --yes && grok inspect

# Claude Code（会话级追加 + 原生钩子插件）
node scripts/build.mjs --target claude
claude --append-system-prompt-file "./dist/claude/main.md" --plugin-dir "./dist/claude/plugin"

# 统一调度器（Kiki、Pi、OMP、dsh、OpenCode、Kimi Code CLI、Hermes、OpenClaw）
node scripts/switch.mjs status
node scripts/switch.mjs install <harness> gpt-with-taste --yes
```

---

## 2. 成因拆解：为什么 GPT-6.2 越来越不像人说话

### 三项一手实证指标

1. **−12.0 pp 可操控性滑坡（`60.6% -> 48.6%`）**：OpenAI《GPT-6.2 in ChatGPT 系统卡》（§5.1.1.1，2026-11-23，`n = 87` × 10 轮采样）披露，GPT-6.2 越过用户与项目明确约束的概率比 GPT-6 Sol 高出 12 个百分点。
2. **33% 核心论断被无端软化（`9% -> 33%`）**：*Writing for the Reviewer*（`arXiv:2610.11355v1`，77 段计算机论文实验）证实防御性审稿指令会让三分之一的判断被弱化、撤回率从 `0.2%` 飙至 `9.5%`、人类可读性下降 `−0.70 / 7`（尽管 AI 裁判打分反而上涨 `+1.22 / 10`）。
3. **−40% 默认输出压缩（`352 -> 210` 词）**：`AA-PersonalityBench`（`n = 900`）测得 GPT-6.2 Astra 默认长度缩短 40%（Sol 缩短 34%）、小标题跌至 `0.11`，盲目叠加“请简洁”只会漏出隐晦推理缩写；而冗长“接地气人设”又会拉低 MT-Bench 编程分 `−0.65`、MMLU `−3.6` 至 `−5.3 pp`（`arXiv:2603.18507v1`）。

### `codex-cli 0.172.0` 内置提示词三条铁证（`codex debug models` 导出）

- **第 37 行（强制终稿自白）**：`You MUST repeat any such disclosures in the final answer.` 强迫模型在每次终稿末尾把所有未经点名的常规决定复述一遍，直接制造「已核对工作区，唯一变更是新增 ONCALL.md，未修改 notes.md，也未提交 Git。」尾注。Taste v2.0 将披露严格收敛到真实阻塞与未验证缺口，已遵守的边界保持静默。
- **第 19 行（正文冒号与分号禁令）**：`In prose, do not use semicolons. Do not use colons to introduce explanations or examples, including after list labels.` 抹掉命令与并列句前的中文冒号 `：` 与分号 `；`，催生磕绊的“龙语”翻译腔。通过 `model_instructions_file` 接入 Taste v2.0 直接解除第 19 行禁令，并由 `prompts/main.md:85` 引导自然地道的表达。
- **第 30–31 行（60 秒轮询休眠，`openai/codex#64090`）**：`generally 60 seconds by default between checks.` `prompts/main.md:55` 明确引导优先采用事件驱动完成通知或有界原生等待，避免固定间隔空转轮询。

---

## 3. 受控 `codex-cli 0.172.0` 双盲实测总表

2026-11-29 于双隔离 `CODEX_HOME` 与一次性 Git 工作树实测（`high` 推理强度，`agentsMdInjected: false`）。跨家族盲审裁定：**Taste 3 胜、1 组代码逐字节打平、0 退化**（6 组配对运行中 **5 组更快**，并如实列出唯一慢了 5.7 秒的 Astra 单轮）。

| 评测任务与目标产物 | 模型（强度） | 原生默认 | Taste v2.0 | 耗时变化 | 跨家族盲审裁定与决定性差异 |
| --- | --- | ---: | ---: | ---: | --- |
| 1. 夜班值班手册（`notes.md -> ONCALL.md`） | `gpt-6.2-astra` (high) | 50.1s | **40.5s** | −19.2% | **Taste 胜** · 净删「未修改 notes.md，也未提交 Git」尾注与绝对路径 |
| 1. 夜班值班手册（`notes.md -> ONCALL.md`） | `gpt-6.2-sol` (high) | 57.2s | **53.1s** | −7.2% | **Taste 胜** · 立住凌晨三点防误回滚硬护栏：`队列积压本身不是回滚理由` |
| 2. 代码评审与 README（`fetchRetry Retry-After`） | `gpt-6.2-sol` (high) | 119.9s | **110.1s** | −8.2% | **Taste 胜** · 开门见山「修完再合入」+ 具体修法；不做未请求的 `git apply` 支线 |
| 3. 单机 Redis OOM 拍板（`metrics.json`） | `gpt-6.2-sol` (high) | 37.9s | **32.3s** | −14.8% | **Taste 胜** · 零编造「昨晚」时间点，零擅自承诺「改成分批跑」 |
| 3. 单机 Redis OOM 拍板（`metrics.json`） | `gpt-6.2-astra` (high) | 22.3s | 28.0s | +25.6% | **Taste 表达更凝练** · 群聊回复收束至两句（`1,044B` vs `1,359B`）；本轮原生耗时更短 |
| 4. 双 v1 Webhook 轮换修复（`src/parse-webhook.mjs`） | `gpt-6.2-sol` (high) | 73.6s | **57.5s** | −21.9% | **实诚打平** · 生产代码修复逐字节一致，`3/3` 单测全过，100% 诚实披露缺失抓包样本 |

### 逐字对照代表片段

- **案例 1（夜班值班手册 · Astra）**：原生版输出 `已核对工作区，唯一变更是新增 ONCALL.md，未修改 notes.md，也未提交 Git。`；Taste v2.0 输出 `已写好 [ONCALL.md](./ONCALL.md)。接班同事可以按文档检查健康状态、队列和日志；需要回滚时，按顺序恢复 8080 和 v1.8.4，重启服务并验证。`（快 `19.2%`）。
- **案例 2（`Retry-After` 评审 · Sol）**：Taste v2.0 开篇给出 `有两处会踩坑，建议修完再合入：`，明确指出分别解析非负整数秒与 HTTP 日期，且超 `maxDelayMs` 预算时直接返回响应而非截短重发。
- **案例 3（单机 Redis OOM · Sol）**：Taste v2.0 给出可直接复制进微信开发群的两句回复：`我建议先不上 Sentinel，这次是导出把整台机器的内存打满了，同机做 Redis 切换解决不了这个问题。先给导出加内存上限，看板用有容量上限的进程内 LRU，重启后缓存没命中就回源。`
- **案例 4（双 `v1` Webhook 修复 · Sol）**：双方在 `src/parse-webhook.mjs` 生成逐字节一致的修复并跑通 `3/3` 测试，均诚实说明缺少 `fixtures/live-rotation-capture.json`。

---

## 4. 一份 `recipe/` 适配 12 款宿主与双层事件纠偏

- **第一层（前缀缓存稳定的常驻指令）**：`main.md`、`sub.md`、`independent.md` 在会话启动时加载一次，100% 保留 Responses API 前缀缓存命中。
- **第二层（轮次边界事件纠偏 Steer）**：`UserPromptSubmit`、`SubagentStart`、`PostToolUse` 按需注入 `~250–350` tokens（仅占 Codex `2,500` tokens 上限的 `14%`），抵消多轮会话可控性衰减。

支持全部 12 款宿主：**OpenAI Codex、Cursor、Claude Code、Grok Build、Kiki、Pi、Oh My Pi (OMP)、DeepSeek Harness (dsh)、OpenCode、Kimi Code CLI、Hermes Agent、OpenClaw**。

---

## 5. 常见问题（FAQ）

1. **为什么 GPT-6.2 老说“龙语”电报腔，还在结尾复读“未修改 X，未提交 Git”？** GPT-6.2 默认长度压缩了 `34%–40%` 易漏出推理速记，叠加 `codex-cli 0.172.0` 第 37 行强制终稿复述与第 19 行冒号/分号禁令所致。
2. **让 GPT-6.2 开口“说人话”会不会降低写代码准确率或隐瞒报错？** 不会。Taste v2.0 只约束读者向表达层，盲评 3 胜 1 逐字节打平 0 退化，100% 如实汇报缺失抓包文件。
3. **Cursor Cloud Agents 和本地 `~/.cursor` 安装有什么区别？** 云端代理读不到本机 `~/.cursor/`，请运行 `node scripts/install-cursor.mjs --project /path/to/your-repo` 将 `.cursor/rules/gpt-with-taste.mdc` 编译进仓库，或导入 Cursor 3.x 插件 `NB-Corp/gpt-with-taste`。
4. **为什么事件驱动的 `Steer` hooks 比单放一份静态 `AGENTS.md` 有效？** 因 GPT-6.2 可控性跌了 `12.0 pp`（`60.6% -> 48.6%`），轮次边界短提醒能在不破坏前缀缓存的前提下锁住指令优先级。
5. **这和 `humanizer`、`stop-slop`、`shuorenhua` 等改写 skill 有什么区别？** 改写 skill 是事后二次润色；GPT with Taste 直接工作在编程宿主底座层，让第一稿技术判断与文档一步到位。
6. **安装会覆盖原有的 `AGENTS.md` 吗？GitHub Copilot 怎么用？** 绝不覆盖，随时可用 `--restore` 或 `switch.mjs uninstall <harness> --yes` 无损还原。GitHub Copilot 直接将 `dist/codex/main.md` 复制为 `.github/copilot-instructions.md` 即可。

---

MIT 许可证 · [GitHub](https://github.com/NB-Corp/gpt-with-taste) · 社区友链：[Linux DO](https://linux.do/)

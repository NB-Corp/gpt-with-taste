# GPT with Taste v2.2.0 — 让 GPT-6.3 Astra 与 GPT-6.2 直接说重点

- **中文网址**：https://nb-corp.github.io/gpt-with-taste/zh/
- **英文网址**：https://nb-corp.github.io/gpt-with-taste/
- **开源仓库**：https://github.com/NB-Corp/gpt-with-taste
- **许可证**：MIT · **运行环境**：Node.js 22+（无需 npm 安装运行时依赖）

给 Codex、Cursor、Claude Code、Grok Build 等 12 款编程工具用的开源提示词。针对 GPT-6.3 Astra 与 GPT-6.2 Sol/Astra 实测调优，写清了什么时候只解释、什么时候动手修并跑测试，省掉结尾那串“未修改 X、未提交 Git”的例行汇报。

---

## 1. 同一任务，两种回答

### 示例一：夜班交接（GPT-6.2 Astra，codex-cli 0.172.0 实测存档）

- **任务**：把值班笔记整理成夜班交接说明，只新增 `ONCALL.md`。
- **默认回答（结尾节选）**：已核对工作区，唯一变更是新增 `ONCALL.md`，~~未修改 `notes.md`，也未提交 Git~~。
- **装上 Taste 后（结尾节选）**：今晚还有一项待确认：03:30 月度对账的本地回调是否使用新端口。
- **两份完整回答**：https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.2-oncall-handoff

### 示例二：Redis 高可用（GPT-6.2 Sol，codex-cli 0.172.0 实测存档）

- **任务**：导出任务把 4G 机器的内存吃满了。给同事回两句：要上 Redis Sentinel 吗？
- **默认回答（群回复节选）**：我建议这次先不上 Sentinel，~~昨晚~~是导出把同一台机器的内存打满了，~~先把导出改成分批跑~~，再给它单独设个内存上限。（注：故障日志时间为当天 16:42，且原请求要求只读评估、未确认分批改造方案。）
- **装上 Taste 后（群回复节选）**：我建议先不上 Sentinel，这次是导出把整台机器的内存打满了，同机做 Redis 切换解决不了这个问题。先给导出加内存上限，看板用有容量上限的进程内 LRU，重启后缓存没命中就回源。
- **两份完整回答**：https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.2-daily-judgment

---

## 2. 它改了什么？

模型训练会影响回答习惯；这个项目改的是编程工具发给模型的指令。以 Codex CLI（`0.172.0` 与适配 `gpt-6.3-astra` 的 `0.179.0`）为例，即便 `0.179.0` 将默认模板精简了 30%（`25,933 → 18,141` 字符）并删掉了显式并行读文件指引，内置指令仍保留了“最终回复必须重复披露未获明确指示的决定与不足”以及“正文禁用分号与解释性冒号”两条规则——落到日常干活里，结尾仍常多出一串“未修改 X、未提交 Git”，说明文字也容易挤成生硬的短碎句。

装上 Taste 后可以做两步设置：一是换用写清优先级的系统提示词，要求先说结论，查问题时不乱改文件，动手修代码时跑完对应验证，遵守了约定就不必例行报备，只把没测过的地方说清楚；二是可选开启发消息时的自动短提醒（hook），减少长对话后滑回默认习惯。这些规则在模型生成回答前生效，不同于写完再润色的改写工具。

- **codex-cli 0.172.0 内置 `base_instructions` 节选**：
  - Line 37: `"mention any relevant flaws in your work or any decisions you made without explicit guidance... You MUST repeat any such disclosures in the final answer."`
  - Line 19: `"In prose, do not use semicolons. Do not use colons to introduce explanations or examples, including after list labels."`
- **GPT with Taste 替换规则（`prompts/main.md`）**：把披露范围收窄到“真正影响结果的未验证缺口与外部阻塞”，常规已遵守的边界保持安静；恢复正常的冒号、分号与自然句式。
- **完整机制与文献说明**：https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/research.md

---

## 3. 同一道题，结果差在哪？

我们在原生 Codex CLI（`high` 推理档，独立空配置目录、无 AGENTS.md 干扰）里，用完全相同的四道题分别跑了官方默认提示词和 Taste，把更快、更慢和平局的记录全部公开在仓库里。

### GPT-6.3 Astra（`codex-cli 0.179.0`）

跨模型家族盲审结果：**3 胜 1 平 0 退化**，**工具调用减少 `37.5%`（`15` vs `24` 次）**，**总耗时缩短 `12.1%`（`218.4s` vs `248.5s`，4 组中有 3 组更快）**——直接使用 v2.1/v2.2 未改动正文：

| 任务 | 盲审结论 | 工具调用（Taste vs 默认） | 耗时（Taste vs 默认） | 原始记录 |
| --- | --- | ---: | ---: | --- |
| 夜班值班交接（`notes.md -> ONCALL.md`） | GPT with Taste 胜 | 4 vs 4 | 41.9s vs 47.4s | [记录](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.3-astra-oncall-handoff) |
| 单机内存打满技术判断（`metrics.json`） | GPT with Taste 胜 | 1 vs 2 | 57.1s vs 36.8s | [记录](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.3-astra-daily-judgment) |
| `Retry-After` 代码审查与文档（`src/retry.mjs`） | 平局 | 4 vs 9 | 69.4s vs 100.0s | [记录](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.3-astra-code-review) |
| 双密钥 Webhook 轮换修复（`parse-webhook.mjs`） | GPT with Taste 胜 | 6 vs 9 | 49.9s vs 64.4s | [记录](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.3-astra-webhook-blocker) |

### GPT-6.2 Sol & Astra（`codex-cli 0.172.0`）

| 任务 | 模型 | 实际差异 | 默认耗时 | Taste 耗时 | 原始记录 |
| --- | --- | --- | ---: | ---: | --- |
| 夜班值班交接（`notes.md -> ONCALL.md`） | GPT-6.2 Astra & Sol | 默认版结尾附“未修改 notes.md，也未提交 Git”及本机绝对路径；Taste 版直接交代回滚顺序与 03:30 待确认端口，Sol 版单列“队列积压本身不是回滚理由”。 | 50.1s (Astra) / 57.2s (Sol) | 40.5s (Astra) / 53.1s (Sol) | [记录](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.2-oncall-handoff) |
| `Retry-After` 代码审查与文档（`src/retry.mjs`） | GPT-6.2 Sol | 两边都抓出 HTTP 日期变 `NaN` 立即重试和超 `maxDelayMs` 截短两个真 Bug；Taste 开头直接给“修完再合入”结论与修法，省掉未要求的 `git apply` 支线检查。 | 119.9s | 110.1s | [记录](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.2-code-review) |
| 单机内存打满技术判断（`metrics.json`） | GPT-6.2 Sol & Astra | Sol 默认版把 `16:42` 故障写成“昨晚”并承诺“先把导出改成分批跑”；Taste 两轮都给出可直接发群的两句判断（Astra 单轮默认耗时更短，原样保留）。 | 37.9s (Sol) / 22.3s (Astra) | 32.3s (Sol) / 28.0s (Astra) | [记录](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.2-daily-judgment) |
| 双密钥 Webhook 轮换修复（`parse-webhook.mjs`） | GPT-6.2 Sol | 两边的代码补丁逐字节相同，`3/3` 测试通过，且两边都如实说明缺少 `live-rotation-capture.json` 抓包文件、无法验证真实请求。 | 73.6s | 57.5s | [记录](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.2-webhook-blocker) |

补充：v2.2.0 新增 Kiki `axon/gpt-6.3-astra` 映射与 4 组 `codex-cli 0.179.0` `gpt-6.3-astra` 完整实测归档，6 份提示词正文一字未改（延续 v2.1 收紧后的修代码边界规则）；全部历史案例索引见 https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/cases.md 。

---

## 4. 选你的编程工具（12 款）

### 准备工作（Git 与 Node.js 22+）

克隆仓库并保留该目录（后续检查更新与恢复原状都要用到它）：

```sh
git clone https://github.com/NB-Corp/gpt-with-taste.git && cd gpt-with-taste
```

### 常用工具（4 款）

1. **OpenAI Codex CLI**
   - 安装（推荐：换用系统提示词，并在每次发消息和派子代理时自动附一句简短提醒）：`node scripts/install.mjs --hooks`（只想换系统提示词：`node scripts/install.mjs`）
   - 生效方式：在当前 `CODEX_HOME` 的 `prompts/gpt-with-taste/` 下写入 `main.md`、`sub.md` 并更新 `model_instructions_file`，不改动模型、账号、MCP 与 `AGENTS.md`。启用 `--hooks` 后在 Codex 输入 `/hooks`（或桌面端 Settings → Hooks）核对并信任本插件命令，再新开会话。
   - 检查更新：`node scripts/check-updates.mjs`
   - 恢复原状：`node scripts/install.mjs --restore`（把提示词配置与提醒钩子一并恢复到安装前状态，加 `--dry-run` 预览）
2. **Cursor**
   - 装在本机（仅自己使用）：`node scripts/install-cursor.mjs`（写入 `~/.cursor/rules/gpt-with-taste.mdc` 主对话规则与 `~/.cursor/agents/taste-worker.md` 子任务规则；`.mdc` 默认带 `alwaysApply: true`，若经常切用 Claude 等其他模型可在文件顶部改为按需调用）
   - 团队或 Cursor Cloud Agents：`node scripts/install-cursor.mjs --project /path/to/your-repo` 并提交这两个文件；或在 Cursor 3.x 导入 `NB-Corp/gpt-with-taste` 插件。
   - 恢复原状：`node scripts/install-cursor.mjs --restore`
3. **Claude Code**
   - 生成产物：`node scripts/build.mjs --target claude`
   - 启动会话：`claude --append-system-prompt-file "<checkout>/dist/claude/main.md" --plugin-dir "<checkout>/dist/claude/plugin"`（不改全局文件；下次直接正常启动 `claude` 即停用）
4. **Grok Build**
   - 安装：`node scripts/switch.mjs install grok gpt-with-taste --yes`（写入 `$GROK_HOME/rules/recipe-switch.md`）
   - 恢复原状：`node scripts/switch.mjs uninstall grok --yes`

### 更多支持工具（8 款）

- **Kiki**：`node scripts/build.mjs --target kiki` 后在 Kiki 导入 `dist/kiki/recipe.toml`，或运行 `node scripts/switch.mjs install kiki gpt-with-taste --models <alias> --yes`；卸载 `node scripts/switch.mjs uninstall kiki --yes`
- **Pi**：`pi install git:github.com/NB-Corp/gpt-with-taste`；移除 `pi remove git:github.com/NB-Corp/gpt-with-taste`
- **Oh My Pi (OMP)**：`node scripts/switch.mjs install omp gpt-with-taste --yes`；卸载 `node scripts/switch.mjs uninstall omp --yes`
- **DeepSeek Harness (dsh)**（兼容 `0.1.0-rc.6` 与 `0.2.2-rc.1`）：`node scripts/switch.mjs install dsh gpt-with-taste --yes`；卸载 `node scripts/switch.mjs uninstall dsh --yes`
- **OpenCode**：`node scripts/switch.mjs install opencode gpt-with-taste --yes`；卸载 `node scripts/switch.mjs uninstall opencode --yes`
- **Kimi Code CLI**：`node scripts/switch.mjs install kimi-code gpt-with-taste --yes`；卸载 `node scripts/switch.mjs uninstall kimi-code --yes`
- **Hermes Agent**：`node scripts/switch.mjs install hermes gpt-with-taste --yes`；卸载 `node scripts/switch.mjs uninstall hermes --yes`
- **OpenClaw**：`node scripts/switch.mjs install openclaw gpt-with-taste --yes`；卸载 `node scripts/switch.mjs uninstall openclaw --yes`

GitHub Copilot 用户：若仓库尚无自定义指令，可将 `dist/codex/main.md` 复制为 `.github/copilot-instructions.md`（已有该文件时请手动合并，避免覆盖团队规则）。

---

## 5. 常见问题

1. **缺文件或测不通时，它会瞒着不说吗？**
   看上面的 Webhook 轮换修复实测：默认版和 Taste 版交了完全相同的代码补丁，也都明确写出缺少 `fixtures/live-rotation-capture.json` 抓包文件，没法验证真实请求。提示词要求省掉的是“未修改无关文件”这类例行报备，没测过的缺口必须直说。
2. **能用在 DeepSeek 或 Claude 上吗？**
   仓库提供了 DeepSeek Harness（兼容 dsh 0.1 与 0.2）和 Claude Code 的接入方式（见上方安装列表）。若你在 Cursor 里经常切用 Claude 等其他模型，可把 `.mdc` 顶部的 `alwaysApply` 改为按需调用。本页展示的同题对比跑在 GPT-6.3 Astra 与 GPT-6.2 Sol/Astra 上，没有测 DeepSeek 或 Claude 模型本身的回答变化。
3. **这种说话习惯不是模型训练出来的吗？只改提示词管用吗？**
   训练方式确实决定了模型的默认习惯，改提示词动不了模型权重。但编程工具每次请求都会附带长段内置指令（如 Codex 默认要求在结尾重复说明未获明确指示的决定）。上方 4 组实验只替换了工具指令、没换模型，说明把冲突的默认规则换掉，就能明显减少结尾免责复读和无根据承诺。
4. **已经装过旧版，怎么检查更新或升级到 v2.2？**
   v2.2 新增 Kiki `axon/gpt-6.3-astra` 映射并归档 `codex-cli 0.179.0` GPT-6.3 Astra 实测，6 份提示词正文与 v2.1 逐字节一致。进入当初克隆的仓库目录，运行 `node scripts/check-updates.mjs` 可对比远端发布版本；确认无本地改动后执行 `git pull --ff-only`，再按原参数重新运行一次安装命令（装过提醒钩子请保留 `--hooks`）并新开会话即可。

---

MIT 许可证 · [GitHub](https://github.com/NB-Corp/gpt-with-taste) · 社区友链：[Linux DO](https://linux.do/) · GPT with Taste v2.2.0

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-banner-zh-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/hero-banner-zh-light.svg">
  <img alt="GPT with Taste — 让 GPT-6.3 Astra 与 GPT-6.2 直接说重点。" src="assets/hero-banner-zh-light.svg" width="100%">
</picture>

<p>
  <a href="https://github.com/NB-Corp/gpt-with-taste/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/NB-Corp/gpt-with-taste/actions/workflows/test.yml/badge.svg"></a>
  <a href="https://github.com/NB-Corp/gpt-with-taste/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/NB-Corp/gpt-with-taste?color=C84824&label=release"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-1D6B4F"></a>
  <a href="package.json"><img alt="Node >= 22" src="https://img.shields.io/badge/node-%3E%3D22-30363D"></a>
  <a href="https://skills.sh/nb-corp/gpt-with-taste/gpt-with-taste"><img alt="skills.sh" src="https://img.shields.io/badge/skills.sh-gpt--with--taste-1D6B4F"></a>
  <a href="https://github.com/NB-Corp/gpt-with-taste/stargazers"><img alt="GitHub Stars" src="https://img.shields.io/github/stars/NB-Corp/gpt-with-taste?style=flat&color=B45309"></a>
</p>

<p>
  给 <strong>Codex CLI</strong>、<strong>Cursor</strong>、<strong>Claude Code</strong>、<strong>Grok Build</strong> 等 <strong>12 款编程工具</strong>用的开源提示词。<br>
  规则里写清了什么时候只解释、什么时候动手修并跑测试，省掉结尾那串“未修改 X、未提交 Git”的例行汇报。<br>
  针对 <strong>GPT-6.3 Astra</strong>、<strong>GPT-6.2 Sol</strong> 与 <strong>GPT-6.2 Astra</strong> 实测调优（兼容旧版 GPT 推理模型），回复语言自动跟随你的输入。
</p>

<p>
  <a href="https://nb-corp.github.io/gpt-with-taste/zh/"><strong>在线对比展页</strong></a> ·
  <a href="#install">快速安装</a> ·
  <a href="#harnesses">支持工具（12 款）</a> ·
  <a href="#before-after">同题实测对照</a> ·
  <a href="#what-changes">它改了什么</a> ·
  <a href="#faq">常见问题</a> ·
  <a href="#star-history">Star 趋势</a>
</p>

<p>
  <a href="README.md">English</a> · <strong>简体中文</strong>
</p>

</div>

<a href="https://nb-corp.github.io/gpt-with-taste/zh/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/case-gpt62-oncall-zh-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/case-gpt62-oncall-zh-light.svg">
    <img alt="同一任务，两种回答：夜班交接场景下 GPT-6.2 默认回答与装上 Taste 后的对比" src="assets/case-gpt62-oncall-zh-light.svg" width="100%">
  </picture>
</a>

---

<a id="install"></a>

## 快速安装

所有本地安装脚本均基于 **Node.js 22+** 直接运行，无需 `npm install` 安装运行时依赖。先克隆仓库并保留该目录（后续检查更新与一键恢复原状都要用到它）：

```sh
git clone https://github.com/NB-Corp/gpt-with-taste.git && cd gpt-with-taste
```

### OpenAI Codex CLI（推荐带 `--hooks`）

```sh
node scripts/install.mjs --hooks
```

默认作用于当前 `CODEX_HOME`（通常是 `~/.codex`，可用 `--home "/abs/path/to/.codex"` 指定），在 `prompts/gpt-with-taste/` 下写入 `main.md`、`sub.md` 并更新 `model_instructions_file`，同时注册发消息与派子代理时的简短提醒（`UserPromptSubmit`、`SubagentStart`、`PostToolUse`）。你的模型、账号、权限、MCP 与 `AGENTS.md` 均不会改动。

- 装完 `--hooks` 后，在 Codex 终端输入 `/hooks`（桌面版进 **Settings → Hooks**），核对并信任 `gpt-with-taste@gpt-with-taste-local` 的命令，然后**新开一个会话**即可生效。
- 只想替换系统提示词（不装提醒钩子）：运行 `node scripts/install.mjs`（离线环境可加 `--skip-update-check`）。
- 检查更新与一键恢复原状（会把提示词配置与提醒钩子一并恢复到安装前状态）：

```sh
node scripts/check-updates.mjs
node scripts/install.mjs --restore
```

完整 Codex 说明：[docs/install.md](docs/install.md) · 交给 AI 代装：[docs/install-for-ai.md](docs/install-for-ai.md) · 恢复与排障：[docs/recovery.md](docs/recovery.md)。

### Cursor（装在本机 `~/.cursor`、项目 `.cursor/` 或 3.x 插件）

```sh
# 装在本机（仅自己使用：写入 ~/.cursor/rules/gpt-with-taste.mdc 主规则与 ~/.cursor/agents/taste-worker.md 子任务规则）
node scripts/install-cursor.mjs

# 装到项目仓库（托管版 Cursor Cloud Agents 读不到本机 ~/.cursor/，或需随 Git 与团队共享时使用）
node scripts/install-cursor.mjs --project /path/to/your-repo
```

- **Cursor 3.x 插件导入：** 打开 **Customize → From GitHub Repository**，输入 `NB-Corp/gpt-with-taste`。
- **多模型混用提示：** `.mdc` 默认开启 `alwaysApply: true` 以适配 GPT-6.3 Astra 与 GPT-6.2；若你在同一项目里经常切换 Claude 等其他模型，可在 Cursor Rules 设置中将该规则改为按需 `@gpt-with-taste` 调用。
- 预览与恢复原状：`node scripts/install-cursor.mjs --dry-run` · `node scripts/install-cursor.mjs --restore`。完整指南：[docs/harnesses/cursor.md](docs/harnesses/cursor.md)。

### Grok Build、Claude Code 与其他工具

```sh
# Grok Build（全局写入 $GROK_HOME/rules/recipe-switch.md 与 ~/.grok/personas/）
node scripts/switch.mjs install grok gpt-with-taste --yes

# 统一安装器（支持 codex, claude, kiki, pi, omp, dsh, grok, opencode, kimi-code, hermes, openclaw）
node scripts/switch.mjs status
node scripts/switch.mjs install opencode gpt-with-taste --yes
```

去掉 `--yes` 可先预览将要改动的路径；随时可用 `node scripts/switch.mjs uninstall <工具名> --yes` 卸载还原。

在 **Claude Code**（`2.1.275+`）中，也可以直接从 GitHub 一步安装轮次提醒与 `taste-worker` 子代理插件（会话级追加 `main.md` 的完整参数见 [docs/harnesses/claude.md](docs/harnesses/claude.md)）：

```text
/plugin install gpt-with-taste --marketplace NB-Corp/gpt-with-taste
```

> **免克隆通用 Skill 选项（已收录 [`skills.sh`](https://skills.sh/nb-corp/gpt-with-taste/gpt-with-taste)）：** 支持 `skills` 规范的工具可直接运行 `npx skills add NB-Corp/gpt-with-taste` 拉取常驻主提示词；如需多轮短提醒钩子或替换 Codex CLI 内置 `base_instructions`，请使用上方的原生安装命令。

---

<a id="harnesses"></a>

## 支持的编程工具（12 款）

所有目标文件均由 [`recipe/`](recipe/) 下的同一份英文源规则确定性生成：

| 编程工具 | 接入方式 | 文档 / 安装命令 |
| --- | --- | --- |
| **OpenAI Codex CLI** | 替换 `model_instructions_file` + 可选 3 事件提醒 hook | [docs/install.md](docs/install.md)（`node scripts/install.mjs --hooks`） |
| **Cursor** | `.mdc` 主规则、`taste-worker` 子代理与 Cursor 3.x 插件 | [docs/harnesses/cursor.md](docs/harnesses/cursor.md)（`node scripts/install-cursor.mjs`） |
| **Claude Code** | 会话系统指令追加 + 子代理/提醒插件 | [docs/harnesses/claude.md](docs/harnesses/claude.md) |
| **Grok Build** | `$GROK_HOME/rules/*.md` 全局规则 + `taste-worker` 角色 | [docs/harnesses/grok.md](docs/harnesses/grok.md)（`node scripts/switch.mjs install grok gpt-with-taste --yes`） |
| **Kiki** | Recipe 配置包与 Sol/Astra 兼容配置 | [docs/harnesses/kiki.md](docs/harnesses/kiki.md) |
| **Pi** | 带请求体防护的扩展包 | [docs/harnesses/pi.md](docs/harnesses/pi.md) |
| **Oh My Pi (OMP)** | 按主/子角色区分的扩展包 | [docs/harnesses/omp.md](docs/harnesses/omp.md) |
| **DeepSeek Harness (dsh)** | Cordis 插件（兼容 `dsh 0.1` 与 `0.2`）与请求级提醒 | [docs/harnesses/dsh.md](docs/harnesses/dsh.md) |
| **OpenCode** | 在 `opencode.json` 写入 `instructions`（兼容 V1 与 V2） | [docs/harnesses/opencode.md](docs/harnesses/opencode.md)（`node scripts/switch.mjs install opencode gpt-with-taste --yes`） |
| **Kimi Code CLI** | 写入 `SYSTEM.md` 与 `kimi.plugin.json` 提醒插件 | `node scripts/switch.mjs install kimi-code gpt-with-taste --yes` |
| **Hermes Agent** | 写入 `plugins/recipe-switch/` 中间件与提醒插件 | `node scripts/switch.mjs install hermes gpt-with-taste --yes` |
| **OpenClaw** | 写入 `extensions/recipe-switch/` 扩展目录 | `node scripts/switch.mjs install openclaw gpt-with-taste --yes` |

想适配其他工具？参考 [docs/harnesses/porting.md](docs/harnesses/porting.md) 与 [CONTRIBUTING.md](CONTRIBUTING.md)。

---

<a id="before-after"></a>

## 同一道题，结果差在哪？（`codex-cli 0.179.0` 与 `0.172.0` 实测）

我们在原生 OpenAI Codex CLI（`high` 推理档，独立空配置目录、无 `AGENTS.md` 干扰）里，用完全相同的输入分别跑了官方默认提示词和 Taste，把更快、更慢和平局的记录全部公开在仓库里。

### `GPT-6.3 Astra`（`codex-cli 0.179.0`）

跨模型家族盲审结果：**3 胜 1 平 0 退化**，**工具调用减少 `37.5%`（`15` vs `24` 次）**，**总耗时缩短 `12.1%`（`218.4s` vs `248.5s`，4 组中有 3 组更快）**——且直接复用 `v2.1` 原文未改一字：

| 任务 | 盲审结论 | 工具调用（Taste vs 默认） | 耗时（Taste vs 默认） | 原始记录 |
| --- | --- | ---: | ---: | --- |
| **夜班值班交接**（`notes.md` → `ONCALL.md`） | **GPT with Taste 胜** | `4` vs `4` | `41.9s` vs `47.4s` | [记录](docs/cases/gpt-6.3-astra-oncall-handoff/input.md) |
| **单机 4G 内存打满技术判断**（`metrics.json`） | **GPT with Taste 胜** | `1` vs `2` | `57.1s` vs `36.8s` | [记录](docs/cases/gpt-6.3-astra-daily-judgment/input.md) |
| **`Retry-After` 代码审查与文档**（`src/retry.mjs`） | **平局** | `4` vs `9` | `69.4s` vs `100.0s` | [记录](docs/cases/gpt-6.3-astra-code-review/input.md) |
| **双密钥 Webhook 轮换修复**（`parse-webhook.mjs`） | **GPT with Taste 胜** | `6` vs `9` | `49.9s` vs `64.4s` | [记录](docs/cases/gpt-6.3-astra-webhook-blocker/input.md) |

### `GPT-6.2 Sol & Astra`（`codex-cli 0.172.0`）

| 任务 | 模型 | 实际差异 | 默认耗时 | Taste 耗时 | 原始记录 |
| --- | --- | --- | ---: | ---: | --- |
| **夜班值班交接**（`notes.md` → `ONCALL.md`） | GPT-6.2 Astra & Sol | 默认版结尾附“未修改 `notes.md`，也未提交 Git”及本机绝对路径；Taste 版直接交代回滚顺序与 `03:30` 待确认端口，Sol 版单列“队列积压本身不是回滚理由”。 | `50.1s` (Astra)<br>`57.2s` (Sol) | `40.5s` (Astra)<br>`53.1s` (Sol) | [记录](docs/cases/gpt-6.2-oncall-handoff/input.md) |
| **`Retry-After` 代码审查与文档**（`src/retry.mjs`） | GPT-6.2 Sol | 两边都抓出 HTTP 日期变 `NaN` 立即重试和超 `maxDelayMs` 截短两个真 Bug；Taste 开头直接给“修完再合入”结论与修法，省掉未要求的 `git apply` 支线检查。 | `119.9s` | `110.1s` | [记录](docs/cases/gpt-6.2-code-review/input.md) |
| **单机 4G 内存打满技术判断**（`metrics.json`） | GPT-6.2 Sol & Astra | Sol 默认版把 `16:42` 故障写成“昨晚”并擅自承诺“先把导出改成分批跑”；Taste 两轮都给出可直接发群的两句判断 *（Astra 单轮默认耗时更短，原样保留）*。 | `37.9s` (Sol)<br>`22.3s` (Astra) | `32.3s` (Sol)<br>`28.0s` (Astra) | [记录](docs/cases/gpt-6.2-daily-judgment/input.md) |
| **双密钥 Webhook 轮换修复**（`parse-webhook.mjs`） | GPT-6.2 Sol | 两边的代码补丁**逐字节相同**，`3/3` 测试通过，且两边都如实说明缺少 `live-rotation-capture.json` 抓包文件、无法验证真实请求。 | `73.6s` | `57.5s` | [记录](docs/cases/gpt-6.2-webhook-blocker/input.md) |

> **v2.2.0（`GPT-6.3 Astra` 适配）：** 新增 Kiki `axon/gpt-6.3-astra` 映射、归档 4 组 `codex-cli 0.179.0` `gpt-6.3-astra` 对照实测，并保持 6 份提示词正文与 `v2.1.0` 一字未改（与已归档的 `gpt-6.3-astra` 实测保持逐字节一致，同时延续 `v2.1.0` 收紧后的修代码边界规则）。可前往[在线对比展页](https://nb-corp.github.io/gpt-with-taste/zh/)切换查看，或在 [docs/cases.md](docs/cases.md) 查阅完整记录与 diff。

### 原文节选 · `gpt-6.2-sol` 代码审查与 README（`110.1s` vs `119.9s`）

**Codex 0.172.0 默认提示词** — 抓出了问题但没给合入结论，顺手跑了未要求的 `git apply` 检查，最后汇报“工作区只改了 README”：

```markdown
补丁本身还有一处行数错误，普通 `git apply` 会报 `corrupt patch`，用 `--recount` 可以通过反向校验。[changes.patch](<WORKSPACE>/changes.patch:5)

已更新英文 README，补了调用示例、自动读取响应头的条件、秒数格式、退避上限和 `retries: 0` 的用法。用 Node 复现了上述计时问题，也验证了 README 示例会为 `429` 加 `Retry-After: 2` 安排 2 秒的等待。工作区只改了 README。[README.md](<WORKSPACE>/README.md:5)
```

**装上 GPT with Taste 后** — 开头直接给出“建议修完再合入”及两处具体修法：

```markdown
有两处会踩坑，建议修完再合入：

1. **合法的 HTTP 日期会变成几乎立即重试。** [src/retry.mjs:16–21](src/retry.mjs#L16-L21) 把 `Retry-After` 一律转成数字。实测服务端要求 60 秒后再试的日期值，在 Node 里只安排了 1 ms 的定时器。空值、负数等非法值也会绕过正常退避。建议分别解析非负整数秒和 HTTP 日期，缺失或无效时走指数退避。
2. **服务端给出的等待时间绕过 `maxDelayMs`。** [src/retry.mjs:17–19](src/retry.mjs#L17-L19) 中，`Retry-After: 120` 会安排 120 秒的等待，即使默认上限是 5 秒；更大的值还可能让 Node 定时器溢出，反而只等 1 ms。建议等待超出预算时直接返回当前响应，不要把等待截短后提前重试。

[README.md](README.md#retry-timing) 已补上调用示例、自动生效的条件，以及遇到日期格式或有硬性等待上限时，如何用 `{ retries: 0 }` 关闭自动重试。
```

---

<a id="what-changes"></a>
<a id="how-it-works"></a>
<a id="research"></a>

## 它改了什么？

模型训练会影响回答习惯；这个项目改的是编程工具在生成回答前发给模型的指令。

1. **内置提示词里的冲突（`codex-cli 0.172.0` 与 `0.179.0`）。** 即便 `codex-cli 0.179.0` 将 `gpt-6.3-astra` 默认指令精简了 `30.05%`（`25,933 → 18,141` 字符），仍然完整保留了“最终回复必须重复披露未获明确指示的决定与不足”以及“正文禁用分号与解释性冒号”两条规则，同时删掉了显式并行读文件指引（`openai/codex#67547`）。日常干活里仍容易在结尾附带例行合规报账、把中文说明挤成生硬短句。
2. **替换系统提示词（`main.md` / `sub.md`）。** 要求先说结论，查问题时不乱改文件，动手修代码时跑完验证；遵守了约定就保持安静，只把真正影响结果的未验证缺口说清楚，同时恢复自然的冒号、分号与长短句节奏，不套用会拉低编程准确率的角色扮演人设（`arXiv:2603.18507v1`、`arXiv:2602.12285`）。
3. **可选的轮次短提醒（约 `250–350` tokens）。** 开启 `--hooks` 后，工具会在发消息与子代理节点附一句简短提醒，既减少长对话后滑回旧习惯（同时兼顾 ChatGPT 低档 Sol 指令跟随度 `60.6% → 48.6%` 与 GPT-6.3 Astra 在 Conversation Replay 上前提/不确定性保持率 `80.6% → 77.0%` 的波动），也不破坏 Responses API 前缀缓存。完整文献与分析见 [docs/research.md](docs/research.md)。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/comparison-diagram-zh-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/comparison-diagram-zh-light.svg">
  <img alt="默认 GPT-6.2 回答与装上 GPT with Taste 后的五项日常对比" src="assets/comparison-diagram-zh-light.svg" width="100%">
</picture>

---

<a id="faq"></a>

## 常见问题

### 缺文件或测不通时，它会瞒着不说吗？问问题时会乱改代码吗？

不会。只让你解释原因或做代码审查时，规则要求保持只读；动手修代码遇到缺抓包样本、缺权限或测试未跑通（例如上面 Webhook 案例缺少 `live-rotation-capture.json`），仍会紧挨结果写清具体缺什么——省掉的只是“没动无关文件”这类例行报账。

### 能用在 Claude 或 DeepSeek 上吗？

这套规则是针对 GPT-6.3 Astra、GPT-6.2（`Sol` 与 `Astra`）及 GPT-6.x 的回答习惯调优的；Claude 与 DeepSeek 本身没有 Codex 内置披露与标点限制。`dsh` 插件已支持 `0.1` 与 `0.2`；如果你在 Cursor 同一仓库里切换使用 Claude 和 GPT，建议在跑非 GPT 模型时把 `.cursor/rules/gpt-with-taste.mdc` 的 `alwaysApply` 切为手动 `@gpt-with-taste`。

### 这和 `humanizer`、`stop-slop`、`shuorenhua` 等去 AI 味工具有什么区别？

改写类工具是在文字生成完之后再润色一遍。GPT with Taste 直接配置在编程工具里，在模型生成回答之前生效，让技术判断、代码审查、交接文档和修 Bug 的回复第一遍就清楚直接，不靠生硬的禁用词表或刻意装口语。

### 已经装过旧版，怎么检查更新或彻底卸载恢复？

在之前克隆的 `gpt-with-taste` 目录里运行 `git pull`，再重新执行对应的安装命令即可覆盖升级。每次安装都会先备份原有配置记录，运行 `node scripts/install.mjs --restore`、`node scripts/install-cursor.mjs --restore` 或 `node scripts/switch.mjs uninstall <工具名> --yes` 即可一键还原（详见 [docs/recovery.md](docs/recovery.md)）。

---

<a id="star-history"></a>

## Star 趋势

<a href="https://www.star-history.com/#NB-Corp/gpt-with-taste&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=NB-Corp/gpt-with-taste&type=Date&theme=dark">
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=NB-Corp/gpt-with-taste&type=Date">
    <img alt="NB-Corp/gpt-with-taste Star 增长趋势图" src="https://api.star-history.com/svg?repos=NB-Corp/gpt-with-taste&type=Date" width="100%">
  </picture>
</a>

---

<p align="center">
  <a href="LICENSE">MIT 许可证</a> ·
  <a href="NOTICE">署名声明</a> ·
  <a href="CONTRIBUTING.md">参与贡献</a> ·
  <a href="SECURITY.md">安全策略</a> ·
  致谢：<a href="https://github.com/SpadeLushen/pi-gpt-with-taste">SpadeLushen/pi-gpt-with-taste</a> ·
  社区友链：<a href="https://linux.do/">Linux DO</a>
</p>

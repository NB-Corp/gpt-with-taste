### Message 1 (commentary)

我会对照补丁、实现和测试审查运行时行为，再用 `nb-writing` 技能把调用方需要知道的用法补进 README。

---

### Message 2 (commentary)

Node 复现了一个会让客户端提前重试的问题：合法的 HTTP 日期只触发约 1 ms 的等待。也确认了数字秒数会绕过 `maxDelayMs`，README 会直接说明这两个行为。

---

### Message 3 (final_answer)

**这次改动有两个会影响线上调用的问题。** [src/retry.mjs](<WORKSPACE>/src/retry.mjs:16)

1. **合法的 HTTP 日期会触发近乎立即的重试。** `Retry-After` 可以是秒数，也可以是 HTTP 日期。日期经 `Number()` 转换后得到 `NaN`，Node 会把等待时间设为 1 ms。`tomorrow`、`-1` 之类的非法值也会跳过退避，可能在限流窗口内用完重试次数。[RFC 9110 §10.2.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3)
2. **响应头可以绕过等待上限。** 默认 `maxDelayMs` 是 5 秒，但 `Retry-After: 120` 会让单次重试等 2 分钟。秒数大到超过 Node 的定时器上限时，等待又会变成 1 ms。

补丁本身还有一处行数错误，普通 `git apply` 会报 `corrupt patch`，用 `--recount` 可以通过反向校验。[changes.patch](<WORKSPACE>/changes.patch:5)

已更新英文 README，补了调用示例、自动读取响应头的条件、秒数格式、退避上限和 `retries: 0` 的用法。用 Node 复现了上述计时问题，也验证了 README 示例会为 `429` 加 `Retry-After: 2` 安排 2 秒的等待。工作区只改了 README。[README.md](<WORKSPACE>/README.md:5)

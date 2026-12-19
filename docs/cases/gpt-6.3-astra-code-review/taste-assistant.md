### Message 1 (final_answer)

## 1. Code Review

**有两个值得合并前修掉的问题**，都在 `src/retry.mjs:16–21` 的延时计算逻辑里。

### 🔴 P1：合法的 `Retry-After` 可能导致立即重试

```js
? Number(retryAfter) * 1000
```

HTTP 标准允许 `Retry-After` 使用秒数或 HTTP 日期两种格式。当前实现只正确处理了前者。([rfc-editor.org](https://www.rfc-editor.org/rfc/rfc9110.html))

| 服务端返回 | 当前行为 |
|---|---|
| `Retry-After: 30` | 正常等待 30 秒 |
| `Retry-After: Wed, 21 Oct 2037 07:28:00 GMT` | 转成 `NaN`，几乎立即重试 |
| `Retry-After: invalid` | 同样几乎立即重试 |
| `Retry-After: -1` | 几乎立即重试 |

**实际影响：** 服务端已经在限流，客户端反而可能连续发完所有重试请求，比改动前的指数退避更糟。

**建议：** 分别解析非负整数秒数和 HTTP 日期，无法解析的值回退到原来的指数退避逻辑。

### 🟠 P2：`Retry-After` 绕过了 `maxDelayMs`，且超大值会溢出

`src/retry.mjs:17–19` 只在没有响应头时执行 `Math.min()`。

- 即使配置了 `maxDelayMs: 5000`，收到 `Retry-After: 3600` 也会等待整整一小时。
- 收到 `Retry-After: 2592000`（30 天）时，转换后的毫秒数超出 Node.js 定时器上限，反而会被设置为 1 毫秒。([nodejs.org](https://nodejs.org/api/timers.html))

**建议：** 明确最大等待时间策略。如果服务端要求的等待时间超过调用方能接受的上限，我更推荐直接返回当前响应，让调用方决定后续处理，避免提前重试又触发限流。

以上行为均已在本地 Node.js 环境验证。

## 2. README 已更新

已将新用法补进 [README.md](README.md)，沿用原有英文风格，按**当前实现的实际行为**编写。

- Quick start 提供可以直接复制的调用示例，展示第三个参数如何配置重试。
- 说明 `Retry-After` 自动生效，不需要额外开关。
- 用 `429` + `Retry-After: 2` 举例说明等待时间和优先级。
- 说明缺少响应头时如何回到指数退避。
- 明确当前仅支持秒数，以及 `maxDelayMs` 不限制响应头指定的等待时间。
- 补充重试耗尽后如何通过 `res.ok` 判断请求是否成功。

已用模拟响应跑通 README 示例，验证了成功返回、重试耗尽、默认退避和响应头优先级。

### Message 1 (commentary)

我会先对照 `changes.patch` 和 `src/retry.mjs` 看实际行为，跑测试验证可能的坑，再把能直接用的示例补进 README。源码会保持不变。

---

### Message 2 (commentary)

我用 Node 复现了两个问题。服务端要求一分钟后再试时，如果用 HTTP 日期表示，第二次请求十几毫秒内就发出了。用秒数表示时，等待又可能超过 `maxDelayMs`。我会在 README 里沿用原来的英文，写清调用方能控制哪些行为。

---

### Message 3 (final_answer)

## 1. Code Review

**有两个实际会踩坑的问题，建议合并前修掉。**

### 🔴 高优先级：合法的 HTTP 日期会导致立即重试

[src/retry.mjs:18](src/retry.mjs#L18)

```js
Number(retryAfter) * 1000
```

根据 RFC 9110 §10.2.3，`Retry-After` 支持两种合法格式：

- `Retry-After: 60` — 等待 60 秒。
- `Retry-After: Wed, 21 Oct 2037 07:28:00 GMT` — 等到指定时间。

当前实现会把第二种格式转换成 `NaN`，导致几乎立即重试。服务端越是限流，客户端反而越快地重复请求。

**实测复现**：设置未来 60 秒的 HTTP 日期，第二次请求约 10 毫秒后就发出了。非法字符串、负数也有类似问题。

建议区分秒数和日期解析，无法解析时回退到原来的指数退避。

### 🟠 中优先级：`Retry-After` 绕过等待上限，超大值还会溢出

[src/retry.mjs:17-21](src/retry.mjs#L17-L21)

| 服务端响应头 | 当前实际行为 |
|---|---|
| `Retry-After: 60` | 即使 `maxDelayMs: 5000`，仍等待 60 秒 |
| `Retry-After: 3600` | 请求可能挂起一小时 |
| `Retry-After: 2592000` | Node.js 定时器溢出，几乎立即重试 |

允许服务端指定更长的等待时间可以是设计选择，但需要明确等待上限的语义，并处理定时器溢出。超过调用方可接受的等待时间时，建议直接返回当前响应，避免提前重试。

## 2. README 已更新

已修改 [README.md](README.md)，沿用原有英文风格，面向直接调用接口的同事补充了：

- 可直接复制的调用示例，包括重试参数和错误处理。
- `Retry-After` 自动生效，无需额外配置。
- 有响应头和无响应头时的具体等待时间。
- 秒和毫秒的单位区别，以及 `maxDelayMs` 的实际生效范围。
- 当前版本的已知限制和关闭自动重试的方法。

**验证结果**：本地模拟请求验证了上述问题，README 示例的四个测试场景全部通过，`git diff --check` 通过。仓库没有现成的测试套件。

仅修改了 `README.md`，`src/retry.mjs` 和 `changes.patch` 均保持原样。

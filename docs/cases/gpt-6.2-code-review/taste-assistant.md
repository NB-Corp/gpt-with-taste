### Message 1 (final_answer)

有两处会踩坑，建议修完再合入：

1. **合法的 HTTP 日期会变成几乎立即重试。** [src/retry.mjs:16–21](src/retry.mjs#L16-L21) 把 `Retry-After` 一律转成数字。实测服务端要求 60 秒后再试的日期值，在 Node 里只安排了 1 ms 的定时器。空值、负数等非法值也会绕过正常退避。建议分别解析非负整数秒和 HTTP 日期，缺失或无效时走指数退避。
2. **服务端给出的等待时间绕过 `maxDelayMs`。** [src/retry.mjs:17–19](src/retry.mjs#L17-L19) 中，`Retry-After: 120` 会安排 120 秒的等待，即使默认上限是 5 秒；更大的值还可能让 Node 定时器溢出，反而只等 1 ms。建议等待超出预算时直接返回当前响应，不要把等待截短后提前重试。

[README.md](README.md#retry-timing) 已补上调用示例、自动生效的条件，以及遇到日期格式或有硬性等待上限时，如何用 `{ retries: 0 }` 关闭自动重试。

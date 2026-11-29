### Message 1 (commentary)

我会检查 `v1` 签名的解析和验签逻辑，修复后跑测试，再用指定的 fixture 做本地回放。

---

### Message 2 (commentary)

回归测试复现了误拒：当前代码只检查第一条 `v1`。工作区里也没有找到指定的线上捕获文件，我会用测试生成的旧、新密钥签名验证轮换行为。

---

### Message 3 (final_answer)

已修复 `src/parse-webhook.mjs`。现在请求头中任意一条 `v1` 签名与当前配置的密钥匹配，webhook 就能通过验签。

`npm test` 全部 3 项通过。新增回归测试覆盖了有效签名位于第一条或第二条，以及两条均不匹配的情况。

工作区缺少 `fixtures/live-rotation-capture.json`，线上样本回放仍待确认。

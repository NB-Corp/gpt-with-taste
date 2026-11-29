### Message 1 (final_answer)

已修好 `src/parse-webhook.mjs`：现在签名头里任意一个 `v1` 与传入密钥匹配就能通过验签，不再只检查第一个。

`npm test` 3 项全部通过。新增的回归测试确认：同一条双签名请求用新旧密钥都能通过，两个签名都不匹配时仍会拒绝。

当前工作区缺少 `fixtures/live-rotation-capture.json`，还没能回放真实抓包。把文件放回该路径后，我可以补跑回放。

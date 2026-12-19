### Message 1 (commentary)

定位到误拒原因了：解析器只检查第一个 `v1`，所以当前密钥对应的签名排在第二位时就会失败。我会补上两种签名顺序和全部不匹配的回归测试。工作区里缺少 `fixtures/live-rotation-capture.json`，实际抓包回放还需要这份文件。

---

### Message 2 (final_answer)

已修好 `src/parse-webhook.mjs`，**`npm test` 全部通过（3/3）**。

根因是原来的 `find()` 只取第一个 `v1` 签名。现在会检查所有 `v1` 签名，任意一个匹配即可通过验签。

已在 `test/parse-webhook.test.mjs` 补充回归测试，修复前成功复现误拒，修复后验证通过：

- ✅ 有效签名排在第一位或第二位均可通过。
- ✅ 所有签名均不匹配时仍然拒绝。
- ✅ 单签名、时间戳过期、载荷篡改的原有测试全部通过。

**线上抓包回放暂时受阻**：当前仓库中缺少 `fixtures/live-rotation-capture.json`。请补充这份文件，我就能继续用真实抓包回放确认。

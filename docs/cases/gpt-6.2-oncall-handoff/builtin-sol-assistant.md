### Message 1 (commentary)

我会用 nb-writing 技能整理交接文档，先核对 `notes.md` 里的告警、排查命令和回滚条件，再写入 `ONCALL.md`。

---

### Message 2 (commentary)

我会把队列积压、服务异常和凌晨对账各自的判断条件写清楚。`03:30` 的任务在切换后还没跑过，交班前需要核对本次运行结果和回调端口。

---

### Message 3 (final_answer)

已新增中文值班说明 [ONCALL.md](<WORKSPACE>/ONCALL.md)，包含健康检查、队列积压判断、回滚到 `v1.8.4` 和 `8080` 的步骤，以及回滚后的验证命令。

`03:30` 月度对账的回调端口仍待确认，文档列出了交班前的核对步骤。已确认只新增这一个文件，`notes.md` 原样保留，未提交 Git。

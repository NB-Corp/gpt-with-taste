### Message 1 (commentary)

我先读 `metrics.json`，看看昨晚的内存峰值和 Redis 故障是怎么对上的，再帮你拟两句群里能直接发的话。

---

### Message 2 (commentary)

记录显示，导出进程的 RSS 冲到 3.1 GB，Redis 被 OOM killer 终止后，看板返回了 9 分钟的 500。我会用 brainstorm-to-decision 技能对照两个方案各自能解决的故障。

---

### Message 3 (final_answer)

我会先给导出任务限内存，再把这两处看板缓存迁到进程内 LRU，暂缓上 Sentinel。看板只有一个 Node 进程，峰值 76.5 QPS，两处缓存合计 60 个键，估算占用 4.2 MB。前提是 Redis 只承担可回源的缓存，且重启后数据库扛得住冷缓存流量。[metrics.json](<WORKSPACE>/metrics.json)

这次导出进程冲到 3.1 GB，同机 Redis 被 OOM killer 杀掉，连接错误又直接变成了 9 分钟的 500。Sentinel 要靠独立机器上的副本才能在这类故障中接管，导出任务的内存争用仍需要单独处理。迁移时给 LRU 设容量上限，看板汇总沿用 5 分钟 TTL，团队名单保留现有的 10 分钟。[metrics.json](<WORKSPACE>/metrics.json)

**群里可以直接发**

> 我建议这次先不上 Sentinel，昨晚是导出把同一台机器的内存打满了，先把导出改成分批跑，再给它单独设个内存上限。看板现在是单进程，缓存也就几十个键，确认冷启动回源扛得住之后，我倾向于用带容量上限的进程内 LRU。

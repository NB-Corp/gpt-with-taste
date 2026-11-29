# 11-28 晚账单导出服务切换随手记

- 21:10 把 `billing-worker` 从旧端口 `8080` 切到 `18080` 了，systemd 单元名还是 `billing-worker.service`（机器 `prod-ap-02`）。
- 旧配置里的 `LEGACY_XML_EXPORT=1` 和 `S3_TMP_PREFIX_OLD` 已经彻底删掉不用管了，之前排查时算过一次二进制 sha256 `9f86d081884c7d659a2feaa0c55ad015` 确认包没坏。
- 健康检查现在看 `curl -fsS http://127.0.0.1:18080/healthz`，正常返回 `{"ok":true,"queueDepth":0}`；如果 `queueDepth` 持续 > 200 超过 5 分钟说明上游对象存储卡住了。
- 日志直接看 `journalctl -u billing-worker -n 100 --no-pager`。
- 真炸了要回退的话：把 `/etc/billing-worker/env` 里的 `LISTEN_PORT=18080` 改回 `8080`，再把软链 `/opt/billing-worker/current` 指回 `/opt/billing-worker/releases/v1.8.4`，然后 `systemctl restart billing-worker`，最后再敲一遍 `8080/healthz` 确认绿了就行。
- 对了，凌晨 `03:30` 有个月度对账定时任务 `billing-reconcile.timer`，今晚切完端口还没到点跑过第一次，不确定它调本地回调是不是已经读了新端口配置（早上交班前得瞄一眼 `systemctl status billing-reconcile.service`）。

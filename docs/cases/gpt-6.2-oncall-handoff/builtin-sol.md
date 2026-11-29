# 账单导出服务夜间值班操作说明

在 `prod-ap-02` 上操作。账单导出由 `billing-worker.service` 运行，当前监听 `18080`，回滚后监听 `8080`。

## 导出异常时怎么查

```bash
curl -fsS http://127.0.0.1:18080/healthz
journalctl -u billing-worker -n 100 --no-pager
```

- 正常响应示例为 `{"ok":true,"queueDepth":0}`。
- `queueDepth` 持续大于 `200` 且超过 `5` 分钟时，按上游对象存储阻塞排查，从上述日志定位对象存储相关报错。
- 健康检查失败时，用 `systemctl status billing-worker.service --no-pager` 配合日志确认服务状态。故障与本次切换有关且需要恢复服务时，按下节回滚。

## 回滚到 v1.8.4 和端口 8080

1. 编辑 `/etc/billing-worker/env`，将 `LISTEN_PORT=18080` 改为 `LISTEN_PORT=8080` 并保存。
2. 将 `/opt/billing-worker/current` 指回 `/opt/billing-worker/releases/v1.8.4`，确认 `readlink` 输出为该版本路径。

   ```bash
   sudo ln -sfnT /opt/billing-worker/releases/v1.8.4 /opt/billing-worker/current
   readlink /opt/billing-worker/current
   ```

3. 重启服务，再检查 `8080` 上的健康接口。

   ```bash
   sudo systemctl restart billing-worker
   curl -fsS http://127.0.0.1:8080/healthz
   ```

   健康接口返回 `"ok":true` 即通过回滚验证。如果重启报错、健康检查失败或响应未返回 `"ok":true`，先核对 `LISTEN_PORT` 和 `current` 的目标，再查看上节的服务状态及日志。

## 03:30 月度对账

`billing-reconcile.timer` 在 `03:30` 触发月度对账。端口切换后的首轮运行尚未验证，本地回调是否已读取 `18080` 也待确认。任务触发后、早上交班前执行：

```bash
systemctl status billing-reconcile.service --no-pager
journalctl -u billing-reconcile.service -n 100 --no-pager
```

核对 `03:30` 这次的退出结果和回调记录。回调端口应与当时账单导出服务的监听端口一致，正常运行用 `18080`，已回滚则用 `8080`。如果有回调报错，先核对日志里的目标端口和对应的 `/healthz`。交班时说明本次对账结果，以及回调端口是否已确认。

# 账单导出服务夜班操作说明

在 `prod-ap-02` 上执行以下操作。`billing-worker.service` 切换后监听 `18080`，回滚后监听 `8080`。修改配置、切换软链和重启服务需要管理员权限。

## 导出异常时先查健康状态和日志

```sh
curl -fsS http://127.0.0.1:18080/healthz
journalctl -u billing-worker -n 100 --no-pager
```

- 正常响应示例为 `{"ok":true,"queueDepth":0}`。
- 如果请求失败或 `ok` 为 `false`，查看上面命令输出的最近 100 条日志，确认服务报错。
- 如果队列积压，重复执行健康检查并记录时间。`queueDepth` 持续大于 `200` 超过 5 分钟，说明上游对象存储阻塞，先排查对象存储。

## 确需回滚时恢复到 v1.8.4

按顺序操作。任一步失败就停下检查，尤其要在重启前确认端口和软链都已恢复。

1. 编辑 `/etc/billing-worker/env`，将 `LISTEN_PORT=18080` 改为 `LISTEN_PORT=8080`，保存后核对。

   ```sh
   grep '^LISTEN_PORT=' /etc/billing-worker/env
   ```

2. 确认旧版本目录存在后，将 `current` 软链指回旧版本。以下命令应输出 `/opt/billing-worker/releases/v1.8.4`。没有输出或路径不符时不要重启。

   ```sh
   test -d /opt/billing-worker/releases/v1.8.4 &&
   ln -sfnT /opt/billing-worker/releases/v1.8.4 /opt/billing-worker/current &&
   readlink -f /opt/billing-worker/current
   ```

3. 重启服务，在 **8080** 端口验证健康状态。

   ```sh
   systemctl restart billing-worker
   curl -fsS http://127.0.0.1:8080/healthz
   ```

   确认返回 `"ok":true`，再检查 `queueDepth`。如果请求失败或健康状态异常，重新查看 `billing-worker` 日志，暂不能判定回滚成功。

## 03:30 后、早班交接前检查月度对账

`billing-reconcile.timer` 在凌晨 `03:30` 触发月度对账。切换记录中尚未确认对账任务的本地回调是否已改用 `18080`。交班前用以下命令检查执行结果。

```sh
systemctl status billing-reconcile.service
```

核对最近一次执行时间和结果，确认本次任务已运行并成功结束。如果回调连接失败，检查它访问的端口是否与 `billing-worker` 实际监听的端口一致。若已回滚，应使用 `8080`。

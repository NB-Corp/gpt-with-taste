# 账单导出服务值班说明

在 `prod-ap-02` 上执行以下命令。`billing-worker.service` 当前监听 `18080`，回滚后监听 `8080`。

## 导出异常时先查健康状态

```sh
curl -fsS http://127.0.0.1:18080/healthz
```

正常且队列为空时返回 `{"ok":true,"queueDepth":0}`。如果 `queueDepth` 大于 200，重复检查。若连续超过 5 分钟都高于 200，优先排查上游对象存储阻塞。

如果健康检查失败或导出仍有异常，查看服务最近 100 条日志。

```sh
journalctl -u billing-worker -n 100 --no-pager
```

## 需要回滚时恢复 v1.8.4

1. 执行 `sudoedit /etc/billing-worker/env`，将 `LISTEN_PORT=18080` 改为 `LISTEN_PORT=8080`，保存退出。
2. 将当前版本的软链指回 `v1.8.4`。

   ```sh
   sudo ln -sfnT /opt/billing-worker/releases/v1.8.4 /opt/billing-worker/current
   ```

3. 软链更新成功后，执行 `sudo systemctl restart billing-worker`。
4. 在旧端口验证服务。

   ```sh
   curl -fsS http://127.0.0.1:8080/healthz
   ```

   确认响应中 `ok` 为 `true`。若请求失败或 `ok` 异常，查看上述服务日志，核对端口配置和软链目标。

## 03:30 月度对账

`billing-reconcile.timer` 将在 03:30 触发切换端口后的首次对账。本地回调是否已使用新端口仍待验证。03:30 之后、早上交班前检查本次执行时间和退出状态。

```sh
systemctl status billing-reconcile.service
```

若对账失败，查看本次任务日志，核对本地回调请求的端口与账单导出服务当前监听的端口是否一致。

```sh
journalctl -u billing-reconcile.service -n 100 --no-pager
```

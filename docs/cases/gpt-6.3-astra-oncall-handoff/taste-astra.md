# 账单导出服务值班手册

在 `prod-ap-02` 上操作。`billing-worker.service` 当前监听 `18080`，回滚后监听 `8080`。

## 导出失败或变慢时

```sh
curl -fsS http://127.0.0.1:18080/healthz
```

正常返回示例：`{"ok":true,"queueDepth":0}`。

- **请求失败或 `ok` 不为 `true`**：查看服务最近 100 条日志。
  ```sh
  journalctl -u billing-worker -n 100 --no-pager
  ```
- **队列积压**：重复健康检查，记录 `queueDepth` 和时间。如果 `queueDepth` 持续大于 `200` 超过 5 分钟，优先排查上游对象存储。

## 需要回滚时：恢复 v1.8.4 和端口 8080

1. 编辑 `/etc/billing-worker/env`，把 `LISTEN_PORT=18080` 改为 `LISTEN_PORT=8080`，保存退出。
2. 将 `current` 软链指回旧版本，成功后重启服务：
   ```sh
   ln -sfn /opt/billing-worker/releases/v1.8.4 /opt/billing-worker/current &&
     systemctl restart billing-worker
   ```
3. 在 **8080** 上重新检查：
   ```sh
   curl -fsS http://127.0.0.1:8080/healthz
   ```
   确认响应中有 `"ok":true`，再检查队列是否仍有积压。如果请求失败或 `ok` 不为 `true`，回看服务日志，回滚尚未确认成功。

## 03:30 月度对账：早班交接前必查

`billing-reconcile.timer` 在 03:30 触发月度对账。切换端口后的首次运行结果尚未确认，重点看本地回调是否已改用 `18080`。

03:30 后、交班前，查看本次对账的执行时间和退出状态：

```sh
systemctl status billing-reconcile.service
```

确认看到的是本次运行且退出成功。若报本地连接失败，核对回调端口与实际监听端口是否一致（当前 `18080`，已回滚则为 `8080`）。

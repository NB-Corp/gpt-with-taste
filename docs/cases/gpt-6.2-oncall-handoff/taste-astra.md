# 账单导出服务值班指南

以下操作都在 `prod-ap-02` 上执行。`billing-worker.service` 当前监听 `18080`，回滚后监听 `8080`。

## 导出异常时，先查健康状态和队列

```sh
curl -fsS http://127.0.0.1:18080/healthz
```

正常返回 `{"ok":true,"queueDepth":0}`。如果 `queueDepth` 大于 200，重复检查；若连续超过 5 分钟都高于 200，说明上游对象存储阻塞，先排查对象存储。

如果健康检查失败，或导出仍然异常，查看服务最近 100 条日志：

```sh
journalctl -u billing-worker -n 100 --no-pager
```

## 需要回滚时，恢复 v1.8.4 和端口 8080

1. 编辑 `/etc/billing-worker/env`，把 `LISTEN_PORT=18080` 改为 `LISTEN_PORT=8080`，保存文件。
2. 把当前版本的软链接指回 v1.8.4：
   ```sh
   ln -sfnT /opt/billing-worker/releases/v1.8.4 /opt/billing-worker/current
   ```
3. 重启服务：
   ```sh
   systemctl restart billing-worker
   ```
4. 在旧端口验证回滚：
   ```sh
   curl -fsS http://127.0.0.1:8080/healthz
   ```
   确认返回 `"ok":true`，并检查 `queueDepth`。如果请求失败或 `ok` 不为 `true`，查看上面的服务日志，排查重启后的报错。

## 03:30 月度对账：早班交接前核对结果

`billing-reconcile.timer` 在 03:30 触发月度对账。切换端口后，这项任务尚未首次运行，本地回调是否已读取新端口配置仍待确认。03:30 后、早班交接前，查看本次运行的时间和退出状态：

```sh
systemctl status billing-reconcile.service
```

如果对账失败，查看状态输出中的回调报错，核对回调使用的端口与 `billing-worker` 实际监听的端口是否一致。

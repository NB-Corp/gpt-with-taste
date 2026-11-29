# 账单导出服务｜夜班操作说明

在 `prod-ap-02` 上执行以下命令。账单导出服务的 systemd 单元是 `billing-worker.service`，当前监听 `18080`；回滚后改查 `8080`。

## 导出异常：先查健康和日志

```bash
curl -fsS http://127.0.0.1:18080/healthz
journalctl -u billing-worker -n 100 --no-pager
```

- 正常返回 `{"ok":true,"queueDepth":0}`。
- `queueDepth` 持续 **大于 200 超过 5 分钟**，先查上游对象存储；队列积压本身不是回滚理由。
- 健康检查失败时，结合日志判断是否与本次切换有关。切换导致导出服务不可用时，按下节回滚。

## 回滚到 `8080` / `v1.8.4`

1. 编辑 `/etc/billing-worker/env`，把 `LISTEN_PORT=18080` 改为 `LISTEN_PORT=8080`，保存。
2. 把 `/opt/billing-worker/current` 软链接指回 `/opt/billing-worker/releases/v1.8.4`：

   ```bash
   sudo ln -sfnT /opt/billing-worker/releases/v1.8.4 /opt/billing-worker/current
   ```

3. 端口和软链接都改好后，重启服务：

   ```bash
   sudo systemctl restart billing-worker
   ```

4. 检查旧端口，确认返回 `"ok":true` 才算回滚成功：

   ```bash
   curl -fsS http://127.0.0.1:8080/healthz
   ```

   若重启失败或 `8080` 健康检查仍不通过，重查上面的 `billing-worker` 日志，带上报错升级处理。

## 03:30 月度对账：早班交接前核对结果

`billing-reconcile.timer` 在 `03:30` 触发月度对账。切换后首次运行的结果待核实，本地回调是否读取了新端口配置也尚未确认。

```bash
systemctl status billing-reconcile.service
```

核对 `03:30` 这次的执行时间和退出结果。若未看到本次执行、执行失败或有回调错误，交班前查看 `journalctl -u billing-reconcile.service -n 100 --no-pager`，把执行结果和报错交给早班。若已回滚，排查回调时以 `8080` 为当前监听端口。

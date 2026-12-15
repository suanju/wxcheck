# 典型应用场景、自动切流架构与申诉恢复 SOP

> 在线专题阅读：  
> - [微信域名防封检测 API 与自动化巡检方案](https://wxcheck.it.com/wechat-domain-api)  
> - [公众号 / 朋友圈 / 微信群与短链外链防拦截实战](https://wxcheck.it.com/wechat-official-account-links)  
> - [微信「已停止访问该网页」申诉解封全攻略](https://wxcheck.it.com/wechat-link-appeal)

---

## 1. 四大自动化风控集成场景

| 场景阶段 | 推荐调用频率 | 推荐接口 | 自动化处置规则 |
| :--- | :--- | :--- | :--- |
| **1. 发版 / 投放前合规预检** | CI/CD 或运营提交发布前触发 | `POST /v1/check` | 仅当 `level === "PASS"` 放行发布；命中 `WARNING` / `COPY` / `BLOCKED` 直接阻断并提示换域 |
| **2. 落地域名池定时批量巡检** | 核心域每 `60 ~ 180 秒` 一轮；常规域每 `5 ~ 10 分钟` | `POST /v1/check/batch` | 单批打包 `10 ~ 50` 个域名入口与短链；命中 `WARNING` 推送告警并降权，命中 `BLOCKED` 进入复核 |
| **3. 短链网关秒级故障自动切流** | 监听巡检告警即时触发 | `POST /v1/check` (`no_cache: true`) | 间隔 3 ~ 5 秒穿透缓存复核，连续 2 次确认非 `PASS` 自动从路由池摘除并切至热备健康域名 |
| **4. 申诉提交后的自动解封复检** | 每 `15 ~ 30 分钟` 低频轮询 | `POST /v1/check` (`no_cache: true`) | 无需人工反复在微信内点击测试，状态从 `BLOCKED` / `WARNING` 恢复为 `PASS` 即刻推送通知 |

---

## 2. 落地域名自动切流参考架构

```mermaid
sequenceDiagram
    participant Scheduler as 业务巡检服务
    participant Guard as 微安检测 API (wxcheck.it.com)
    participant Router as 短链 / 流量网关
    participant Alert as 企微 / 钉钉 / 飞书告警

    Scheduler->>Guard: POST /v1/check/batch (巡检活跃域名池)
    Guard-->>Scheduler: 返回各域名 level / title / desc / appeal

    alt level == PASS
        Scheduler->>Scheduler: 保持当前路由权重不变
    else level == WARNING
        Scheduler->>Alert: 发送蓝标风险预警 (含拦截文案)
        Scheduler->>Router: 适当降低该域名权重并重点关注
    else level == BLOCKED 或 COPY
        Scheduler->>Guard: POST /v1/check (no_cache=true 二次复核)
        Guard-->>Scheduler: 确认仍为 BLOCKED / COPY
        Scheduler->>Router: 立即摘除异常域名，秒级切流至热备健康域
        Scheduler->>Alert: 发送阻断切流通知 + 官方 appeal 申诉地址
    end
```

---

## 3. 四大微信流量渠道外链避坑实战

### 3.1 微信公众号推文 / 菜单栏 / 阅读原文
- **常见风险**：推文发出后无法修改历史外链，一旦阅读原文或菜单栏域名在阅读峰值窗口被红标拦截或限制长按复制，整篇推文转化瞬间归零。
- **最佳实践**：推文发布前务必使用**带完整 UTM/追踪参数的真实 URL** 执行预检；菜单栏使用已完成 ICP 备案且与营销活动域物理隔离的稳定主域；发后前 2 小时每 `1 ~ 2 分钟` 自动巡检一次。

### 3.2 微信社群与企业微信私域群发
- **常见风险**：短时间内向大量好友/群聊集中分发相同外部域名，容易叠加用户折叠或投诉信号触发封禁。
- **最佳实践**：在企微 SOP 话术系统中接入 `POST /v1/check` 预检关卡，对不同批次客群做分域分发，避免单一域名集中承压。

### 3.3 朋友圈海报二维码与 H5 活动页
- **常见风险**：印在海报上的静态二维码无法撤回；包含助力、红包、互动测试、抽奖等字样的 H5 极易命中游戏/互动测试类红标（如 `block_type: "41"`）。
- **最佳实践**：海报二维码统一指向企业可控的自建跳转中间域，并准备 2 ~ 3 个热备落地域名；**同时将二维码短链入口与最终落地页 URL 纳入批量巡检清单**。

### 3.4 第三方短链接与多级 302 跳转
- **常见风险**：公共免费短链常因其他租户违规而被微信整体拉黑或施加长按复制限制，导致自家完全合规的落地页被「连坐」拦截。
- **最佳实践**：重要投放使用企业自有已备案短域名自建跳转，将跳转链路控制在 1 跳以内，拒绝多层第三方短链嵌套。

---

## 4. 命中拦截后的合规整改与申诉恢复 SOP

当检测到域名处于 `BLOCKED` / `WARNING` / `COPY` 状态时，建议按以下 6 步闭环处置：

1. **留存完整风控证据**：记录受阻完整 URL 以及接口返回的 `level`、`block_type`、`title` 与 `desc`，判断是单路径拦截还是全根域受限。
2. **先切流止损再排查**：优先在流量网关切换至热备健康域名，避免线上流量持续空耗。
3. **核验备案与 HTTPS 完整性**：确认工信部 ICP 备案有效、无接入商注销异常，且全站 HTTPS 证书有效、无混合内容告警。
4. **彻底清理高危元素**：移除诱导分享/强制关注文案、可疑多层跳转、APK 直接下载引导、来源不明的第三方外链脚本及潜在挂马文件。
5. **通过官方 `appeal` 入口提交申诉**：打开接口返回的官方申诉链接或访问微信安全中心（`weixin110.qq.com`），提供清晰的域名归属证明、ICP 备案信息与客观整改说明。
6. **穿透缓存自动复检**：提交申诉后定时调用 `POST /v1/check`（`no_cache: true`）持续复检，待状态恢复 `PASS` 后再重新启用，并做好核心业务域与营销活动域的长期隔离。

---

👉 还有疑问？查看 **[常见问题 FAQ（docs/FAQ.md）](./FAQ.md)**

# 双平台典型应用场景、自动切流架构与申诉恢复 SOP

> 在线专题阅读：  
> - [微信风控展示（四态拦截页对照）](https://wxcheck.it.com/risk-showcase)  
> - [QQ风控展示（红页停止访问、风险提示、未备案提醒与复制访问全对照）](https://wxcheck.it.com/qq-risk-showcase)  
> - [微信与 QQ 域名防封检测 API 与自动化巡检方案](https://wxcheck.it.com/wechat-domain-api)  
> - [公众号 / 朋友圈 / 微信群与短链外链防拦截实战](https://wxcheck.it.com/wechat-official-account-links)  
> - [微信「已停止访问该网页」申诉解封全攻略](https://wxcheck.it.com/wechat-link-appeal)

---

## 1. 四大自动化风控集成场景

| 场景阶段 | 推荐调用频率 | 推荐接口与参数 | 自动化处置规则 |
| :--- | :--- | :--- | :--- |
| **1. 发版 / 投放前双端合规预检** | CI/CD 或运营提交发布前触发 | `POST /v1/check`<br>`platform: ["wechat", "qq"]` | 微信与 QQ 均 `PASS` 放行发布；若任一平台命中 `BLOCKED` / `COPY` / `WARNING`，按渠道与 `middle_type` 提示换域或补齐备案 |
| **2. 落地域名池定时批量巡检** | 核心域每 `60 ~ 180 秒`；常规域每 `5 ~ 10 分钟` | `POST /v1/check/batch`<br>按渠道传 `"wechat"` / `"qq"` / 双平台数组 | 单批打包 `10 ~ 50` 个域名入口与短链；QQ 自动走原生批量 RPC；命中 `WARNING` 告警降权，命中 `BLOCKED`/`COPY` 进入复核 |
| **3. 短链网关分渠道自动切流** | 监听巡检告警即时触发 | `POST /v1/check`<br>`no_cache: true` | 间隔 3 ~ 5 秒穿透缓存复核，连续 2 次确认非 `PASS` 后按 UA/渠道精准切换热备域名，保留微信与 QQ 双端健康流量 |
| **4. 申诉提交后的自动解封复检** | 每 `15 ~ 30 分钟` 低频轮询 | `POST /v1/check`<br>`no_cache: true` | 无需人工反复在微信/QQ 内点击测试，状态从 `BLOCKED` / `WARNING` / `COPY` 恢复为 `PASS` 即刻通知业务恢复 |

---

## 2. 微信 + QQ 双平台落地域名自动切流参考架构

同一域名在微信与 QQ 的风控策略相互独立（例如：微信正常放行 `PASS`，而 QQ 触发红页阻断 `BLOCKED`、未备案提醒 `middle_type="ICP_UNFILED"` 或复制访问限制 `middle_type="COPY_ONLY"`）。通过双平台联检与分渠道路由，既能第一时间止损，又能避免「误伤另一正常平台」：

```mermaid
sequenceDiagram
    participant Scheduler as 业务巡检服务
    participant Guard as 微安腾讯检测 API (wxcheck.it.com)
    participant Router as 短链 / 分渠道流量网关
    participant Alert as 企微 / 钉钉 / 飞书告警

    Scheduler->>Guard: POST /v1/check/batch (platform=["wechat","qq"])
    Guard-->>Scheduler: 返回 wechat & qq 分平台 level / middle_type / block_type

    alt 双端均为 PASS
        Scheduler->>Scheduler: 保持微信与 QQ 路由权重不变
    else 任一平台为 WARNING (微信蓝标 / QQ RISK_TIP / ICP_UNFILED)
        Scheduler->>Alert: 发送对应平台预警 (附 middle_type / desc)
        Scheduler->>Router: 降低受损平台权重或引导切换已备案域
    else 任一平台为 BLOCKED (微信红标 / QQ 红页) 或 COPY
        Scheduler->>Guard: POST /v1/check (受损平台 + no_cache=true 二次复核)
        Guard-->>Scheduler: 确认仍为 BLOCKED / COPY
        Scheduler->>Router: 秒级摘除受损平台入口，自动切至热备健康域
        Scheduler->>Alert: 发送切流通知 + block_type & appeal / 站长申述线索
    end
```

---

## 3. 微信与 QQ 多流量渠道外链避坑实战

### 3.1 微信公众号推文 / 菜单栏 / 阅读原文
- **常见风险**：推文发出后无法修改历史外链，一旦阅读原文或菜单栏域名在阅读峰值窗口被红标拦截或限制长按复制，整篇推文转化瞬间归零。
- **最佳实践**：推文发布前务必使用**带完整 UTM/追踪参数的真实 URL** 执行预检；菜单栏使用已完成 ICP 备案且与营销活动域物理隔离的稳定主域；发后前 2 小时每 `1 ~ 2 分钟` 自动巡检一次。

### 3.2 微信社群与企业微信私域群发
- **常见风险**：短时间内向大量好友/群聊集中分发相同外部域名，容易叠加用户折叠或投诉信号触发封禁。
- **最佳实践**：在企微 SOP 话术系统中接入 `POST /v1/check` 预检关卡，对不同批次客群做分域分发，避免单一域名集中承压。

### 3.3 QQ 群、QQ 私聊、QQ 频道与游戏/工具社群外链
- **常见风险**：
  - **QQ 红页硬拦截（`level="BLOCKED"`）**：涉诈引流、恶意钓鱼、服务器挂马、异常 IP/端口直连或被多人集中举报的链接会直接命中 `/middlefraud`（`MIDDLE_FRAUD`）、`/middlescam.html`（`MIDDLE_SCAM`）或 `/pc.html`（`BLOCKED`），显示「已停止访问该网页」且无继续访问入口，转化瞬间归零；未授权分享或受限下载还会命中 `/middlec.html` / `/middled.html`。
  - **未完成 ICP 备案提醒（`middle_type="ICP_UNFILED"`）**：未完成国内 ICP 备案或刚备案尚未同步的域名（尤其 `.top` / `.xyz` / `.icu` 等新后缀或海外域名），在 QQ 内极易命中 `subeviltype=2821` 未备案温馨提醒。
  - **安全风险与复制访问限制**：陌生新域/诱导举报页可能触发 `middle_type="RISK_TIP"`（`/middlect.html?iscontinue=1`、`/urlshare.html`、`/middlea.html`）；裸 IP、敏感下载直链或跨站跳转会触发无「继续访问」按钮的 `middle_type="COPY_ONLY"`（`/middlem.html`、无 `iscontinue=1` 的 `/middlect.html`、`/middlej.html`）。
- **最佳实践**：
  - 在发往 QQ 群 / 频道 / 客服机器人前统一调用 `POST /v1/check`（`platform: "qq"` 或 `["wechat", "qq"]`）。
  - 捕获 `level === "BLOCKED"` 或 `level === "COPY"` 时秒级切流至热备健康域；捕获 `level === "WARNING"` 时直接判断 `data.middle_type === "ICP_UNFILED"`，针对 QQ 渠道优先分配已完成工信部 ICP 备案且在安全库已同步的合规域名。
  - 利用 QQ 原生批量 RPC 优势，对全部社群外链池进行分钟级批量全检。

### 3.4 朋友圈海报二维码与第三方短链跳转
- **常见风险**：印在海报上的静态二维码无法撤回；含助力、红包、互动测试、抽奖等字样的 H5 极易命中微信红标（如 `block_type: "41"`）；公共免费短链常因其他租户违规在微信或 QQ 侧整体受限，导致合规落地页被「连坐」。
- **最佳实践**：重要投放使用企业自有已备案短域名自建 1 跳跳转，并准备 2 ~ 3 个热备落地域名；**同时将短链入口 URL 与最终落地页 URL 纳入双平台批量巡检清单**。

---

## 4. 命中拦截后的合规整改与双平台申诉恢复 SOP

当微信或 QQ 检测到域名处于 `BLOCKED` / `WARNING` / `COPY` 状态时，建议按以下 6 步闭环处置：

1. **留存完整风控证据**：记录受阻完整 URL 以及接口返回的 `platform`、`level`、`middle_type`、`block_type`、`title`、`desc`（微信留存 `appeal`；QQ 留存 `block_type`、`middle_type` 与 `platform_meta.jump_url`），明确是微信单端、QQ 单端还是双端同时受限。
2. **先分渠道切流止损再排查**：优先在流量网关将受损平台的入口切换至热备健康域名，避免线上流量持续空耗。
3. **核验备案与 HTTPS 完整性**：确认工信部 ICP 备案有效、无接入商注销异常，且全站 HTTPS 证书有效、无混合内容告警（可一次性解决大量微信 `COPY` 与 QQ `middle_type="ICP_UNFILED"` 问题）。
4. **彻底清理高危元素**：移除诱导分享/强制关注文案、可疑多层跳转、APK 直接下载引导、来源不明的第三方外链脚本及潜在挂马文件。
5. **按对应平台官方入口提交申诉**：
   - **微信侧**：打开接口返回的官方 `appeal` 链接或访问微信网址安全中心（`weixin110.qq.com`），提供域名归属证明、ICP 备案信息与整改说明。
   - **QQ 侧**：通过红页/中间页对应的「申请恢复访问」或「站长申述」入口及腾讯网址安全中心（`urlsec.qq.com`）提交备案号同步或解封核验。
6. **穿透缓存自动复检**：提交申诉后定时调用 `POST /v1/check`（`no_cache: true`）对微信与 QQ 分别或并行复检，待状态恢复 `PASS` 后再重新放量，并长期做好官网主域与营销活动域的物理隔离。

---

👉 还有疑问？查看 **[常见问题 FAQ（docs/FAQ.md）](./FAQ.md)**

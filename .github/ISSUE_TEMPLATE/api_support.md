---
name: API 接入咨询与问题反馈
about: 反馈微信 / QQ 线上检测服务异常、API 对接疑问或 SDK 使用问题
title: "[API] "
labels: support
assignees: ""
---

> ⚠️ **安全提醒**：请勿在 Issue 中粘贴你的真实 `X-API-Key` 或任何私密业务凭证！

### 1. 使用的平台与端点
**检测平台：**
- [ ] 微信（`platform: "wechat"` / 默认）
- [ ] QQ（`platform: "qq"`）
- [ ] 微信 + QQ 多平台并行（`platform: ["wechat", "qq"]`）

**调用方式：**
- [ ] 在线网页检测（`https://wxcheck.it.com/`）
- [ ] `POST /v1/check`
- [ ] `POST /v1/check/batch`
- [ ] `GET /v1/status`
- [ ] `GET /v1/key/info`
- [ ] SDK 示例（请注明语言：TypeScript / Python / Go / PHP / Java）

### 2. 现象描述
请简要描述你遇到的问题、期望结果与实际返回状态码（如 `level`、`middle_type`、`block_type`）：

### 3. 脱敏请求与响应信息（如有）
- `trace_id`（响应体中的追踪 ID，便于排查）：
- HTTP 状态码 / `error.code`：
- 发生时间（含时区）：

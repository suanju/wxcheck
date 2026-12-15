# 开放 API 对接文档（OpenAPI Reference）

> **主站 Base URL**：`https://wxcheck.it.com`  
> **备用 Base URL**：`https://wxcheck.xisb.cn`  
> **在线交互文档与免费试用 Key 领取**：[https://wxcheck.it.com/](https://wxcheck.it.com/)

---

## 1. 鉴权与请求规范

所有 `/v1/*` 业务接口均采用 **JSON** 通信（UTF-8），支持以下两种标准 API Key 鉴权请求头（二选一）：

```http
X-API-Key: wxg_your_api_key_here
```

或：

```http
Authorization: Bearer wxg_your_api_key_here
```

> ⚠️ **安全提醒**：请务必在后端服务中保管与调用 API Key，**严禁将密钥硬编码在浏览器前端代码、小程序源码或移动端安装包内**。如需先试跑联调，可前往 [https://wxcheck.it.com/](https://wxcheck.it.com/) 一键免费领取 50 次试用 API Key。

可选追踪请求头：
- `X-Request-Id`：调用方自定义链路追踪 ID，服务端将透传或自动生成 UUID 并返回在响应体 `trace_id` 字段中。

---

## 2. 接口端点总览

| 方法 | 路径 | 所需权限 (`scope`) | 说明 |
| :---: | :--- | :---: | :--- |
| `POST` | `/v1/check` | `check` | 单条链接实时风控检测，返回四态裁决与 `weixin110` 拦截页文案 |
| `POST` | `/v1/check/batch` | `check` | 批量并发检测（默认最多 50 条/批），批内 Singleflight 去重、按输入下标保序返回 |
| `GET` | `/v1/status` | `status` | 查询服务与集群可用状态、短缓存命中统计，便于接入侧健康监控 |

---

## 3. 单条检测：`POST /v1/check`

### 请求参数（JSON Body）

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| :--- | :--- | :---: | :---: | :--- |
| `url` | `string` | ✅ | - | 待检测完整链接，须以 `http://` 或 `https://` 开头，长度 ≤ `2048` 且不含控制字符 |
| `fetch_copy` | `boolean` | 否 | `true` | 命中风控时是否异步拉取 `weixin110.qq.com` 拦截页标题、原因文案、`block_type` 与官方申诉入口 |
| `timeout_ms` | `number` | 否 | `5000` | 端到端超时预算（毫秒），有效范围 `1000 ~ 15000` |
| `no_cache` | `boolean` | 否 | `false` | 是否跳过中心短 TTL 缓存，强制触发一次实时底层协议探测（申诉解封复检、切流二次复核推荐传 `true`） |

### 请求示例

```bash
curl -X POST "https://wxcheck.it.com/v1/check" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: wxg_your_api_key_here" \
  -H "X-Request-Id: req-demo-001" \
  -d '{
    "url": "http://hrygjiv.cn",
    "fetch_copy": true,
    "timeout_ms": 5000,
    "no_cache": false
  }'
```

### 响应示例

#### 3.1 正常放行（`PASS`）

```json
{
  "ok": true,
  "trace_id": "9f2a7c1e-4b8d-4e3a-9c52-8d71f6b3a120",
  "data": {
    "url": "https://www.bing.com/",
    "domain": "www.bing.com",
    "verdict": "PASS",
    "level": "PASS",
    "level_cn": "正常",
    "type": null,
    "title": null,
    "desc": null,
    "block_type": null,
    "appeal": null,
    "result_url": "https://www.bing.com/",
    "block_url": null,
    "err_type": 0,
    "err_code": 0,
    "copy_status": "NOT_APPLICABLE",
    "cache_hit": false,
    "latency_ms": {
      "total": 246,
      "queue": 2,
      "a8key": 244,
      "fetch_copy": 0
    }
  }
}
```

#### 3.2 红标停止访问（`BLOCKED`）

```json
{
  "ok": true,
  "trace_id": "2c8d64f1-109a-41b3-b64d-7f8a1e4290cc",
  "data": {
    "url": "http://hrygjiv.cn",
    "domain": "hrygjiv.cn",
    "verdict": "BLOCKED",
    "level": "BLOCKED",
    "level_cn": "已停止访问",
    "type": "block",
    "title": "已停止访问该网页",
    "desc": "网页包含游戏、互动测试内容，为维护绿色上网环境，已停止访问。",
    "block_type": "41",
    "appeal": "https://weixin110.qq.com/security/url/newreadtemplate?t=verifywebmaster/index&url=...&block_type=41&appeal_type=3#wechat_redirect",
    "result_url": "https://weixin110.qq.com/cgi-bin/mmspamsupport-bin/newredirectconfirmcgi?...",
    "block_url": "https://weixin110.qq.com/cgi-bin/mmspamsupport-bin/newredirectconfirmcgi?...",
    "err_type": null,
    "err_code": 0,
    "copy_status": "OK",
    "cache_hit": false,
    "latency_ms": {
      "total": 412,
      "queue": 3,
      "a8key": 268,
      "fetch_copy": 141
    }
  }
}
```

#### 3.3 蓝标风险提示（`WARNING`）

```json
{
  "ok": true,
  "trace_id": "7a1e5504-39b2-4fd1-8e23-5d409e31ab12",
  "data": {
    "url": "https://demo-unverified.example.com/landing",
    "domain": "demo-unverified.example.com",
    "verdict": "BLOCKED",
    "level": "WARNING",
    "level_cn": "警告, 可继续访问",
    "type": "warn",
    "title": "将要访问第三方网页，请注意账号安全",
    "desc": "该网页非微信官方网页，可能存在未备案或安全风险，请谨慎识别并在确认安全后点击继续访问。",
    "block_type": null,
    "appeal": null,
    "copy_status": "OK",
    "cache_hit": false,
    "latency_ms": {
      "total": 389,
      "queue": 1,
      "a8key": 255,
      "fetch_copy": 133
    }
  }
}
```

#### 3.4 长按复制浏览器访问（`COPY`）

```json
{
  "ok": true,
  "trace_id": "4e91c08d-93fa-46f2-a312-901e3418fa56",
  "data": {
    "url": "http://ceshi.com",
    "domain": "ceshi.com",
    "verdict": "BLOCKED",
    "level": "COPY",
    "level_cn": "要求复制到浏览器访问",
    "type": "empty",
    "title": "如需浏览，请长按网址复制后使用浏览器访问",
    "desc": "http://ceshi.com/",
    "appeal": "https://weixin110.qq.com/security/url/newreadtemplate?...",
    "copy_status": "OK",
    "cache_hit": true,
    "latency_ms": {
      "total": 4,
      "queue": 0,
      "a8key": 0,
      "fetch_copy": 0
    }
  }
}
```

---

## 4. 批量并发检测：`POST /v1/check/batch`

### 请求参数（JSON Body）

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| :--- | :--- | :---: | :---: | :--- |
| `urls` | `string[]` | ✅ | - | 待检测链接数组，非空且不超过当前密钥的 `maxBatchSize`（默认 `50` 条；试用 Key 默认 `20` 条），批内自动 Singleflight 去重 |
| `fetch_copy` | `boolean` | 否 | `true` | 是否异步拉取命中拦截链接的 `weixin110` 拦截页文案 |
| `timeout_ms` | `number` | 否 | `5000` | 单条链接超时预算（毫秒），有效范围 `1000 ~ 15000` |
| `concurrency` | `number` | 否 | `8` | 批内并发度，服务端自动钳制在 `1 ~ 16` 区间 |
| `no_cache` | `boolean` | 否 | `false` | 是否跳过中心短 TTL 缓存进行实时复检 |

### 请求示例

```bash
curl -X POST "https://wxcheck.it.com/v1/check/batch" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer wxg_your_api_key_here" \
  -d '{
    "urls": [
      "https://www.bing.com",
      "http://hrygjiv.cn",
      "ftp://invalid.example.com"
    ],
    "fetch_copy": true,
    "concurrency": 8,
    "timeout_ms": 5000
  }'
```

### 响应示例（部分成功容错 + 严格保序）

```json
{
  "ok": true,
  "trace_id": "a63e80c2-5c77-409c-90f8-8c23d217f701",
  "data": {
    "summary": {
      "total": 3,
      "pass": 1,
      "blocked": 1,
      "warning": 0,
      "copy": 0,
      "failed": 1
    },
    "items": [
      {
        "index": 0,
        "url": "https://www.bing.com",
        "ok": true,
        "data": {
          "verdict": "PASS",
          "level": "PASS",
          "level_cn": "正常",
          "cache_hit": true
        }
      },
      {
        "index": 1,
        "url": "http://hrygjiv.cn",
        "ok": true,
        "data": {
          "verdict": "BLOCKED",
          "level": "BLOCKED",
          "title": "已停止访问该网页"
        }
      },
      {
        "index": 2,
        "url": "ftp://invalid.example.com",
        "ok": false,
        "error": {
          "code": "INVALID_URL",
          "message": "仅支持 http:// 或 https:// 协议链接",
          "retryable": false
        }
      }
    ]
  }
}
```

---

## 5. 集群状态查询：`GET /v1/status`

适用于接入侧定时巡检服务可用率（需密钥具备 `status` 权限范围）：

```bash
curl -X GET "https://wxcheck.it.com/v1/status" \
  -H "X-API-Key: wxg_your_api_key_here"
```

---

## 6. 字段字典与枚举说明

### 6.1 风控等级 (`data.level`)

| `level` | 中文含义 | 说明 |
| :--- | :--- | :--- |
| `PASS` | 正常 | 微信内可直接访问，无任何风控拦截 |
| `BLOCKED` | 已停止访问 | 红标拦截，微信强制禁止访问，返回官方原因与申诉链接 |
| `WARNING` | 警告, 可继续访问 | 蓝标/灰标安全提示页，用户需手动点击「继续访问」 |
| `COPY` | 要求复制到浏览器访问 | 禁止微信内加载，提示长按网址复制后用系统浏览器打开 |
| `UNKNOWN` | 未知 / 超时 | 上游超时或临时波动，可结合 `retryable` 做退避重试 |

### 6.2 拦截页文案抓取状态 (`data.copy_status`)

| `copy_status` | 含义 | 说明 |
| :--- | :--- | :--- |
| `OK` | 已抓取文案 | 成功解析 `weixin110` 标题、原因与官方申诉地址 |
| `NOT_APPLICABLE` | 无需抓取 | 正常放行（`PASS`）不存在拦截页 |
| `SKIPPED` | 已跳过 | 调用方显式传入 `fetch_copy: false` |
| `FETCH_FAILED` | 抓取降级 | 核心风控裁决已返回 `HTTP 200`，仅拦截页文案抓取超时降级 |
| `NO_BLOCK_URL` | 无跳转页 | 微信服务端未下发 `weixin110` 跳转链接 |

---

## 7. HTTP 状态码、业务错误码与限额响应头

### 7.1 统一错误信封格式

所有 `4xx` / `5xx` 响应均遵循统一结构，便于按 `error.retryable` 与 `error.retryAfterMs` 编写自动重试逻辑：

```json
{
  "ok": false,
  "trace_id": "5b7c12a8-02e1-4c9d-b174-6710ab3f2899",
  "error": {
    "code": "RATE_LIMITED",
    "message": "超出 API Key 配额上限，请稍后重试",
    "retryable": true,
    "retryAfterMs": 12400
  }
}
```

### 7.2 状态码对照表

| HTTP 状态码 | 常见错误码 (`error.code`) | 说明 | 是否建议重试 |
| :---: | :--- | :--- | :---: |
| `200` | `OK` | 请求成功；文案抓取失败时依然优雅降级返 `200` | 无需重试 |
| `400` | `INVALID_PAYLOAD` / `INVALID_URL` / `BATCH_LIMIT_EXCEEDED` | 参数格式不合法或批量条数超限 | 修正参数 |
| `401` | `API_KEY_REQUIRED` / `API_KEY_INVALID` | 缺少 API Key 或凭证无效 | 检查密钥 |
| `403` | `API_KEY_EXPIRED` / `API_KEY_DISABLED` / `SCOPE_DENIED` | 密钥过期、被停用或缺少对应权限范围 | 联系续期 |
| `429` | `RATE_LIMITED` / `CONCURRENCY_LIMITED` / `QUOTA_EXCEEDED` | 触发每分钟限流、并发上限或次数配额用尽 | 限流按 `retryAfterMs` 退避；配额用尽需充值 |
| `500` | `PROBE_FAILED` | 单次探测链路内部异常（`retryable: true`） | 指数退避重试 |
| `503` | `SERVICE_NOT_READY` | 当前暂无可用探测节点（`retryable: true`） | 稍后重试 |

### 7.3 套餐与配额监控响应头

网关会在响应头中按套餐自动附带以下实时状态字段，方便调用方接入 Prometheus / 告警系统监控余量：
- `X-RateLimit-*`：当前每分钟调用速率上限与剩余次数
- `X-Quota-*`：按次套餐的总额度与剩余可用次数
- `X-Concurrency-*`：包月并发套餐的当前并发配额状态
- `X-ApiKey-Expires-At`：当前 API Key 的到期时间（如已配置有效期）

---

## 8. 生产接入最佳实践

1. **优先传入完整投放 URL**：微信风控可能精确到具体路径或查询参数，建议传入真实投放链接（而非仅测根域）。
2. **善用短缓存与 `no_cache`**：常规巡检保持 `no_cache: false` 即可享受 Singleflight 并发合并与短缓存加速；**触发切流二次复核**或**申诉解封复检**时传入 `no_cache: true`。
3. **优雅处理批量部分失败**：解析 `/v1/check/batch` 时逐条检查 `items[i].ok`，分别读取 `items[i].data` 或 `items[i].error`。
4. **区分告警级别**：命中 `BLOCKED` 立即自动摘流切备用域；命中 `WARNING` 推送预警通知并观察是否升级；命中 `COPY` 评估替换为已备案合规落地页域名。

---

👉 下一步：查看 5 大语言开箱即用客户端代码 → **[docs/SDK.md](./SDK.md)**

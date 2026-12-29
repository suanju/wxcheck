# 微安腾讯域名检测 · 开放 API 对接文档（OpenAPI Reference）

> **主站 Base URL**：`https://wxcheck.it.com`  
> **备用 Base URL**：`https://wxcheck.xisb.cn`  
> **GitHub Pages 交互式文档站**：[https://suanju.github.io/wxcheck/](https://suanju.github.io/wxcheck/)  
> **在线体验与免费试用 Key 领取**：[https://wxcheck.it.com/](https://wxcheck.it.com/)

---

## 1. 鉴权、共享配额与计次退还规则

所有 `/v1/*` 业务接口均采用 **JSON** 通信（UTF-8），支持以下两种标准 API Key 鉴权请求头（二选一）：

```http
X-API-Key: wxg_your_api_key_here
```

或：

```http
Authorization: Bearer wxg_your_api_key_here
```

> ⚠️ **安全提醒**：请务必在后端服务中保管与调用 API Key，**严禁将密钥硬编码在浏览器前端代码、小程序源码或移动端安装包内**。如需先试跑联调，可前往 [https://wxcheck.it.com/](https://wxcheck.it.com/) 一键免费领取 50 次试用 API Key。

### 1.1 多平台共享配额与失败自动退次

- **同一密钥通用于双平台**：一个 API Key 与配额池同时支持微信（`"wechat"`）、QQ（`"qq"`）及多平台并行联检（`["wechat", "qq"]`），无需维护多套密钥。
- **计次公式**：按 `URL 数量 × 平台数量` 原子预扣（单条测微信或 QQ 计 `1` 次；单条同时测 `["wechat", "qq"]` 预扣 `2` 次；批量 `N` 条同时测 `2` 个平台预扣 `2N` 次）。
- **失败精确退还**：单平台返回非有效裁决（如 `UNKNOWN` / 超时 / `503`），或多平台数组 / 批量接口中任意子任务失败，系统自动退还对应的失败次数，并在当次响应头 `X-Quota-Remaining` 中实时反映回滚后的剩余额度。

### 1.2 可选追踪请求头

- `X-Request-Id`：调用方自定义链路追踪 ID，服务端将透传或自动生成 UUID 并返回在响应体 `trace_id` 字段中。

---

## 2. 接口端点总览

| 方法 | 路径 | 所需权限 (`scope`) | 说明 |
| :---: | :--- | :---: | :--- |
| `POST` | `/v1/check` | `check` | 单条链接实时风控检测：默认微信（`"wechat"`），可选 `"qq"` 或 `["wechat", "qq"]` 双平台并行检测，返回统一四级 `level` 与 QQ 独立 `middle_type` |
| `POST` | `/v1/check/batch` | `check` | 批量并发检测（默认最多 50 条/批）：支持单平台与双平台数组；QQ 自动走原生批量 RPC，自动去重、严格保序、失败子任务自动退次 |
| `GET` | `/v1/status` | `status` | 查询全集群及分平台（`supported_platforms`、`platforms.wechat` / `platforms.qq`）可用状态与缓存命中统计 |
| `GET` | `/v1/key/info` | `key_info` | 查询当前 API Key 套餐模式（包月限并发 / 按次限额）、剩余次数、到期时间与北京时间近 7 日调用量；**不消耗检测配额，过期或耗尽仍可查** |

---

## 3. 单条检测：`POST /v1/check`

### 请求参数（JSON Body）

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| :--- | :--- | :---: | :---: | :--- |
| `url` | `string` | ✅ | - | 待检测完整链接，须以 `http://` 或 `https://` 开头，长度 ≤ `2048` 且不含控制字符 |
| `platform` | `string \| string[]` | 否 | `"wechat"` | 检测平台：缺省或 `"wechat"` 检测微信（100% 向后兼容）；`"qq"` 检测 QQ；`["wechat", "qq"]` 并行检测微信与 QQ |
| `fetch_copy` | `boolean` | 否 | `true` | 微信命中拦截时是否异步拉取 `weixin110.qq.com` 拦截页标题、原因文案、`block_type` 与官方申诉入口（QQ 侧直接由安全中心红页/中间页协议映射文案） |
| `timeout_ms` | `number` | 否 | `5000` | 端到端超时预算（毫秒），有效范围 `1000 ~ 15000`（QQ 或多平台并行建议 `10000`） |
| `no_cache` | `boolean` | 否 | `false` | 是否跳过中心短 TTL 缓存，强制触发一次实时底层协议探测（申诉解封复检、切流二次复核推荐传 `true`） |
| `target_node_id` | `string` | 否 | `null` | 可选定向探测节点标识；单平台指定该字段时自动绕过缓存直达目标节点 |

### 3.1 微信单条检测示例（默认 `platform="wechat"`）

```bash
curl -X POST "https://wxcheck.it.com/v1/check" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: wxg_your_api_key_here" \
  -H "X-Request-Id: req-wx-001" \
  -d '{
    "url": "http://hrygjiv.cn",
    "fetch_copy": true,
    "timeout_ms": 5000,
    "no_cache": false
  }'
```

#### 微信正常放行（`PASS`）

```json
{
  "ok": true,
  "trace_id": "9f2a7c1e-4b8d-4e3a-9c52-8d71f6b3a120",
  "data": {
    "url": "https://www.bing.com/",
    "domain": "www.bing.com",
    "platform": "wechat",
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

#### 微信红标停止访问（`BLOCKED`）

```json
{
  "ok": true,
  "trace_id": "2c8d64f1-109a-41b3-b64d-7f8a1e4290cc",
  "data": {
    "url": "http://hrygjiv.cn",
    "domain": "hrygjiv.cn",
    "platform": "wechat",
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

#### 微信蓝标风险提示（`WARNING`）与长按复制限制（`COPY`）

```json
// WARNING 示例
{
  "ok": true,
  "trace_id": "7a1e5504-39b2-4fd1-8e23-5d409e31ab12",
  "data": {
    "url": "https://demo-unverified.example.com/landing",
    "domain": "demo-unverified.example.com",
    "platform": "wechat",
    "verdict": "BLOCKED",
    "level": "WARNING",
    "level_cn": "警告, 可继续访问",
    "type": "warn",
    "title": "将要访问第三方网页，请注意账号安全",
    "desc": "该网页非微信官方网页，可能存在未备案或安全风险，请谨慎识别并在确认安全后点击继续访问。",
    "block_type": null,
    "appeal": null,
    "copy_status": "OK",
    "cache_hit": false
  }
}

// COPY 示例
{
  "ok": true,
  "trace_id": "4e91c08d-93fa-46f2-a312-901e3418fa56",
  "data": {
    "url": "http://ceshi.com",
    "domain": "ceshi.com",
    "platform": "wechat",
    "verdict": "BLOCKED",
    "level": "COPY",
    "level_cn": "要求复制到浏览器访问",
    "type": "empty",
    "title": "如需浏览，请长按网址复制后使用浏览器访问",
    "desc": "http://ceshi.com/",
    "appeal": "https://weixin110.qq.com/security/url/newreadtemplate?...",
    "copy_status": "OK",
    "cache_hit": true
  }
}
```

---

### 3.2 QQ 单条检测示例（`platform="qq"` · 五类真实状态全对照）

QQ 检测响应统一采用 **`level`**（`PASS` / `BLOCKED` / `WARNING` / `COPY`）+ 独立语义字段 **`middle_type`**（`RISK_TIP` / `ICP_UNFILED` / `COPY_ONLY` / `null`）+ 细分 **`block_type`**。对外响应已自动剥离无业务价值的底层协议码，业务侧可直接按 `level` 与 `middle_type` 路由决策。

```bash
curl -X POST "https://wxcheck.it.com/v1/check" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: wxg_your_api_key_here" \
  -d '{
    "url": "https://api.sanhaijing.top/",
    "platform": "qq",
    "timeout_ms": 10000,
    "no_cache": false
  }'
```

#### ① QQ 正常放行（`PASS` · `middle_type: null`）

```json
{
  "ok": true,
  "trace_id": "qq-pass-20261229-001",
  "data": {
    "url": "https://www.qq.com",
    "domain": "www.qq.com",
    "platform": "qq",
    "verdict": "PASS",
    "level": "PASS",
    "level_cn": "正常",
    "type": null,
    "middle_type": null,
    "title": null,
    "desc": null,
    "block_type": "",
    "appeal": null,
    "copy_status": "NOT_APPLICABLE",
    "cache_hit": false,
    "latency_ms": { "total": 148, "queue": 0, "a8key": 145, "fetch_copy": 0 },
    "platform_meta": {
      "state": "NO_TIP",
      "jump_url": "",
      "params": {},
      "copy": {}
    }
  }
}
```

#### ② QQ 红页停止访问（`BLOCKED` · `block_type: "MIDDLE_FRAUD"` · 新增）

命中 QQ 欺诈引流、恶意欺诈或高危不安全内容红页硬阻断（无「继续访问」按钮），`block_type` 细分 `MIDDLE_FRAUD` / `MIDDLE_SCAM` / `BLOCKED`：

```json
{
  "ok": true,
  "trace_id": "qq-blocked-20261229-002",
  "data": {
    "url": "http://demo-fraud.example.com/v1",
    "domain": "demo-fraud.example.com",
    "platform": "qq",
    "verdict": "BLOCKED",
    "level": "BLOCKED",
    "level_cn": "已停止访问",
    "type": "block",
    "middle_type": null,
    "title": "已停止访问该网页",
    "desc": "网页被多人举报涉嫌欺诈引流，可能存在资金损失或信息泄露等安全隐患，现已停止访问",
    "block_type": "MIDDLE_FRAUD",
    "appeal": "申请恢复访问",
    "result_url": null,
    "block_url": "https://c.pc.qq.com/middlefraud?kind=1001000&pfurl=http%3A%2F%2Fdemo-fraud.example.com%2Fv1",
    "copy_status": "OK",
    "cache_hit": false,
    "latency_ms": { "total": 216, "queue": 0, "a8key": 69, "fetch_copy": 0 },
    "platform_meta": {
      "state": "BLOCKED",
      "jump_url": "https://c.pc.qq.com/middlefraud?kind=1001000&pfurl=http%3A%2F%2Fdemo-fraud.example.com%2Fv1",
      "params": {
        "kind": "1001000",
        "pfurl": "http://demo-fraud.example.com/v1"
      },
      "copy": {
        "title": "已停止访问该网页",
        "notice": "温馨提示",
        "warning": "网页被多人举报涉嫌欺诈引流，可能存在资金损失或信息泄露等安全隐患，现已停止访问",
        "buttons": [],
        "appeal": "申请恢复访问"
      }
    }
  }
}
```

#### ③ QQ 安全风险中间页（`WARNING` · `middle_type: "RISK_TIP"`）

命中 QQ 安全未知中转确认或举报诱导风险提示（保留「继续访问」按钮），通过 `middle_type: "RISK_TIP"` 明确区分于未备案提醒：

```json
{
  "ok": true,
  "trace_id": "qq-warn-20261229-003",
  "data": {
    "url": "https://web.dev",
    "domain": "web.dev",
    "platform": "qq",
    "verdict": "BLOCKED",
    "level": "WARNING",
    "level_cn": "风险拦截提示",
    "type": "warn",
    "middle_type": "RISK_TIP",
    "title": "将要访问",
    "desc": "无法确认该网页的安全性，请谨慎访问。",
    "block_type": "RISK_TIP",
    "appeal": "申请恢复访问",
    "block_url": "https://c.pc.qq.com/middlect.html?pfurl=https%3A%2F%2Fweb.dev&iscontinue=1",
    "copy_status": "OK",
    "cache_hit": false,
    "latency_ms": { "total": 156, "queue": 0, "a8key": 153, "fetch_copy": 0 },
    "platform_meta": {
      "state": "MIDDLE_PAGE",
      "middle_type": "RISK_TIP",
      "jump_url": "https://c.pc.qq.com/middlect.html?pfurl=https%3A%2F%2Fweb.dev&iscontinue=1",
      "params": { "pfurl": "https://web.dev", "iscontinue": "1" },
      "copy": {
        "title": "将要访问",
        "warning": "无法确认该网页的安全性，请谨慎访问。",
        "buttons": ["继续访问"],
        "appeal": "申请恢复访问"
      }
    }
  }
}
```

#### ④ QQ 未完成 ICP 备案提示（`WARNING` · `middle_type: "ICP_UNFILED"`）

命中 QQ 未完成工信部 ICP 备案提醒（`subeviltype=2821`），通过独立字段 `middle_type: "ICP_UNFILED"` 与 `block_type: "ICP_UNFILED"` 直接识别：

```json
{
  "ok": true,
  "trace_id": "qq-icp-20261229-004",
  "data": {
    "url": "https://api.sanhaijing.top/",
    "domain": "api.sanhaijing.top",
    "platform": "qq",
    "verdict": "BLOCKED",
    "level": "WARNING",
    "level_cn": "未备案风险提示",
    "type": "warn",
    "middle_type": "ICP_UNFILED",
    "title": "温馨提醒",
    "desc": "该网站未完成ICP备案，无法确认其安全性，如要继续访问，请注意保护个人信息。",
    "block_type": "ICP_UNFILED",
    "appeal": "站长申述",
    "block_url": "https://c.pc.qq.com/middlect.html?pfurl=https%3A%2F%2Fapi.sanhaijing.top%2F&subeviltype=2821",
    "copy_status": "OK",
    "cache_hit": false,
    "latency_ms": { "total": 162, "queue": 0, "a8key": 158, "fetch_copy": 0 },
    "platform_meta": {
      "state": "MIDDLE_PAGE",
      "middle_type": "ICP_UNFILED",
      "jump_url": "https://c.pc.qq.com/middlect.html?pfurl=https%3A%2F%2Fapi.sanhaijing.top%2F&subeviltype=2821",
      "params": {
        "pfurl": "https://api.sanhaijing.top/",
        "subeviltype": "2821"
      },
      "copy": {
        "title": "温馨提醒",
        "notice": "正在跳向目标网址：",
        "warning": "该网站未完成ICP备案，无法确认其安全性，如要继续访问，请注意保护个人信息。",
        "buttons": ["终止访问", "继续访问"],
        "appeal": "站长申述"
      }
    }
  }
}
```

#### ⑤ QQ 复制浏览器访问限制（`COPY` · `middle_type: "COPY_ONLY"`）

隐藏内置「继续访问」按钮，限制在 QQ 内直接打开，要求使用或复制到外部浏览器访问（对应 `/middlem.html`、无 `iscontinue=1` 的 `/middlect.html`、`/middlej.html` 等）：

```json
{
  "ok": true,
  "trace_id": "qq-copy-20261229-005",
  "data": {
    "url": "https://1.1.1.1",
    "domain": "1.1.1.1",
    "platform": "qq",
    "verdict": "BLOCKED",
    "level": "COPY",
    "level_cn": "复制访问提示",
    "type": "copy",
    "middle_type": "COPY_ONLY",
    "title": "如需浏览，请使用浏览器访问",
    "desc": "如需浏览，请使用浏览器访问",
    "block_type": "COPY",
    "appeal": "申请恢复访问",
    "block_url": "https://c.pc.qq.com/middlem.html?pfurl=https%3A%2F%2F1.1.1.1",
    "copy_status": "OK",
    "platform_meta": {
      "state": "MIDDLE_PAGE",
      "middle_type": "COPY_ONLY",
      "jump_url": "https://c.pc.qq.com/middlem.html?pfurl=https%3A%2F%2F1.1.1.1",
      "params": { "pfurl": "https://1.1.1.1" },
      "copy": {
        "title": "如需浏览，请使用浏览器访问",
        "notice": "如需浏览，请使用浏览器访问",
        "warning": "",
        "buttons": [],
        "appeal": "申请恢复访问"
      }
    }
  }
}
```

---

### 3.3 微信 + QQ 多平台并行联检（`platform=["wechat", "qq"]`）

```bash
curl -X POST "https://wxcheck.it.com/v1/check" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: wxg_your_api_key_here" \
  -d '{
    "url": "https://api.sanhaijing.top/",
    "platform": ["wechat", "qq"],
    "fetch_copy": true,
    "timeout_ms": 10000
  }'
```

#### 双平台全部成功响应

最高风险聚合优先级：`BLOCKED > COPY > WARNING > PASS > UNKNOWN`。微信红标拦截与 QQ 红页阻断均统一归为最高级 `BLOCKED`。

```json
{
  "ok": true,
  "trace_id": "multi-20261229-001",
  "data": {
    "mode": "multi",
    "url": "https://api.sanhaijing.top/",
    "domain": "api.sanhaijing.top",
    "platforms": ["wechat", "qq"],
    "summary": {
      "total": 2,
      "succeeded": 2,
      "failed": 0,
      "highest_level": "WARNING"
    },
    "results": {
      "wechat": {
        "ok": true,
        "data": { "platform": "wechat", "verdict": "PASS", "level": "PASS", "level_cn": "正常" }
      },
      "qq": {
        "ok": true,
        "data": {
          "platform": "qq",
          "verdict": "BLOCKED",
          "level": "WARNING",
          "level_cn": "未备案风险提示",
          "middle_type": "ICP_UNFILED",
          "block_type": "ICP_UNFILED",
          "title": "温馨提醒",
          "desc": "该网站未完成ICP备案，无法确认其安全性，如要继续访问，请注意保护个人信息。"
        }
      }
    }
  }
}
```

#### 单平台部分失败自动退次响应

当某一个平台节点暂时离线时，另一平台的结果照常返回，并自动退还失败平台预扣的 1 次额度（`X-Quota-Remaining` 实时回滚）：

```json
{
  "ok": true,
  "trace_id": "multi-20261229-002",
  "data": {
    "mode": "multi",
    "url": "https://www.qq.com",
    "domain": "www.qq.com",
    "platforms": ["wechat", "qq"],
    "summary": {
      "total": 2,
      "succeeded": 1,
      "failed": 1,
      "highest_level": "PASS"
    },
    "results": {
      "wechat": {
        "ok": true,
        "data": { "platform": "wechat", "verdict": "PASS", "level": "PASS" }
      },
      "qq": {
        "ok": false,
        "error": {
          "code": "SERVICE_NOT_READY",
          "message": "当前暂无可用 QQ 检测节点",
          "retryable": true
        }
      }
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
| `platform` | `string \| string[]` | 否 | `"wechat"` | 缺省 `"wechat"`；传 `"qq"` 自动走 QQ 原生批量 RPC（整批毫秒级返回）；传 `["wechat", "qq"]` 并行批量联检，按 `URL 数 × 平台数` 计次并自动退还失败子任务 |
| `fetch_copy` | `boolean` | 否 | `true` | 是否异步拉取微信命中拦截链接的 `weixin110` 拦截页文案 |
| `timeout_ms` | `number` | 否 | `5000` | 超时预算（毫秒），有效范围 `1000 ~ 15000` |
| `concurrency` | `number` | 否 | `8` | 批内并发度，服务端自动钳制在 `1 ~ 16` 区间 |
| `no_cache` | `boolean` | 否 | `false` | 是否跳过中心短 TTL 缓存进行实时复检 |

### 4.1 单平台批量检测示例（支持 `"wechat"` 或 `"qq"`）

```bash
curl -X POST "https://wxcheck.it.com/v1/check/batch" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer wxg_your_api_key_here" \
  -d '{
    "urls": [
      "https://www.qq.com",
      "http://demo-fraud.example.com/v1",
      "https://api.sanhaijing.top/",
      "ftp://invalid.example.com"
    ],
    "platform": "qq",
    "timeout_ms": 15000
  }'
```

```json
{
  "ok": true,
  "trace_id": "a63e80c2-5c77-409c-90f8-8c23d217f701",
  "data": {
    "summary": {
      "total": 4,
      "pass": 1,
      "blocked": 1,
      "warning": 1,
      "copy": 0,
      "failed": 1
    },
    "items": [
      {
        "index": 0,
        "url": "https://www.qq.com",
        "ok": true,
        "data": { "platform": "qq", "verdict": "PASS", "level": "PASS", "middle_type": null, "level_cn": "正常" }
      },
      {
        "index": 1,
        "url": "http://demo-fraud.example.com/v1",
        "ok": true,
        "data": { "platform": "qq", "verdict": "BLOCKED", "level": "BLOCKED", "middle_type": null, "block_type": "MIDDLE_FRAUD", "title": "已停止访问该网页" }
      },
      {
        "index": 2,
        "url": "https://api.sanhaijing.top/",
        "ok": true,
        "data": { "platform": "qq", "verdict": "BLOCKED", "level": "WARNING", "middle_type": "ICP_UNFILED", "block_type": "ICP_UNFILED", "title": "温馨提醒" }
      },
      {
        "index": 3,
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

### 4.2 多平台批量联合检测示例（`platform: ["wechat", "qq"]`）

```bash
curl -X POST "https://wxcheck.it.com/v1/check/batch" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: wxg_your_api_key_here" \
  -d '{
    "urls": [
      "https://www.qq.com",
      "https://api.sanhaijing.top/"
    ],
    "platform": ["wechat", "qq"],
    "fetch_copy": true,
    "concurrency": 8
  }'
```

```json
{
  "ok": true,
  "trace_id": "multi-batch-20261229-003",
  "data": {
    "mode": "multi",
    "platforms": ["wechat", "qq"],
    "summary": {
      "total_urls": 2,
      "total_tasks": 4,
      "succeeded_tasks": 4,
      "failed_tasks": 0,
      "by_platform": {
        "wechat": { "total": 2, "pass": 2, "blocked": 0, "warning": 0, "copy": 0, "failed": 0 },
        "qq": { "total": 2, "pass": 1, "blocked": 0, "warning": 1, "copy": 0, "failed": 0 }
      }
    },
    "items": [
      {
        "index": 0,
        "url": "https://www.qq.com",
        "ok": true,
        "results": {
          "wechat": { "ok": true, "data": { "platform": "wechat", "level": "PASS" } },
          "qq": { "ok": true, "data": { "platform": "qq", "level": "PASS", "middle_type": null } }
        }
      },
      {
        "index": 1,
        "url": "https://api.sanhaijing.top/",
        "ok": true,
        "results": {
          "wechat": { "ok": true, "data": { "platform": "wechat", "level": "PASS" } },
          "qq": { "ok": true, "data": { "platform": "qq", "level": "WARNING", "middle_type": "ICP_UNFILED", "block_type": "ICP_UNFILED", "title": "温馨提醒" } }
        }
      }
    ]
  }
}
```

---

## 5. 集群状态与密钥配额查询

### 5.1 集群与分平台状态查询：`GET /v1/status`

适用于接入侧定时巡检全集群及各平台可用率（需密钥具备 `status` 权限范围）：

```bash
curl -X GET "https://wxcheck.it.com/v1/status" \
  -H "X-API-Key: wxg_your_api_key_here"
```

响应中包含：
- `supported_platforms`：当前注册并启用的平台列表（例如 `["wechat", "qq"]`）
- `platforms`：按平台拆分的集群健康摘要（`platforms.wechat`、`platforms.qq`）
- `summary`：全集群聚合健康指标
- `cache`：中心短 TTL 缓存命中率统计
- `nodes`：脱敏后的节点状态列表

### 5.2 当前密钥配额与近 7 日用量查询：`GET /v1/key/info`（新增）

查询当前共享 API Key 的套餐模式（包月限并发 / 按次限额）、剩余额度、速率与并发上限、到期状态及北京时间（`Asia/Shanghai`）近 7 天按日调用量（需密钥具备 `key_info` 权限范围）。**该接口不消耗检测配额，且密钥过期或次数耗尽时仍可正常返回 `HTTP 200` 便于业务侧自动化告警续费。**

```bash
curl -X GET "https://wxcheck.it.com/v1/key/info" \
  -H "X-API-Key: wxg_your_api_key_here"
```

```json
{
  "ok": true,
  "trace_id": "9f2a7c1e-4b8d-4e3a-9c52-8d71f6b3a120",
  "data": {
    "key_prefix": "wxg_a1b2c3d4",
    "name": "投放落地页巡检系统",
    "status": "active",
    "effective_status": "active",
    "plan": {
      "type": "monthly",
      "label": "包月限并发",
      "is_monthly": true,
      "is_unlimited_requests": true
    },
    "quota": {
      "max_requests": null,
      "used_requests": 12480,
      "remaining_requests": null,
      "total_requests": 12480,
      "is_exhausted": false
    },
    "limits": {
      "rate_limit_rpm": 600,
      "rpm_remaining": 598,
      "max_batch_size": 50,
      "max_concurrency": 10,
      "active_concurrency": 2,
      "is_unlimited_concurrency": false
    },
    "validity": {
      "expires_at": "2027-01-25T16:00:00.000Z",
      "is_permanent": false,
      "is_expired": false,
      "remaining_days": 30
    },
    "scopes": ["check", "status", "key_info"],
    "supported_platforms": ["wechat", "qq"],
    "usage": {
      "timezone": "Asia/Shanghai",
      "today_requests": 412,
      "last_7d_total": 3285,
      "last_7d_daily": [
        { "date": "2026-12-23", "total": 620 },
        { "date": "2026-12-24", "total": 448 },
        { "date": "2026-12-25", "total": 420 },
        { "date": "2026-12-26", "total": 412 },
        { "date": "2026-12-27", "total": 485 },
        { "date": "2026-12-28", "total": 488 },
        { "date": "2026-12-29", "total": 412 }
      ]
    },
    "last_used_at": "2026-12-29T06:08:30.000Z",
    "created_at": "2026-11-26T08:00:00.000Z",
    "timestamp": "2026-12-29T06:15:00.000Z"
  }
}
```

---

## 6. 字段字典与枚举说明

### 6.1 统一风控等级 (`data.level`)

| `level` | 适用平台 | 中文含义 | 说明 |
| :--- | :---: | :--- | :--- |
| `PASS` | 微信 / QQ | 正常 | 微信与 QQ 内均无拦截直接打开，QQ 侧 `middle_type` 为 `null` |
| `BLOCKED` | **微信 / QQ** | 已停止访问 | 最高级硬拦截且无继续访问入口：微信红标拦截；QQ 红页阻断（`block_type`: `MIDDLE_FRAUD` / `MIDDLE_SCAM` / `BLOCKED`） |
| `WARNING` | 微信 / QQ | 风险提示 / 未备案提示 | 弹出二次确认页但允许用户继续访问：微信蓝标提示；QQ 通过 `middle_type` 区分 `RISK_TIP`（安全/举报风险）与 `ICP_UNFILED`（未备案） |
| `COPY` | 微信 / QQ | 复制浏览器访问 | 禁止应用内直开：微信提示长按复制网址；QQ 对应 `middle_type: "COPY_ONLY"`、`block_type: "COPY"` |
| `UNKNOWN` | 微信 / QQ | 未知 / 超时 | 上游超时或临时波动，系统自动退还该次额度，可结合 `retryable` 做退避重试 |

### 6.2 QQ 独立中间页子类型 (`data.middle_type` · 新增)

`middle_type` 同时出现在 `data.middle_type` 与 `data.platform_meta.middle_type`（当为非 `null` 时），业务方可直接根据该字段精细区分 QQ 安全中间页类型：

| `middle_type` | 所属 `level` | 对应 `block_type` | 中文含义与说明 |
| :--- | :---: | :---: | :--- |
| `"RISK_TIP"` | `WARNING` | `RISK_TIP` | **安全风险中间页**：安全未知中转确认或举报诱导风险提示，仍保留「继续访问」按钮 |
| `"ICP_UNFILED"` | `WARNING` | `ICP_UNFILED` | **未完成 ICP 备案提示**：对应 QQ 安全中心 `subeviltype=2821`，提供「终止访问 / 继续访问 / 站长申述」 |
| `"COPY_ONLY"` | `COPY` | `COPY` | **复制打开限制**：隐藏「继续访问」按钮，提示使用或复制到外部浏览器打开 |
| `null` | `PASS` / `BLOCKED` | `""` / `MIDDLE_FRAUD` / `MIDDLE_SCAM` / `BLOCKED` | 正常直开或红页硬阻断（非中间页二次确认形态） |

### 6.3 QQ 拦截类型、识别字段与处置对照表

> 说明：中心网关已自动剥离对外无业务价值的底层协议码，对外仅输出稳定的 `level`、`middle_type`、`block_type`、`title`、`desc`、`appeal` 与 `platform_meta.{state, middle_type, jump_url, params, copy}`。

| 分类 | 核心识别字段 / 路由特征 | `level` | 官方典型文案 | 建议处置策略 |
| :--- | :--- | :---: | :--- | :--- |
| **正常放行（无提示）** | `level="PASS"` · `middle_type=null` · `state="NO_TIP"` | `PASS` | 无任何拦截页或中间跳转 | 正常放行，纳入定时批量巡检池 |
| **欺诈引流红页 · 已停止访问** | `block_type="MIDDLE_FRAUD"` · `/middlefraud` | `BLOCKED` | 已停止访问该网页：网页被多人举报涉嫌欺诈引流…现已停止访问 | 最高优先级立即切流摘除，整改后提交「申请恢复访问」 |
| **恶意欺诈 / 不安全内容红页** | `block_type="MIDDLE_SCAM"` / `"BLOCKED"` · `/middlescam.html` `/pc.html` | `BLOCKED` | 已停止访问该网页：网页包含恶意欺诈或不安全内容…现已停止访问 | `no_cache=true` 复核后秒级切流至热备域并申诉 |
| **禁止分享 / 禁止下载拦截页** | `block_type="BLOCKED"` · `/middlec.html` `/middled.html` | `BLOCKED` | 无法进行分享（未获得分享权限）/ 无法进行下载 | 核验 QQ 互联授权状态，避免直接投放裸应用下载链 |
| **安全未知中转确认页** | `middle_type="RISK_TIP"` · `/middlect.html?iscontinue=1` | `WARNING` | 将要访问：无法确认该网页的安全性，请谨慎访问（保留「继续访问」） | 启用全站 HTTPS、减少多层跳转并持续观察 |
| **举报诱导 / 疑似欺诈提示** | `middle_type="RISK_TIP"` · `/urlshare.html` `/middlea.html` | `WARNING` | 温馨提醒：据用户举报投诉，该网页可能含有诱导类风险 / 网页安全性未知 | 清理诱导文案与异常弹窗，通过「站长申述」复核防升级红页 |
| **未完成 ICP 备案提醒** | `middle_type="ICP_UNFILED"` · `subeviltype=2821` | `WARNING` | 温馨提醒：该网站未完成ICP备案，无法确认其安全性… | 更换已备案国内主域；刚备案可提交站长申述加速同步 |
| **禁止直开 · 复制浏览器访问** | `middle_type="COPY_ONLY"` · `/middlem.html` 无 `iscontinue=1` 的 `/middlect.html` `/middlej.html` | `COPY` | 如需浏览，请使用/复制后使用浏览器访问（无继续访问按钮） | 立即切流至热备域，排查下载链或跨站跳转后提交「申请恢复访问」 |

### 6.4 拦截页文案抓取状态 (`data.copy_status`)

| `copy_status` | 含义 | 说明 |
| :--- | :--- | :--- |
| `OK` | 已获取文案 | 微信成功解析 `weixin110`，或 QQ 已映射红页/中间页结构化文案 |
| `NOT_APPLICABLE` | 无需抓取 | 正常放行（`PASS`）不存在拦截页 |
| `SKIPPED` | 已跳过 | 调用方显式传入 `fetch_copy: false` |
| `FETCH_FAILED` | 抓取降级 | 微信核心风控裁决已返回 `HTTP 200`，仅拦截页文案抓取超时降级 |
| `NO_BLOCK_URL` | 无跳转页 | 上游未下发拦截页跳转链接 |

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
| `200` | `OK` | 请求成功；微信文案抓取失败时依然优雅降级返 `200` | 无需重试 |
| `400` | `INVALID_PAYLOAD` / `INVALID_URL` / `INVALID_PLATFORM` / `BATCH_LIMIT_EXCEEDED` | 参数格式不合法、传入未注册平台名或批量条数超限 | 修正参数 |
| `401` | `API_KEY_REQUIRED` / `API_KEY_INVALID` | 缺少 API Key 或凭证无效 | 检查密钥 |
| `403` | `API_KEY_EXPIRED` / `API_KEY_DISABLED` / `SCOPE_DENIED` | 密钥过期、被停用或缺少对应权限范围（`check` / `status` / `key_info`） | 联系续期或核对权限 |
| `429` | `RATE_LIMITED` / `CONCURRENCY_LIMITED` / `QUOTA_EXCEEDED` | 触发每分钟限流、并发上限或次数配额用尽 | 限流按 `retryAfterMs` 退避；用尽需充值 |
| `500` | `PROBE_FAILED` | 单次探测链路内部异常（`retryable: true`，自动退次） | 指数退避重试 |
| `503` | `SERVICE_NOT_READY` | 目标平台当前暂无可用探测节点（`retryable: true`，自动退次） | 稍后重试 |

### 7.3 套餐与配额监控响应头

网关会在响应头中按套餐自动附带以下实时状态字段，方便接入 Prometheus / 告警系统监控余量（亦可随时调用 `GET /v1/key/info` 免计次拉取完整统计）：
- `X-RateLimit-*`：当前每分钟调用速率上限与剩余次数
- `X-Quota-*`：按次套餐的总额度、已用次数与剩余可用次数（失败退次后实时反映回滚值）
- `X-Concurrency-*`：包月并发套餐的当前并发配额状态
- `X-ApiKey-Expires-At`：当前 API Key 的到期时间（如已配置有效期）

---

## 8. 生产接入最佳实践

1. **按业务投放渠道选择 `platform`**：仅微信生态投放可省略 `platform`（默认 `"wechat"`）；QQ 群/私聊/频道投放传 `"qq"`；同时覆盖微信与 QQ 推广的落地页推荐传 `["wechat", "qq"]` 一次并查，精准防范双端状态不一致。
2. **优先使用 `level` + `middle_type` 做业务分支**：捕获 `level === "BLOCKED"`（含微信红标与 QQ 红页）或 `level === "COPY"` 时执行二次复核并秒级切流；捕获 QQ `level === "WARNING"` 时直接读取 `middle_type` 区分 `RISK_TIP`（风险警示）与 `ICP_UNFILED`（未备案域，需替换已备案主域）。
3. **优先传入完整投放 URL**：风控可能精确到具体路径或查询参数，建议传入用户真实点击的完整链接（而非仅测根域）。
4. **善用短缓存与 `no_cache`**：常规巡检保持 `no_cache: false` 即可享受分平台隔离的 Singleflight 并发合并与短缓存加速；**触发切流二次复核**或**申诉解封复检**时传入 `no_cache: true`。
5. **精细处理多平台与批量部分失败**：解析多平台结果时分别检查 `results.wechat.ok` 与 `results.qq.ok`；解析批量接口时逐条检查 `items[i].ok`，避免单平台波动影响全局放行策略。

---

👉 下一步：查看 5 大语言开箱即用双平台客户端代码 → **[docs/SDK.md](./SDK.md)**

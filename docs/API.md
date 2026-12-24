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
| `POST` | `/v1/check` | `check` | 单条链接实时风控检测：默认微信（`"wechat"`），可选 `"qq"` 或 `["wechat", "qq"]` 双平台并行检测 |
| `POST` | `/v1/check/batch` | `check` | 批量并发检测（默认最多 50 条/批）：支持单平台与双平台数组；QQ 自动走原生批量 RPC，自动去重、严格保序、失败子任务自动退次 |
| `GET` | `/v1/status` | `status` | 查询全集群及分平台（`supported_platforms`、`platforms.wechat` / `platforms.qq`）可用状态与缓存命中统计 |

---

## 3. 单条检测：`POST /v1/check`

### 请求参数（JSON Body）

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| :--- | :--- | :---: | :---: | :--- |
| `url` | `string` | ✅ | - | 待检测完整链接，须以 `http://` 或 `https://` 开头，长度 ≤ `2048` 且不含控制字符 |
| `platform` | `string \| string[]` | 否 | `"wechat"` | 检测平台：缺省或 `"wechat"` 检测微信（100% 向后兼容）；`"qq"` 检测 QQ；`["wechat", "qq"]` 并行检测微信与 QQ |
| `fetch_copy` | `boolean` | 否 | `true` | 微信命中拦截时是否异步拉取 `weixin110.qq.com` 拦截页标题、原因文案、`block_type` 与官方申诉入口 |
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

### 3.2 QQ 单条检测示例（`platform="qq"`，新增）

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

#### QQ 正常放行（`PASS` · `code2=11` / `NO_TIP`）

```json
{
  "ok": true,
  "trace_id": "qq-pass-20261224-001",
  "data": {
    "url": "https://www.qq.com",
    "domain": "www.qq.com",
    "platform": "qq",
    "verdict": "PASS",
    "level": "PASS",
    "level_cn": "正常",
    "type": null,
    "title": null,
    "desc": null,
    "block_type": "",
    "appeal": null,
    "copy_status": "NOT_APPLICABLE",
    "cache_hit": false,
    "latency_ms": { "total": 148, "queue": 0, "a8key": 145, "fetch_copy": 0 },
    "platform_meta": {
      "state": "NO_TIP",
      "code1": 0,
      "code2": 11,
      "jump_url": "",
      "params": {},
      "copy": {}
    }
  }
}
```

#### QQ 未完成 ICP 备案提示（`WARNING` · `code2=15` / `subeviltype=2821`）

```json
{
  "ok": true,
  "trace_id": "qq-icp-20261224-003",
  "data": {
    "url": "https://api.sanhaijing.top/",
    "domain": "api.sanhaijing.top",
    "platform": "qq",
    "verdict": "BLOCKED",
    "level": "WARNING",
    "level_cn": "风险拦截提示",
    "type": "warn",
    "title": "温馨提醒",
    "desc": "该网站未完成ICP备案，无法确认其安全性，如要继续访问，请注意保护个人信息。",
    "block_type": "MIDDLE_PAGE",
    "appeal": "站长申述",
    "block_url": "https://c.pc.qq.com/middlem.html?pfurl=https%3A%2F%2Fapi.sanhaijing.top%2F&subeviltype=2821",
    "copy_status": "OK",
    "cache_hit": false,
    "latency_ms": { "total": 156, "queue": 0, "a8key": 153, "fetch_copy": 0 },
    "platform_meta": {
      "state": "MIDDLE_PAGE",
      "code1": 0,
      "code2": 15,
      "jump_url": "https://c.pc.qq.com/middlem.html?pfurl=https%3A%2F%2Fapi.sanhaijing.top%2F&subeviltype=2821",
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

#### QQ 复制浏览器访问限制（`COPY` · `middlect.html` 无 `iscontinue=1`）

```json
{
  "ok": true,
  "trace_id": "qq-copy-20261224-004",
  "data": {
    "url": "https://demo-copy.example.com/download",
    "domain": "demo-copy.example.com",
    "platform": "qq",
    "verdict": "BLOCKED",
    "level": "COPY",
    "level_cn": "复制访问提示",
    "type": "copy",
    "title": "如需浏览，请复制后使用浏览器访问",
    "desc": "无法确认该网页的安全性，请谨慎访问。",
    "block_type": "MIDDLE_PAGE",
    "appeal": "申请恢复访问",
    "block_url": "https://c.pc.qq.com/middlect.html?pfurl=https%3A%2F%2Fdemo-copy.example.com%2Fdownload",
    "copy_status": "OK",
    "platform_meta": {
      "state": "MIDDLE_PAGE",
      "code1": 0,
      "code2": 15,
      "jump_url": "https://c.pc.qq.com/middlect.html?pfurl=https%3A%2F%2Fdemo-copy.example.com%2Fdownload",
      "params": { "pfurl": "https://demo-copy.example.com/download" },
      "copy": {
        "title": "如需浏览，请复制后使用浏览器访问",
        "notice": "如需浏览，请复制后使用浏览器访问",
        "warning": "无法确认该网页的安全性，请谨慎访问。",
        "buttons": [],
        "appeal": "申请恢复访问"
      }
    }
  }
}
```

---

### 3.3 微信 + QQ 多平台并行联检（`platform=["wechat", "qq"]`，新增）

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

最高风险聚合优先级：`BLOCKED > COPY > WARNING > PASS > UNKNOWN`。

```json
{
  "ok": true,
  "trace_id": "multi-20261224-001",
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
          "level_cn": "风险拦截提示",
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
  "trace_id": "multi-20261224-002",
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
      "total": 3,
      "pass": 1,
      "blocked": 0,
      "warning": 1,
      "copy": 0,
      "failed": 1
    },
    "items": [
      {
        "index": 0,
        "url": "https://www.qq.com",
        "ok": true,
        "data": { "platform": "qq", "verdict": "PASS", "level": "PASS", "level_cn": "正常" }
      },
      {
        "index": 1,
        "url": "https://api.sanhaijing.top/",
        "ok": true,
        "data": { "platform": "qq", "verdict": "BLOCKED", "level": "WARNING", "title": "温馨提醒" }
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
  "trace_id": "multi-batch-20261224-003",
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
          "qq": { "ok": true, "data": { "platform": "qq", "level": "PASS" } }
        }
      },
      {
        "index": 1,
        "url": "https://api.sanhaijing.top/",
        "ok": true,
        "results": {
          "wechat": { "ok": true, "data": { "platform": "wechat", "level": "PASS" } },
          "qq": { "ok": true, "data": { "platform": "qq", "level": "WARNING", "title": "温馨提醒" } }
        }
      }
    ]
  }
}
```

---

## 5. 集群与分平台状态查询：`GET /v1/status`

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

---

## 6. 字段字典与枚举说明

### 6.1 统一风控等级 (`data.level`)

| `level` | 适用平台 | 中文含义 | 说明 |
| :--- | :---: | :--- | :--- |
| `PASS` | 微信 / QQ | 正常 | 微信与 QQ 内均无拦截直接打开（QQ 对应 `code1=0, code2=11`） |
| `BLOCKED` | 微信 | 已停止访问 | 微信红标拦截，强制禁止访问，返回官方原因与 `appeal` 申诉链接 |
| `WARNING` | 微信 / QQ | 风险提示 / 警告 | 微信蓝标提示；QQ `c.pc.qq.com/middlem.html`（举报/未备案 `subeviltype=2821`）或 `middlect.html?iscontinue=1` |
| `COPY` | 微信 / QQ | 复制浏览器访问 | 禁止应用内加载：微信提示长按网址复制；QQ 对应 `middlect.html` 无 `iscontinue=1` 分支 |
| `UNKNOWN` | 微信 / QQ | 未知 / 超时 | 上游超时或临时波动，系统自动退还该次额度，可结合 `retryable` 做退避重试 |

### 6.2 QQ 中间页协议分支字典 (`data.platform_meta`)

| 协议信号 | `level` | 官方典型文案 | 建议动作 |
| :--- | :---: | :--- | :--- |
| `code1=0, code2=11` (`state="NO_TIP"`) | `PASS` | 无中间跳转页 | 正常放行 |
| `code2=15` · `c.pc.qq.com/middlem.html` | `WARNING` | 温馨提醒：据用户举报投诉，该网页可能含有诱导类风险 | 清理诱导内容，通过「站长申述」核验 |
| `code2=15` · `subeviltype=2821` | `WARNING` | 温馨提醒：该网站未完成ICP备案，无法确认其安全性… | 切换国内已备案域名或提交备案号同步 |
| `code2=15` · `middlect.html?iscontinue=1` | `WARNING` | 将要访问：无法确认该网页的安全性，请谨慎访问（可继续） | 开启 HTTPS、精简跳转链路并持续监控 |
| `code2=15` · `middlect.html`（无 `iscontinue=1`） | `COPY` | 如需浏览，请复制后使用浏览器访问（无继续按钮） | 立即切流至热备域名并提交「申请恢复访问」 |

### 6.3 拦截页文案抓取状态 (`data.copy_status`)

| `copy_status` | 含义 | 说明 |
| :--- | :--- | :--- |
| `OK` | 已获取文案 | 微信成功解析 `weixin110`，或 QQ 已解析中间页结构化文案 |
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
| `403` | `API_KEY_EXPIRED` / `API_KEY_DISABLED` / `SCOPE_DENIED` | 密钥过期、被停用或缺少对应权限范围 | 联系续期 |
| `429` | `RATE_LIMITED` / `CONCURRENCY_LIMITED` / `QUOTA_EXCEEDED` | 触发每分钟限流、并发上限或次数配额用尽 | 限流按 `retryAfterMs` 退避；用尽需充值 |
| `500` | `PROBE_FAILED` | 单次探测链路内部异常（`retryable: true`，自动退次） | 指数退避重试 |
| `503` | `SERVICE_NOT_READY` | 目标平台当前暂无可用探测节点（`retryable: true`，自动退次） | 稍后重试 |

### 7.3 套餐与配额监控响应头

网关会在响应头中按套餐自动附带以下实时状态字段，方便接入 Prometheus / 告警系统监控余量：
- `X-RateLimit-*`：当前每分钟调用速率上限与剩余次数
- `X-Quota-*`：按次套餐的总额度、已用次数与剩余可用次数（失败退次后实时反映回滚值）
- `X-Concurrency-*`：包月并发套餐的当前并发配额状态
- `X-ApiKey-Expires-At`：当前 API Key 的到期时间（如已配置有效期）

---

## 8. 生产接入最佳实践

1. **按业务投放渠道选择 `platform`**：仅微信生态投放可省略 `platform`（默认 `"wechat"`）；QQ 群/私聊/频道投放传 `"qq"`；同时覆盖微信与 QQ 推广的落地页推荐传 `["wechat", "qq"]` 一次并查，精准防范双端状态不一致。
2. **优先传入完整投放 URL**：风控可能精确到具体路径或查询参数，建议传入用户真实点击的完整链接（而非仅测根域）。
3. **善用短缓存与 `no_cache`**：常规巡检保持 `no_cache: false` 即可享受分平台隔离的 Singleflight 并发合并与短缓存加速；**触发切流二次复核**或**申诉解封复检**时传入 `no_cache: true`。
4. **精细处理多平台与批量部分失败**：解析多平台结果时分别检查 `results.wechat.ok` 与 `results.qq.ok`；解析批量接口时逐条检查 `items[i].ok`，避免单平台波动影响全局放行策略。

---

👉 下一步：查看 5 大语言开箱即用双平台客户端代码 → **[docs/SDK.md](./SDK.md)**

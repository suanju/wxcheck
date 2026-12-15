<div align="center">

<a href="https://wxcheck.it.com/" target="_blank">
  <img src="./assets/logo.svg" alt="WeChat Link Guard Logo" width="76" height="76" />
</a>

# WeChat Link Guard (`wxcheck`)

**Real-Time WeChat URL Risk & Domain Block Detection Service + OpenAPI**

*Real protocol-level verdict · Zero-click · No messaging · No screenshots or OCR · Millisecond detection of Red Block, Warning, and Copy-to-Browser restrictions*

<p>
  <a href="https://wxcheck.it.com/" target="_blank">
    <img src="https://img.shields.io/badge/Live%20Portal-wxcheck.it.com-2563EB?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Live Portal" />
  </a>
  <a href="https://wxcheck.xisb.cn/" target="_blank">
    <img src="https://img.shields.io/badge/Mirror-wxcheck.xisb.cn-0EA5E9?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Mirror URL" />
  </a>
  <a href="./docs/API.md">
    <img src="https://img.shields.io/badge/OpenAPI-REST%20JSON-10B981?style=for-the-badge&logo=openapiinitiative&logoColor=white" alt="OpenAPI" />
  </a>
  <a href="./docs/SDK.md">
    <img src="https://img.shields.io/badge/SDK-TS%20%7C%20Python%20%7C%20Go%20%7C%20PHP%20%7C%20Java-6366F1?style=for-the-badge" alt="Multi-language SDK" />
  </a>
  <a href="https://github.com/suanju/wxcheck/stargazers">
    <img src="https://img.shields.io/github/stars/suanju/wxcheck?style=for-the-badge&color=F59E0B&label=Star" alt="GitHub Stars" />
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/Docs%20License-MIT-64748B?style=for-the-badge" alt="License" />
  </a>
</p>

<p>
  <a href="./README.md">简体中文</a> · <strong>English</strong> ·
  <a href="https://wxcheck.it.com/" target="_blank">Try Online</a> ·
  <a href="./docs/API.md">API Reference (ZH)</a> ·
  <a href="./docs/SDK.md">SDK Examples</a> ·
  <a href="./docs/USE_CASES.md">Use Cases</a> ·
  <a href="./docs/FAQ.md">FAQ</a>
</p>

<br />

<a href="https://wxcheck.it.com/" target="_blank">
  <img src="./assets/og-cover.png" alt="WeChat Link Guard Banner" width="100%" />
</a>

</div>

---

## 🌐 Live Online Service

No self-hosting required — test any URL immediately in your browser or claim a **free 50-request trial API key** in one click:

| Entry | URL | Description |
| :--- | :--- | :--- |
| **Primary Portal** | **[https://wxcheck.it.com/](https://wxcheck.it.com/)** | Login-free online URL checker, instant free 50-quota trial API Key, OpenAPI docs & SDKs |
| **Backup Domain** | **[https://wxcheck.xisb.cn/](https://wxcheck.xisb.cn/)** | Identical mirror endpoint for redundancy |
| **Risk UI Showcase** | [https://wxcheck.it.com/risk-showcase](https://wxcheck.it.com/risk-showcase) | Interactive preview of all 4 WeChat in-app browser risk screens & JSON mappings |
| **Domain API Guide** | [https://wxcheck.it.com/wechat-domain-api](https://wxcheck.it.com/wechat-domain-api) | Batch domain patrol & automatic failover architecture |
| **Appeal & Recovery** | [https://wxcheck.it.com/wechat-link-appeal](https://wxcheck.it.com/wechat-link-appeal) | Troubleshooting blocked pages and submitting official `weixin110` appeals |
| **FAQ** | [https://wxcheck.it.com/faq](https://wxcheck.it.com/faq) | Common questions about detection accuracy, batch limits, caching, and appeals |

---

## ✨ Key Highlights

A website returning `HTTP 200` in standard browsers can still be blocked inside WeChat's in-app browser with a red stop screen, a warning prompt, or a copy-to-browser restriction. **WeChat Link Guard (`wxcheck`)** solves this with:

- **Real Protocol-Level Verdicts**: Directly reflects WeChat's server-side URL risk decision — no brittle UI automation, no message sending, no screenshots, and no OCR.
- **4-State Precision Classification**:
  - `PASS` — Opens normally inside WeChat WebView without interception.
  - `BLOCKED` — Red warning stop screen ("Access to this webpage has been stopped").
  - `WARNING` — Intermediate security warning requiring users to tap "Continue".
  - `COPY` — Blocked from in-app loading; prompts users to long-press and copy the URL into an external browser.
- **Structured `weixin110` Metadata Extraction**: Asynchronously fetches and parses official block page `title`, `desc` (violation reason), `block_type` code, and `appeal` URL — with graceful degradation (`HTTP 200` + `copy_status: "FETCH_FAILED"`) if the upstream copy page hiccups.
- **Sub-Second Latency & Batch Deduplication**: Typical uncached latency is **200–450 ms** (sub-millisecond on short-TTL cache hits). `POST /v1/check/batch` accepts up to **50 URLs per request** with built-in Singleflight deduplication, strict index ordering, and partial-success resilience.
- **Zero-Dependency SDK Snippets**: Ready-to-use clients for **TypeScript (Node.js)**, **Python**, **Go**, **PHP**, and **Java**.

---

## ⚡ Quick Start (30 Seconds)

1. Visit **[https://wxcheck.it.com/](https://wxcheck.it.com/)** and click **Free 50-Quota Trial API Key** (`免费领取 50 次 API Key`).
2. Call `POST /v1/check`:

```bash
curl -X POST "https://wxcheck.it.com/v1/check" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: wxg_your_api_key_here" \
  -d '{
    "url": "http://hrygjiv.cn",
    "fetch_copy": true,
    "timeout_ms": 5000
  }'
```

**Example Response (`BLOCKED`):**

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
    "appeal": "https://weixin110.qq.com/security/url/newreadtemplate?...",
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

### Core Endpoints

| Method | Path | Purpose |
| :---: | :--- | :--- |
| `POST` | `/v1/check` | Check a single `http(s)` URL with optional `fetch_copy`, `timeout_ms`, and `no_cache` |
| `POST` | `/v1/check/batch` | Batch check up to 50 URLs with in-batch deduplication & order-preserving output |
| `GET` | `/v1/status` | Service health & availability summary for monitoring integrations |

For full parameter schemas, HTTP status codes, rate-limit headers, and multi-language SDKs, see:
- [docs/API.md](./docs/API.md)
- [docs/SDK.md](./docs/SDK.md)
- [docs/USE_CASES.md](./docs/USE_CASES.md)
- [docs/FAQ.md](./docs/FAQ.md)

---

## 🤝 Support & Higher Quotas

- For higher rate limits, monthly concurrency plans, or enterprise onboarding, visit **[https://wxcheck.it.com/](https://wxcheck.it.com/)** and click the **Contact Us** floating button in the bottom-right corner.
- For API integration questions or feature suggestions, feel free to open a [GitHub Issue](https://github.com/suanju/wxcheck/issues).

---

## ⚖️ Compliance & Disclaimer

This public repository hosts the documentation, API specification, and client SDK examples for **WeChat Link Guard (`wxcheck`)**. The service is strictly intended for legitimate website availability monitoring, domain compliance verification, and operational alerting. Any unlawful or abusive usage is strictly prohibited.

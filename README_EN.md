<div align="center">

<a href="https://wxcheck.it.com/" target="_blank">
  <img src="./assets/logo.svg" alt="WeChat & QQ Link Guard Logo" width="76" height="76" />
</a>

# WeChat & QQ Link Guard (`wxcheck`)

**Real-Time WeChat & QQ Dual-Platform URL Risk, Domain Block Detection & Unified OpenAPI**

*Real protocol-level verdicts · Zero-click · No messaging · No screenshots or OCR · Millisecond detection for WeChat Red Block / Warning / Copy & QQ Security Center Interstitials (`c.pc.qq.com`)*

<p>
  <a href="https://wxcheck.it.com/" target="_blank">
    <img src="https://img.shields.io/badge/Live%20Portal-wxcheck.it.com-2563EB?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Live Portal" />
  </a>
  <a href="https://wxcheck.xisb.cn/" target="_blank">
    <img src="https://img.shields.io/badge/Mirror-wxcheck.xisb.cn-0EA5E9?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Mirror URL" />
  </a>
  <a href="https://suanju.github.io/wxcheck/" target="_blank">
    <img src="https://img.shields.io/badge/GitHub%20Pages-Docs%20Site-4F46E5?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages" />
  </a>
  <a href="./docs/API.md">
    <img src="https://img.shields.io/badge/OpenAPI-WeChat%20%2B%20QQ-10B981?style=for-the-badge&logo=openapiinitiative&logoColor=white" alt="OpenAPI" />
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
  <a href="https://suanju.github.io/wxcheck/" target="_blank">GitHub Pages</a> ·
  <a href="https://wxcheck.it.com/" target="_blank">Try Online</a> ·
  <a href="./docs/API.md">API Reference (ZH)</a> ·
  <a href="./docs/SDK.md">SDK Examples</a> ·
  <a href="./docs/USE_CASES.md">Use Cases</a> ·
  <a href="./docs/FAQ.md">FAQ</a>
</p>

<br />

<a href="https://wxcheck.it.com/" target="_blank">
  <img src="./assets/og-cover.png" alt="WeChat & QQ Link Guard Banner" width="100%" />
</a>

</div>

---

> 🆕 **Major Brand & Platform Upgrade**: Formerly *WeChat Link Guard*, the platform has upgraded to **WeChat & QQ Link Guard (`微安腾讯域名检测`)** — adding **zero-click QQ URL risk detection**, **parallel WeChat + QQ multi-platform checks**, a dedicated **QQ Risk Showcase**, and a live **GitHub Pages documentation portal**. One API Key and quota pool powers both platforms with automatic quota refunds on failed sub-checks.

---

## 🌐 Live Online Service & Documentation

No self-hosting required — test any URL across WeChat, QQ, or both simultaneously in your browser, or claim a **free 50-request trial API key** in one click:

| Entry | URL | Description |
| :--- | :--- | :--- |
| **Primary Portal** | **[https://wxcheck.it.com/](https://wxcheck.it.com/)** | Login-free WeChat / QQ / dual-platform online URL checker, free 50-quota trial API Key, OpenAPI docs & SDKs |
| **Backup Domain** | **[https://wxcheck.xisb.cn/](https://wxcheck.xisb.cn/)** | Identical mirror endpoint for redundancy |
| **GitHub Pages Site** | **[https://suanju.github.io/wxcheck/](https://suanju.github.io/wxcheck/)** | Interactive bilingual showcase, WeChat vs. QQ matrix, and quick-copy API/SDK docs |
| **WeChat Risk Showcase** | [https://wxcheck.it.com/risk-showcase](https://wxcheck.it.com/risk-showcase) | Interactive preview of all 4 WeChat in-app browser risk screens & JSON mappings |
| **QQ Risk Showcase (New)** | [https://wxcheck.it.com/qq-risk-showcase](https://wxcheck.it.com/qq-risk-showcase) | Interactive preview of QQ `c.pc.qq.com` interstitials (`code2=11/15`, `subeviltype=2821`, `middlem`/`middlect`) & WeChat vs. QQ comparison |
| **Domain API Guide** | [https://wxcheck.it.com/wechat-domain-api](https://wxcheck.it.com/wechat-domain-api) | Dual-platform batch domain patrol & automatic failover architecture |
| **Appeal & Recovery** | [https://wxcheck.it.com/wechat-link-appeal](https://wxcheck.it.com/wechat-link-appeal) | Troubleshooting blocked pages and submitting official `weixin110` appeals |
| **FAQ & Sitemap** | [https://wxcheck.it.com/faq](https://wxcheck.it.com/faq) · [Sitemap](https://wxcheck.it.com/sitemap) | Dual-platform detection FAQ, quota refund mechanics, HTML sitemap & `/llms.txt` |

---

## ✨ Key Highlights

A website returning `HTTP 200` in standard browsers can still be blocked inside WeChat or QQ with a red stop page, an unfiled ICP warning, or a copy-to-browser restriction — and **WeChat and QQ maintain independent risk policies**, meaning a URL can pass on one platform while being blocked on the other.

**WeChat & QQ Link Guard (`wxcheck`)** solves this with:

- **Dual-Platform Real Protocol Verdicts**: Directly reflects server-side URL risk decisions for both **WeChat** and **QQ** — zero-click, no message sending, no UI automation, no screenshots, and no OCR.
- **Unified Multi-Platform OpenAPI (`platform` parameter)**:
  - Omit `platform` (or pass `"wechat"`) for WeChat detection (100% backward compatible).
  - Pass `"platform": "qq"` for zero-click QQ detection with native batch RPC speed.
  - Pass `"platform": ["wechat", "qq"]` to query both platforms in parallel and receive `summary.highest_level` alongside per-platform verdicts.
- **WeChat 4-State Precision Classification**:
  - `PASS` — Opens normally inside WeChat WebView without interception.
  - `BLOCKED` — Red warning stop screen (`已停止访问该网页`) with `title`, `desc`, `block_type`, and `appeal` parsed from `weixin110.qq.com`.
  - `WARNING` — Intermediate security warning requiring users to tap "Continue".
  - `COPY` — Prompts users to long-press and copy the URL into an external browser.
- **QQ Interstitial Classification (`c.pc.qq.com` + `platform_meta`)**:
  - `PASS` (`code1=0, code2=11`, `NO_TIP`) — Direct open with no interstitial.
  - `WARNING` (`code2=15`, `MIDDLE_PAGE`) — Distinguishes `middlem.html` (user-reported risk), `subeviltype=2821` (missing ICP filing), and `middlect.html?iscontinue=1` (unknown safety, continue allowed).
  - `COPY` (`code2=15`, `middlect.html` without `iscontinue=1`) — Disables "Continue" and forces copy-to-browser opening.
- **Shared Quota + Automatic Failure Refund**: One API Key covers both WeChat and QQ. Billing is strictly `URLs × platforms`, and any failed platform or task automatically refunds its pre-deducted quota (immediately reflected in `X-Quota-Remaining`).
- **Sub-Second Latency, Batch Deduplication & 5-Language SDKs**: Singleflight deduplication, short-TTL caching, native QQ batch RPC, and zero/light-dependency SDKs for **TypeScript**, **Python**, **Go**, **PHP**, and **Java**.

---

## ⚡ Quick Start (30 Seconds)

1. Visit **[https://wxcheck.it.com/](https://wxcheck.it.com/)** and click **Free 50-Quota Trial API Key** (`免费领取 50 次 API Key`).
2. Call `POST /v1/check` for WeChat (default), QQ (`"platform": "qq"`), or both in parallel (`"platform": ["wechat", "qq"]`):

```bash
# Parallel WeChat + QQ check in a single request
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

**Example Response (`mode: "multi"`):**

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
          "desc": "该网站未完成ICP备案，无法确认其安全性，如要继续访问，请注意保护个人信息。",
          "platform_meta": {
            "state": "MIDDLE_PAGE",
            "code1": 0,
            "code2": 15,
            "params": { "subeviltype": "2821" }
          }
        }
      }
    }
  }
}
```

### Core Endpoints

| Method | Path | Purpose |
| :---: | :--- | :--- |
| `POST` | `/v1/check` | Check a single `http(s)` URL on `"wechat"` (default), `"qq"`, or `["wechat","qq"]` |
| `POST` | `/v1/check/batch` | Batch check up to 50 URLs (or native batch RPC for QQ) with Singleflight dedup, order preservation & partial-failure quota refund |
| `GET` | `/v1/status` | Cluster health, `supported_platforms`, and per-platform (`wechat` / `qq`) node availability summary |

For full parameter schemas, QQ `platform_meta` definitions, HTTP status codes, rate-limit headers, and multi-language SDKs, see:
- [GitHub Pages Interactive Docs](https://suanju.github.io/wxcheck/)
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

This public repository hosts the documentation, GitHub Pages site, API specification, and client SDK examples for **WeChat & QQ Link Guard (`微安腾讯域名检测`)**. The service is strictly intended for legitimate website availability monitoring, domain compliance verification, and operational alerting. Any unlawful or abusive usage is strictly prohibited.

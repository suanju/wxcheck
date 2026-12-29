# 微安腾讯域名检测 · 多语言双平台 SDK 示例（WeChat + QQ）

以下客户端封装均默认指向官方主站 **`https://wxcheck.it.com`**（如遇网络线路问题可切换为备用域名 `https://wxcheck.xisb.cn`），全部支持 **`platform: "wechat" | "qq" | ["wechat", "qq"]`** 参数与 QQ 独立 **`middle_type`** 字段（`RISK_TIP` / `ICP_UNFILED` / `COPY_ONLY`），同一 API Key 通用于微信与 QQ，直接复制即可在生产项目中使用。

> 还没有密钥？前往 **[https://wxcheck.it.com/](https://wxcheck.it.com/)** 点击 **「免费领取 50 次 API Key」** 即可立刻联调微信与 QQ 双平台接口。

目录：
- [1. TypeScript / Node.js（零依赖 Fetch）](#1-typescript--nodejs零依赖-fetch)
- [2. Python（`httpx` 长连接）](#2-pythonhttpx-长连接)
- [3. Go（标准库 `net/http`）](#3-go标准库-nethttp)
- [4. PHP 8+（原生 `cURL`）](#4-php-8原生-curl)
- [5. Java 11+（标准库 `HttpClient`）](#5-java-11标准库-httpclient)
- [6. 实战脚本：Python 微信 + QQ 双平台域名池巡检与切流复核](#6-实战脚本python-微信--qq-双平台域名池巡检与切流复核)

---

## 1. TypeScript / Node.js（零依赖 Fetch）

适用于 Node.js `18+` / Deno / Bun / Edge Runtime，零第三方依赖，完整支持单平台（`"wechat"` / `"qq"`）、多平台并行（`["wechat", "qq"]`）、`middle_type` 细分与 `/v1/key/info` 余量查询：

```ts
export type PlatformId = 'wechat' | 'qq';
export type PlatformInput = PlatformId | PlatformId[];
export type RiskLevel = 'PASS' | 'BLOCKED' | 'WARNING' | 'COPY' | 'UNKNOWN';
export type MiddlePageType = 'RISK_TIP' | 'ICP_UNFILED' | 'COPY_ONLY';

export interface QqPlatformMeta {
  state?: 'NO_TIP' | 'BLOCKED' | 'MIDDLE_PAGE' | string;
  middle_type?: MiddlePageType;
  jump_url?: string;
  params?: Record<string, string>;
  copy?: {
    title?: string;
    notice?: string;
    warning?: string;
    buttons?: string[];
    appeal?: string;
  };
}

export interface CheckResult {
  url: string;
  domain: string;
  platform?: PlatformId;
  verdict: string;
  level: RiskLevel;
  level_cn: string;
  type: string | null;
  middle_type?: MiddlePageType | null;
  title: string | null;
  desc: string | null;
  block_type: string | null;
  appeal: string | null;
  block_url?: string | null;
  copy_status: string;
  cache_hit: boolean;
  latency_ms?: { total: number; queue: number; a8key: number; fetch_copy: number };
  platform_meta?: QqPlatformMeta;
}

export interface MultiPlatformCheckResult {
  mode: 'multi';
  url: string;
  domain: string;
  platforms: PlatformId[];
  summary: {
    total: number;
    succeeded: number;
    failed: number;
    highest_level: RiskLevel;
  };
  results: Record<
    string,
    {
      ok: boolean;
      data?: CheckResult;
      error?: { code: string; message: string; retryable: boolean };
    }
  >;
}

export class LinkGuardClient {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string = 'https://wxcheck.it.com'
  ) {}

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`${this.baseUrl.replace(/\/+$/, '')}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.apiKey,
        ...init.headers,
      },
      signal: AbortSignal.timeout(15_000),
    });
    const payload = (await res.json()) as {
      ok: boolean;
      data?: T;
      error?: { code: string; message: string };
    };
    if (!res.ok || !payload.ok || payload.data === undefined) {
      throw new Error(
        `[${res.status}] ${payload.error?.code ?? 'UNKNOWN'}: ${payload.error?.message ?? '请求失败'}`
      );
    }
    return payload.data;
  }

  /** 单平台检测（默认 platform='wechat'，可传 'qq'）。 */
  check(
    url: string,
    opts: { platform?: PlatformId; fetch_copy?: boolean; timeout_ms?: number; no_cache?: boolean } = {}
  ): Promise<CheckResult> {
    return this.request<CheckResult>('/v1/check', {
      method: 'POST',
      body: JSON.stringify({ url, platform: 'wechat', fetch_copy: true, timeout_ms: 10_000, ...opts }),
    });
  }

  /** 多平台并行联检（默认同时检测微信 + QQ，按平台数计次，失败平台自动退还）。 */
  checkMulti(
    url: string,
    platforms: PlatformId[] = ['wechat', 'qq'],
    opts: { fetch_copy?: boolean; timeout_ms?: number; no_cache?: boolean } = {}
  ): Promise<MultiPlatformCheckResult> {
    return this.request<MultiPlatformCheckResult>('/v1/check', {
      method: 'POST',
      body: JSON.stringify({ url, platform: platforms, fetch_copy: true, timeout_ms: 10_000, ...opts }),
    });
  }

  /** 批量并发检测（支持单平台 'wechat' / 'qq' 或多平台数组 ['wechat', 'qq']）。 */
  checkBatch<T = unknown>(
    urls: string[],
    opts: {
      platform?: PlatformInput;
      concurrency?: number;
      fetch_copy?: boolean;
      no_cache?: boolean;
      timeout_ms?: number;
    } = {}
  ): Promise<T> {
    return this.request<T>('/v1/check/batch', {
      method: 'POST',
      body: JSON.stringify({ urls, platform: 'wechat', concurrency: 8, fetch_copy: true, ...opts }),
    });
  }

  /** 查询当前 API Key 套餐、剩余额度、有效期与近 7 日调用量（不计次）。 */
  keyInfo<T = Record<string, unknown>>(): Promise<T> {
    return this.request<T>('/v1/key/info', { method: 'GET' });
  }
}

// 兼容旧版名称别名
export const WxLinkGuardClient = LinkGuardClient;

// 使用示例
const client = new LinkGuardClient(process.env.WX_GUARD_API_KEY ?? 'wxg_your_api_key_here');

// 1) 微信检测（默认）
const wxRes = await client.check('http://hrygjiv.cn');
console.log('WeChat:', wxRes.level, wxRes.title);

// 2) QQ 检测（直接通过 level / middle_type / block_type 区分五态）
const qqRes = await client.check('https://api.sanhaijing.top/', { platform: 'qq' });
console.log('QQ:', qqRes.level, qqRes.middle_type, qqRes.block_type, qqRes.desc);

// 3) 微信 + QQ 双平台并行检测
const dualRes = await client.checkMulti('https://api.sanhaijing.top/', ['wechat', 'qq']);
console.log('Highest:', dualRes.summary.highest_level, dualRes.results);
```

---

## 2. Python（`httpx` 长连接）

依赖：`pip install httpx`

```python
from __future__ import annotations

from typing import Any
import httpx


class LinkGuardError(RuntimeError):
    def __init__(
        self,
        status_code: int,
        code: str,
        message: str,
        retryable: bool = False,
        retry_after_ms: int | None = None,
    ) -> None:
        super().__init__(f"[{status_code}] {code}: {message}")
        self.status_code = status_code
        self.code = code
        self.retryable = retryable
        self.retry_after_ms = retry_after_ms


class LinkGuardClient:
    def __init__(
        self,
        api_key: str,
        base_url: str = "https://wxcheck.it.com",
        timeout: float = 15.0,
    ) -> None:
        self._client = httpx.Client(
            base_url=base_url.rstrip("/"),
            headers={"X-API-Key": api_key, "Content-Type": "application/json"},
            timeout=timeout,
        )

    def __enter__(self) -> LinkGuardClient:
        return self

    def __exit__(self, *args: object) -> None:
        self.close()

    def _request(self, method: str, path: str, payload: dict[str, Any] | None = None) -> dict[str, Any]:
        resp = self._client.request(method, path, json=payload)
        body = resp.json()
        if not resp.is_success or not body.get("ok"):
            err = body.get("error") or {}
            raise LinkGuardError(
                resp.status_code,
                err.get("code", "UNKNOWN"),
                err.get("message", "请求失败"),
                bool(err.get("retryable", False)),
                err.get("retryAfterMs"),
            )
        return body["data"]

    def check(
        self,
        url: str,
        *,
        platform: str | list[str] = "wechat",
        fetch_copy: bool = True,
        timeout_ms: int = 10000,
        no_cache: bool = False,
    ) -> dict[str, Any]:
        """支持 platform='wechat' | 'qq' | ['wechat', 'qq']。"""
        return self._request(
            "POST",
            "/v1/check",
            {
                "url": url,
                "platform": platform,
                "fetch_copy": fetch_copy,
                "timeout_ms": timeout_ms,
                "no_cache": no_cache,
            },
        )

    def check_batch(
        self,
        urls: list[str],
        *,
        platform: str | list[str] = "wechat",
        concurrency: int = 8,
        fetch_copy: bool = True,
        no_cache: bool = False,
        timeout_ms: int = 10000,
    ) -> dict[str, Any]:
        return self._request(
            "POST",
            "/v1/check/batch",
            {
                "urls": urls,
                "platform": platform,
                "concurrency": concurrency,
                "fetch_copy": fetch_copy,
                "no_cache": no_cache,
                "timeout_ms": timeout_ms,
            },
        )

    def status(self) -> dict[str, Any]:
        return self._request("GET", "/v1/status")

    def key_info(self) -> dict[str, Any]:
        """查询当前密钥套餐模式、剩余次数、有效期与近 7 日调用量（不计次）。"""
        return self._request("GET", "/v1/key/info")

    def close(self) -> None:
        self._client.close()


# 兼容旧版名称别名
WxLinkGuardClient = LinkGuardClient
WxLinkGuardError = LinkGuardError


if __name__ == "__main__":
    with LinkGuardClient(api_key="wxg_your_api_key_here") as client:
        # 1) QQ 单条检测（直接通过 level / middle_type / block_type 区分五态）
        qq = client.check("https://api.sanhaijing.top/", platform="qq")
        print("QQ:", qq["level"], qq.get("middle_type"), qq.get("block_type"), qq.get("desc"))

        # 2) 微信 + QQ 双平台并行检测
        dual = client.check("https://api.sanhaijing.top/", platform=["wechat", "qq"])
        print("Dual highest:", dual["summary"]["highest_level"])

        # 3) 免计次查询密钥配额与近 7 日用量
        info = client.key_info()
        print("Plan:", info["plan"]["label"], "Today:", info["usage"]["today_requests"])
```

---

## 3. Go（标准库 `net/http`）

零第三方依赖，直接集成至微服务与后台定时任务，支持单平台与多平台数组（包含 `MiddleType` 字段）：

```go
package linkguard

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"
)

type Client struct {
	BaseURL    string
	APIKey     string
	HTTPClient *http.Client
}

type CheckResult struct {
	URL          string         `json:"url"`
	Domain       string         `json:"domain"`
	Platform     string         `json:"platform"`
	Verdict      string         `json:"verdict"`
	Level        string         `json:"level"`
	LevelCN      string         `json:"level_cn"`
	Type         *string        `json:"type"`
	MiddleType   *string        `json:"middle_type"`
	Title        *string        `json:"title"`
	Desc         *string        `json:"desc"`
	BlockType    *string        `json:"block_type"`
	Appeal       *string        `json:"appeal"`
	CopyStatus   string         `json:"copy_status"`
	CacheHit     bool           `json:"cache_hit"`
	PlatformMeta map[string]any `json:"platform_meta,omitempty"`
}

type MultiCheckResult struct {
	Mode      string   `json:"mode"`
	URL       string   `json:"url"`
	Domain    string   `json:"domain"`
	Platforms []string `json:"platforms"`
	Summary   struct {
		Total        int    `json:"total"`
		Succeeded    int    `json:"succeeded"`
		Failed       int    `json:"failed"`
		HighestLevel string `json:"highest_level"`
	} `json:"summary"`
	Results map[string]struct {
		OK    bool         `json:"ok"`
		Data  *CheckResult `json:"data,omitempty"`
		Error *struct {
			Code      string `json:"code"`
			Message   string `json:"message"`
			Retryable bool   `json:"retryable"`
		} `json:"error,omitempty"`
	} `json:"results"`
}

type apiEnvelope[T any] struct {
	OK      bool   `json:"ok"`
	TraceID string `json:"trace_id"`
	Data    T      `json:"data"`
	Error   *struct {
		Code      string `json:"code"`
		Message   string `json:"message"`
		Retryable bool   `json:"retryable"`
	} `json:"error"`
}

func NewClient(apiKey string) *Client {
	return &Client{
		BaseURL:    "https://wxcheck.it.com",
		APIKey:     apiKey,
		HTTPClient: &http.Client{Timeout: 15 * time.Second},
	}
}

func postJSON[T any](ctx context.Context, c *Client, path string, payload any) (*T, error) {
	body, err := json.Marshal(payload)
	if err != nil {
		return nil, err
	}
	endpoint := strings.TrimRight(c.BaseURL, "/") + path
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, endpoint, bytes.NewReader(body))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-API-Key", c.APIKey)

	resp, err := c.HTTPClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	var env apiEnvelope[T]
	if err := json.NewDecoder(resp.Body).Decode(&env); err != nil {
		return nil, err
	}
	if resp.StatusCode >= 400 || !env.OK {
		if env.Error != nil {
			return nil, fmt.Errorf("[%d] %s: %s", resp.StatusCode, env.Error.Code, env.Error.Message)
		}
		return nil, fmt.Errorf("[%d] request failed", resp.StatusCode)
	}
	return &env.Data, nil
}

// Check 执行单平台检测（platform 传 "wechat" 或 "qq"，留空默认 "wechat"）。
func (c *Client) Check(ctx context.Context, targetURL, platform string, noCache bool) (*CheckResult, error) {
	if platform == "" {
		platform = "wechat"
	}
	return postJSON[CheckResult](ctx, c, "/v1/check", map[string]any{
		"url":        targetURL,
		"platform":   platform,
		"fetch_copy": true,
		"timeout_ms": 10000,
		"no_cache":   noCache,
	})
}

// CheckMulti 执行多平台并行检测（例如 []string{"wechat", "qq"}）。
func (c *Client) CheckMulti(ctx context.Context, targetURL string, platforms []string, noCache bool) (*MultiCheckResult, error) {
	if len(platforms) == 0 {
		platforms = []string{"wechat", "qq"}
	}
	return postJSON[MultiCheckResult](ctx, c, "/v1/check", map[string]any{
		"url":        targetURL,
		"platform":   platforms,
		"fetch_copy": true,
		"timeout_ms": 10000,
		"no_cache":   noCache,
	})
}
```

---

## 4. PHP 8+（原生 `cURL`）

适配 Laravel / ThinkPHP / 传统 PHP 项目，原生支持单平台与多平台数组：

```php
<?php

declare(strict_types=1);

final class LinkGuardClient
{
    public function __construct(
        private readonly string $apiKey,
        private readonly string $baseUrl = 'https://wxcheck.it.com',
        private readonly int $timeoutSec = 15
    ) {}

    /**
     * @param string|list<string> $platform 'wechat' | 'qq' | ['wechat', 'qq']
     * @return array<string, mixed>
     */
    public function check(
        string $url,
        string|array $platform = 'wechat',
        bool $fetchCopy = true,
        bool $noCache = false
    ): array {
        return $this->post('/v1/check', [
            'url' => $url,
            'platform' => $platform,
            'fetch_copy' => $fetchCopy,
            'no_cache' => $noCache,
            'timeout_ms' => 10000,
        ]);
    }

    /**
     * @param list<string> $urls
     * @param string|list<string> $platform
     * @return array<string, mixed>
     */
    public function checkBatch(
        array $urls,
        string|array $platform = 'wechat',
        int $concurrency = 8,
        bool $noCache = false
    ): array {
        return $this->post('/v1/check/batch', [
            'urls' => $urls,
            'platform' => $platform,
            'concurrency' => $concurrency,
            'fetch_copy' => true,
            'no_cache' => $noCache,
            'timeout_ms' => 10000,
        ]);
    }

    /** @param array<string, mixed> $payload @return array<string, mixed> */
    private function post(string $path, array $payload): array
    {
        $ch = curl_init(rtrim($this->baseUrl, '/') . $path);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $this->timeoutSec,
            CURLOPT_HTTPHEADER => [
                'Content-Type: application/json',
                'X-API-Key: ' . $this->apiKey,
            ],
            CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
        ]);

        $raw = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $decoded = json_decode((string) $raw, true);
        if ($status >= 400 || !is_array($decoded) || empty($decoded['ok'])) {
            $msg = $decoded['error']['message'] ?? '接口调用失败';
            throw new RuntimeException("[{$status}] {$msg}");
        }
        return $decoded['data'];
    }
}

$client = new LinkGuardClient('wxg_your_api_key_here');
// 单查 QQ（支持直接读取 level / middle_type / block_type）
$qqResult = $client->check('https://api.sanhaijing.top/', 'qq');
// 双平台并查微信 + QQ
$dualResult = $client->check('https://api.sanhaijing.top/', ['wechat', 'qq']);
var_dump($qqResult['level'], $qqResult['middle_type'], $dualResult['summary']['highest_level']);
```

---

## 5. Java 11+（标准库 `HttpClient`）

零额外依赖，可直接集成至 Spring Boot 服务，支持单平台与多平台 JSON 载荷：

```java
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.stream.Collectors;

public final class LinkGuardClient {
    private final String baseUrl;
    private final String apiKey;
    private final HttpClient httpClient;

    public LinkGuardClient(String apiKey) {
        this("https://wxcheck.it.com", apiKey);
    }

    public LinkGuardClient(String baseUrl, String apiKey) {
        this.baseUrl = baseUrl.replaceAll("/+$", "");
        this.apiKey = apiKey;
        this.httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();
    }

    /** 单平台检测：platform 传入 "wechat" 或 "qq"。 */
    public String checkRawJson(String targetUrl, String platform, boolean fetchCopy, boolean noCache) throws Exception {
        String platformJson = "\"" + escapeJson(platform == null ? "wechat" : platform) + "\"";
        return sendCheck(targetUrl, platformJson, fetchCopy, noCache);
    }

    /** 多平台并行检测：例如 List.of("wechat", "qq")。 */
    public String checkMultiRawJson(String targetUrl, List<String> platforms, boolean fetchCopy, boolean noCache) throws Exception {
        String platformJson = "[" + platforms.stream()
            .map(p -> "\"" + escapeJson(p) + "\"")
            .collect(Collectors.joining(",")) + "]";
        return sendCheck(targetUrl, platformJson, fetchCopy, noCache);
    }

    private String sendCheck(String targetUrl, String platformJson, boolean fetchCopy, boolean noCache) throws Exception {
        String body = String.format(
            "{\"url\":\"%s\",\"platform\":%s,\"fetch_copy\":%s,\"no_cache\":%s,\"timeout_ms\":10000}",
            escapeJson(targetUrl),
            platformJson,
            fetchCopy,
            noCache
        );
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(this.baseUrl + "/v1/check"))
            .timeout(Duration.ofSeconds(15))
            .header("Content-Type", "application/json")
            .header("X-API-Key", this.apiKey)
            .POST(HttpRequest.BodyPublishers.ofString(body))
            .build();

        HttpResponse<String> response = this.httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() >= 400) {
            throw new IllegalStateException("HTTP " + response.statusCode() + ": " + response.body());
        }
        return response.body();
    }

    private static String escapeJson(String value) {
        return value.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
```

---

## 6. 实战脚本：Python 微信 + QQ 双平台域名池巡检与切流复核

下面演示生产环境推荐的「**双平台批量巡检 + 基于 `level` / `middle_type` / `block_type` 精细分级 + 穿透缓存二次复核（防误切）**」最小闭环逻辑：

```python
import os
import time
from link_guard_sdk import LinkGuardClient  # 复用上方第 2 节代码

ACTIVE_URLS = [
    "https://landing-a.example.com/promo",
    "https://landing-b.example.com/promo",
    "https://short.example.com/r/campaign01",
]
PLATFORMS = ["wechat", "qq"]


def patrol_dual_platform(client: LinkGuardClient, urls: list[str]) -> None:
    batch = client.check_batch(urls, platform=PLATFORMS, concurrency=8)
    print("本轮汇总:", batch["summary"]["by_platform"])

    for item in batch["items"]:
        url = item["url"]
        results = item.get("results") or {}

        for plat in PLATFORMS:
            sub = results.get(plat) or {}
            if not sub.get("ok"):
                print(f"[{plat.upper()} ERROR] {url} -> {sub.get('error')} (已自动退次)")
                continue

            data = sub["data"]
            level = data["level"]
            if level == "PASS":
                print(f"[{plat.upper()} PASS] {url}")
                continue

            # 二次穿透缓存复核，防止偶发波动导致误切流
            time.sleep(3)
            recheck = client.check(url, platform=plat, no_cache=True, fetch_copy=True)
            middle_type = recheck.get("middle_type")
            block_type = recheck.get("block_type")

            if recheck["level"] in {"BLOCKED", "COPY"}:
                print(
                    f"[{plat.upper()} FAILOVER] 确认受限 ({recheck['level']} / block_type={block_type} / middle_type={middle_type}) -> 立即按渠道摘流: {url}\n"
                    f"  文案: {recheck.get('title')} / {recheck.get('desc')}\n"
                    f"  申诉: {recheck.get('appeal')}"
                )
                # TODO: 在此调用短链/路由网关 API，按微信/QQ 渠道精准切换至热备域名并推送告警
            elif recheck["level"] == "WARNING":
                tag = "未完成 ICP 备案(ICP_UNFILED)" if middle_type == "ICP_UNFILED" else f"安全风险提示({middle_type or 'WARN'})"
                print(f"[{plat.upper()} WARN:{tag}] 建议降权观察或更换已备案域: {url} -> {recheck.get('desc')}")


if __name__ == "__main__":
    api_key = os.environ["WX_GUARD_API_KEY"]
    with LinkGuardClient(api_key=api_key) as client:
        patrol_dual_platform(client, ACTIVE_URLS)
```

---

👉 继续阅读：**[双平台应用场景与自动切流架构（docs/USE_CASES.md）](./USE_CASES.md)**

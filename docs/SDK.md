# 多语言客户端 SDK 示例（Zero / Light Dependency）

以下客户端封装均默认指向官方主站 **`https://wxcheck.it.com`**（如遇网络线路问题可切换为备用域名 `https://wxcheck.xisb.cn`），直接复制即可在生产项目中使用。

> 还没有密钥？前往 **[https://wxcheck.it.com/](https://wxcheck.it.com/)** 点击 **「免费领取 50 次 API Key」** 即可立刻联调。

目录：
- [TypeScript / Node.js（零依赖 Fetch）](#1-typescript--nodejs零依赖-fetch)
- [Python（`httpx` 长连接）](#2-pythonhttpx-长连接)
- [Go（标准库 `net/http`）](#3-go标准库-nethttp)
- [PHP 8+（原生 `cURL`）](#4-php-8原生-curl)
- [Java 11+（标准库 `HttpClient`）](#5-java-11标准库-httpclient)
- [实战脚本：Python 落地域名池定时巡检与切流复核示例](#6-实战脚本python-落地域名池定时巡检与切流复核示例)

---

## 1. TypeScript / Node.js（零依赖 Fetch）

适用于 Node.js `18+` / Deno / Bun / Edge Runtime，零第三方依赖：

```ts
export type RiskLevel = 'PASS' | 'BLOCKED' | 'WARNING' | 'COPY' | 'UNKNOWN';

export interface CheckResult {
  url: string;
  domain: string;
  verdict: string;
  level: RiskLevel;
  level_cn: string;
  title: string | null;
  desc: string | null;
  block_type: string | null;
  appeal: string | null;
  copy_status: string;
  cache_hit: boolean;
  latency_ms: { total: number; queue: number; a8key: number; fetch_copy: number };
}

export interface BatchCheckResponse {
  summary: {
    total: number;
    pass: number;
    blocked: number;
    warning: number;
    copy: number;
    failed: number;
  };
  items: Array<{
    index: number;
    url: string;
    ok: boolean;
    data?: CheckResult;
    error?: { code: string; message: string; retryable: boolean };
  }>;
}

export class WxLinkGuardClient {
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
      signal: AbortSignal.timeout(10_000),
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

  check(
    url: string,
    opts: { fetch_copy?: boolean; timeout_ms?: number; no_cache?: boolean } = {}
  ): Promise<CheckResult> {
    return this.request<CheckResult>('/v1/check', {
      method: 'POST',
      body: JSON.stringify({ url, fetch_copy: true, ...opts }),
    });
  }

  checkBatch(
    urls: string[],
    opts: { concurrency?: number; fetch_copy?: boolean; no_cache?: boolean; timeout_ms?: number } = {}
  ): Promise<BatchCheckResponse> {
    return this.request<BatchCheckResponse>('/v1/check/batch', {
      method: 'POST',
      body: JSON.stringify({ urls, concurrency: 8, fetch_copy: true, ...opts }),
    });
  }
}

// 使用示例
const client = new WxLinkGuardClient(process.env.WX_GUARD_API_KEY ?? 'wxg_your_api_key_here');
const result = await client.check('http://hrygjiv.cn');
if (result.level !== 'PASS') {
  console.warn(`触发风险状态 ${result.level}: ${result.title ?? result.level_cn}`, result.desc);
}
```

---

## 2. Python（`httpx` 长连接）

依赖：`pip install httpx`

```python
from __future__ import annotations

from typing import Any
import httpx


class WxLinkGuardError(RuntimeError):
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


class WxLinkGuardClient:
    def __init__(
        self,
        api_key: str,
        base_url: str = "https://wxcheck.it.com",
        timeout: float = 10.0,
    ) -> None:
        self._client = httpx.Client(
            base_url=base_url.rstrip("/"),
            headers={"X-API-Key": api_key, "Content-Type": "application/json"},
            timeout=timeout,
        )

    def __enter__(self) -> WxLinkGuardClient:
        return self

    def __exit__(self, *args: object) -> None:
        self.close()

    def _request(self, method: str, path: str, payload: dict[str, Any] | None = None) -> dict[str, Any]:
        resp = self._client.request(method, path, json=payload)
        body = resp.json()
        if not resp.is_success or not body.get("ok"):
            err = body.get("error") or {}
            raise WxLinkGuardError(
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
        fetch_copy: bool = True,
        timeout_ms: int = 5000,
        no_cache: bool = False,
    ) -> dict[str, Any]:
        return self._request(
            "POST",
            "/v1/check",
            {
                "url": url,
                "fetch_copy": fetch_copy,
                "timeout_ms": timeout_ms,
                "no_cache": no_cache,
            },
        )

    def check_batch(
        self,
        urls: list[str],
        *,
        concurrency: int = 8,
        fetch_copy: bool = True,
        no_cache: bool = False,
    ) -> dict[str, Any]:
        return self._request(
            "POST",
            "/v1/check/batch",
            {
                "urls": urls,
                "concurrency": concurrency,
                "fetch_copy": fetch_copy,
                "no_cache": no_cache,
            },
        )

    def close(self) -> None:
        self._client.close()


if __name__ == "__main__":
    with WxLinkGuardClient(api_key="wxg_your_api_key_here") as client:
        res = client.check("http://hrygjiv.cn")
        print(res["level"], res["level_cn"], res.get("title"), res.get("desc"))
```

---

## 3. Go（标准库 `net/http`）

零第三方依赖，直接集成至微服务与后台定时任务：

```go
package wxlinkguard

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
	URL        string  `json:"url"`
	Domain     string  `json:"domain"`
	Verdict    string  `json:"verdict"`
	Level      string  `json:"level"`
	LevelCN    string  `json:"level_cn"`
	Title      *string `json:"title"`
	Desc       *string `json:"desc"`
	BlockType  *string `json:"block_type"`
	Appeal     *string `json:"appeal"`
	CopyStatus string  `json:"copy_status"`
	CacheHit   bool    `json:"cache_hit"`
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
		HTTPClient: &http.Client{Timeout: 10 * time.Second},
	}
}

func (c *Client) Check(ctx context.Context, targetURL string, noCache bool) (*CheckResult, error) {
	body, err := json.Marshal(map[string]any{
		"url":        targetURL,
		"fetch_copy": true,
		"timeout_ms": 5000,
		"no_cache":   noCache,
	})
	if err != nil {
		return nil, err
	}

	endpoint := strings.TrimRight(c.BaseURL, "/") + "/v1/check"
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

	var env apiEnvelope[CheckResult]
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
```

---

## 4. PHP 8+（原生 `cURL`）

适配 Laravel / ThinkPHP / 传统 PHP 项目：

```php
<?php

declare(strict_types=1);

final class WxLinkGuardClient
{
    public function __construct(
        private readonly string $apiKey,
        private readonly string $baseUrl = 'https://wxcheck.it.com',
        private readonly int $timeoutSec = 10
    ) {}

    /** @return array<string, mixed> */
    public function check(string $url, bool $fetchCopy = true, bool $noCache = false): array
    {
        return $this->post('/v1/check', [
            'url' => $url,
            'fetch_copy' => $fetchCopy,
            'no_cache' => $noCache,
            'timeout_ms' => 5000,
        ]);
    }

    /** @param list<string> $urls @return array<string, mixed> */
    public function checkBatch(array $urls, int $concurrency = 8, bool $noCache = false): array
    {
        return $this->post('/v1/check/batch', [
            'urls' => $urls,
            'concurrency' => $concurrency,
            'fetch_copy' => true,
            'no_cache' => $noCache,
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

$client = new WxLinkGuardClient('wxg_your_api_key_here');
$result = $client->check('http://hrygjiv.cn');
var_dump($result['level'], $result['title'], $result['desc']);
```

---

## 5. Java 11+（标准库 `HttpClient`）

零额外依赖，可直接集成至 Spring Boot 服务：

```java
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

public final class WxLinkGuardClient {
    private final String baseUrl;
    private final String apiKey;
    private final HttpClient httpClient;

    public WxLinkGuardClient(String apiKey) {
        this("https://wxcheck.it.com", apiKey);
    }

    public WxLinkGuardClient(String baseUrl, String apiKey) {
        this.baseUrl = baseUrl.replaceAll("/+$", "");
        this.apiKey = apiKey;
        this.httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();
    }

    public String checkRawJson(String targetUrl, boolean fetchCopy, boolean noCache) throws Exception {
        String escaped = targetUrl.replace("\\", "\\\\").replace("\"", "\\\"");
        String body = String.format(
            "{\"url\":\"%s\",\"fetch_copy\":%s,\"no_cache\":%s,\"timeout_ms\":5000}",
            escaped,
            fetchCopy,
            noCache
        );

        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(this.baseUrl + "/v1/check"))
            .timeout(Duration.ofSeconds(10))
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
}
```

---

## 6. 实战脚本：Python 落地域名池定时巡检与切流复核示例

下面演示生产环境推荐的「批量巡检 + 命中异常二次穿透缓存复核（防误切）」最小闭环逻辑：

```python
import os
import time
from wx_link_guard_sdk import WxLinkGuardClient  # 复用上方第 2 节代码

ACTIVE_URLS = [
    "https://landing-a.example.com/promo",
    "https://landing-b.example.com/promo",
    "https://short.example.com/r/campaign01",
]


def patrol_once(client: WxLinkGuardClient, urls: list[str]) -> None:
    batch = client.check_batch(urls, concurrency=8)
    for item in batch["items"]:
        url = item["url"]
        if not item.get("ok"):
            print(f"[ERROR] {url} -> {item.get('error')}")
            continue

        data = item["data"]
        level = data["level"]
        if level == "PASS":
            print(f"[PASS] {url}")
            continue

        # 二次穿透缓存复核，防止偶发波动导致误切流
        time.sleep(3)
        recheck = client.check(url, no_cache=True, fetch_copy=True)
        if recheck["level"] in {"BLOCKED", "COPY"}:
            print(
                f"[FAILOVER] 确认受限 ({recheck['level']}) -> 建议立即摘流: {url}\n"
                f"  原因: {recheck.get('title')} / {recheck.get('desc')}\n"
                f"  申诉: {recheck.get('appeal')}"
            )
            # TODO: 在此调用短链/网关路由 API 切换至热备域名，并发送企微/钉钉/飞书告警
        elif recheck["level"] == "WARNING":
            print(f"[WARN] 蓝标风险预警，建议降权关注: {url} -> {recheck.get('desc')}")


if __name__ == "__main__":
    api_key = os.environ["WX_GUARD_API_KEY"]
    with WxLinkGuardClient(api_key=api_key) as client:
        patrol_once(client, ACTIVE_URLS)
```

---

👉 继续阅读：**[应用场景与自动切流架构（docs/USE_CASES.md）](./USE_CASES.md)**

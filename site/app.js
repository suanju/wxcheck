(function () {
  'use strict';

  const SHOWCASE_DATA = {
    wechat: [
      {
        id: 'wx-pass',
        chip: 'PASS · 正常直开',
        dotClass: 'wx',
        env: '微信内置浏览器 · PASS',
        url: 'https://www.bing.com/',
        iconClass: 'pass',
        iconChar: '✓',
        title: '网页内容正常加载',
        desc: '通过微信安全检测链，无红标拦截、蓝标风险提示或长按复制限制，用户点击后直接在微信 WebView 内顺畅打开。',
        tags: ['platform="wechat"', 'verdict=PASS', 'copy_status=NOT_APPLICABLE'],
        advice: '正常放行，纳入 POST /v1/check/batch 常规周期巡检池。',
        filename: 'wechat-pass.json',
        json: `{
  "ok": true,
  "trace_id": "9f2a7c1e-4b8d-4e3a-9c52-8d71f6b3a120",
  "data": {
    "url": "https://www.bing.com/",
    "domain": "www.bing.com",
    "platform": "wechat",
    "verdict": "PASS",
    "level": "PASS",
    "level_cn": "正常",
    "copy_status": "NOT_APPLICABLE",
    "cache_hit": false,
    "latency_ms": { "total": 246, "queue": 2, "a8key": 244, "fetch_copy": 0 }
  }
}`
      },
      {
        id: 'wx-blocked',
        chip: 'BLOCKED · 红标拦截',
        dotClass: 'danger',
        env: '微信安全中心 · weixin110.qq.com',
        url: 'http://hrygjiv.cn',
        iconClass: 'blocked',
        iconChar: '!',
        title: '已停止访问该网页',
        desc: '网页包含游戏、互动测试内容，为维护绿色上网环境，已停止访问。微信强制阻断目标页加载。',
        tags: ['level=BLOCKED', 'type=block', 'block_type="41"', 'appeal 可直达'],
        advice: '严重阻断！立即摘除域名切换热备健康域，依据 desc 整改后通过 appeal 官方入口申诉。',
        filename: 'wechat-blocked.json',
        json: `{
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
    "appeal": "https://weixin110.qq.com/security/url/newreadtemplate?...",
    "copy_status": "OK"
  }
}`
      },
      {
        id: 'wx-warning',
        chip: 'WARNING · 蓝标提示',
        dotClass: 'warn',
        env: '微信安全提示 · weixin110.qq.com',
        url: 'https://demo-unverified.example.com/landing',
        iconClass: 'warning',
        iconChar: '⚠',
        title: '将要访问第三方网页，请注意账号安全',
        desc: '该网页非微信官方网页，可能存在未备案或安全风险，用户需手动点击「继续访问」才能打开。',
        tags: ['level=WARNING', 'type=warn', '需手动确认'],
        advice: '中高风险预警，建议推送告警、补齐 ICP 备案与 HTTPS，并做好降权观察防止升级红标。',
        filename: 'wechat-warning.json',
        json: `{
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
    "copy_status": "OK"
  }
}`
      },
      {
        id: 'wx-copy',
        chip: 'COPY · 长按复制',
        dotClass: 'qq',
        env: '微信内置浏览器受限 · weixin110.qq.com',
        url: 'http://ceshi.com',
        iconClass: 'copy',
        iconChar: '⧉',
        title: '如需浏览，请长按网址复制后使用浏览器访问',
        desc: '微信内置浏览器禁止直接加载该页面，引导用户长按复制网址后切换到手机系统浏览器打开。',
        tags: ['level=COPY', 'type=empty', '禁止微信内直开'],
        advice: '常见于未备案域名、海外域或下载直链，建议切换为已备案合规 H5 承接页域名。',
        filename: 'wechat-copy.json',
        json: `{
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
    "copy_status": "OK"
  }
}`
      }
    ],
    qq: [
      {
        id: 'qq-pass',
        chip: 'PASS · 正常直开',
        dotClass: 'wx',
        env: 'QQ 客户端 · NO_TIP',
        url: 'https://www.qq.com',
        iconClass: 'pass',
        iconChar: '✓',
        title: '正常访问，无拦截提示',
        desc: '该链接通过 QQ 网址安全校验，未命中红页拦截或安全提示，点击后可直接进入目标网页。',
        tags: ['platform="qq"', 'level=PASS', 'middle_type=null', 'state=NO_TIP'],
        advice: '正常放行，推荐通过 POST /v1/check/batch（platform="qq"）纳入全量域名池巡检。',
        filename: 'qq-pass.json',
        json: `{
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
    "block_type": "",
    "copy_status": "NOT_APPLICABLE",
    "platform_meta": {
      "state": "NO_TIP",
      "jump_url": "",
      "params": {},
      "copy": {}
    }
  }
}`
      },
      {
        id: 'qq-blocked',
        chip: 'BLOCKED · 红页阻断',
        dotClass: 'danger',
        env: 'QQ 安全中心 · c.pc.qq.com/middlefraud',
        url: 'http://demo-fraud.example.com/v1',
        iconClass: 'blocked',
        iconChar: '!',
        title: '已停止访问该网页',
        desc: '网页被多人举报涉嫌欺诈引流，可能存在资金损失或信息泄露等安全隐患，现已停止访问（无继续访问入口）。',
        tags: ['level=BLOCKED', 'middle_type=null', 'block_type=MIDDLE_FRAUD', '无继续入口'],
        advice: '最高级阻断！捕获后立即切流至热备健康域，排查整改后通过「申请恢复访问」申诉并以 no_cache=true 复检。',
        filename: 'qq-blocked.json',
        json: `{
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
    "block_url": "https://c.pc.qq.com/middlefraud?kind=1001000&pfurl=...",
    "copy_status": "OK",
    "platform_meta": {
      "state": "BLOCKED",
      "jump_url": "https://c.pc.qq.com/middlefraud?kind=1001000&pfurl=...",
      "params": { "kind": "1001000", "pfurl": "http://demo-fraud.example.com/v1" },
      "copy": { "title": "已停止访问该网页", "buttons": [], "appeal": "申请恢复访问" }
    }
  }
}`
      },
      {
        id: 'qq-warn',
        chip: 'WARNING · 风险提示',
        dotClass: 'warn',
        env: 'QQ 安全中心 · middlect.html?iscontinue=1',
        url: 'https://web.dev',
        iconClass: 'warning',
        iconChar: '⚠',
        title: '将要访问（安全风险中间页）',
        desc: '无法确认该网页的安全性，请谨慎访问。核验来源后可手动点击「继续访问」，接口以 middle_type="RISK_TIP" 明确标识。',
        tags: ['level=WARNING', 'middle_type=RISK_TIP', 'block_type=RISK_TIP', '可继续访问'],
        advice: '中高影响，核查页面合规性、外链跳转与 HTTPS 证书，通过「申请恢复访问 / 站长申述」提交核验。',
        filename: 'qq-warning-risk-tip.json',
        json: `{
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
    "platform_meta": {
      "state": "MIDDLE_PAGE",
      "middle_type": "RISK_TIP",
      "params": { "pfurl": "https://web.dev", "iscontinue": "1" },
      "copy": { "buttons": ["继续访问"], "appeal": "申请恢复访问" }
    }
  }
}`
      },
      {
        id: 'qq-icp',
        chip: 'WARNING · 未备案 ICP',
        dotClass: 'warn',
        env: 'QQ 安全中心 · middle_type=ICP_UNFILED',
        url: 'https://api.sanhaijing.top/',
        iconClass: 'warning',
        iconChar: 'ICP',
        title: '温馨提醒（未完成 ICP 备案）',
        desc: '该网站未完成ICP备案，无法确认其安全性，如要继续访问，请注意保护个人信息。提供「终止访问 / 继续访问 / 站长申述」。',
        tags: ['level=WARNING', 'middle_type=ICP_UNFILED', 'subeviltype=2821', '站长申述'],
        advice: '核心 QQ 推广入口建议切换至已完成工信部 ICP 备案的主域；刚备案可通过站长申述加速同步。',
        filename: 'qq-warning-icp-unfiled.json',
        json: `{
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
    "platform_meta": {
      "state": "MIDDLE_PAGE",
      "middle_type": "ICP_UNFILED",
      "params": { "pfurl": "https://api.sanhaijing.top/", "subeviltype": "2821" },
      "copy": { "buttons": ["终止访问", "继续访问"], "appeal": "站长申述" }
    }
  }
}`
      },
      {
        id: 'qq-copy',
        chip: 'COPY · 复制限制',
        dotClass: 'qq',
        env: 'QQ 安全中心 · c.pc.qq.com/middlem.html',
        url: 'https://1.1.1.1',
        iconClass: 'copy',
        iconChar: '⧉',
        title: '如需浏览，请使用浏览器访问',
        desc: '无法确认该网页的安全性，页面已隐藏「继续访问」按钮，要求用户复制或使用外部浏览器打开。',
        tags: ['level=COPY', 'middle_type=COPY_ONLY', 'block_type=COPY', '禁止直开'],
        advice: '较高转化折损！立即自动切流至健康备用域，排查裸 IP / 下载直链或跨站跳转后提交「申请恢复访问」。',
        filename: 'qq-copy-only.json',
        json: `{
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
      "copy": { "buttons": [], "appeal": "申请恢复访问" }
    }
  }
}`
      }
    ]
  };

  const API_MODES = {
    wechat: {
      method: 'POST',
      reqTitle: '/v1/check · 微信单条检测（默认）',
      resTitle: '200 OK · 微信响应（红标拦截）',
      req: `curl -X POST "https://wxcheck.it.com/v1/check" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: wxg_your_api_key_here" \\
  -d '{
    "url": "http://hrygjiv.cn",
    "fetch_copy": true,
    "timeout_ms": 5000,
    "no_cache": false
  }'`,
      res: `{
  "ok": true,
  "trace_id": "2c8d64f1-109a-41b3-b64d-7f8a1e4290cc",
  "data": {
    "url": "http://hrygjiv.cn",
    "domain": "hrygjiv.cn",
    "platform": "wechat",
    "verdict": "BLOCKED",
    "level": "BLOCKED",
    "level_cn": "已停止访问",
    "title": "已停止访问该网页",
    "desc": "网页包含游戏、互动测试内容，为维护绿色上网环境，已停止访问。",
    "block_type": "41",
    "appeal": "https://weixin110.qq.com/security/url/newreadtemplate?...",
    "copy_status": "OK"
  }
}`
    },
    qq: {
      method: 'POST',
      reqTitle: '/v1/check · QQ 零点击检测 (platform="qq")',
      resTitle: '200 OK · QQ 响应（含独立 middle_type）',
      req: `curl -X POST "https://wxcheck.it.com/v1/check" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: wxg_your_api_key_here" \\
  -d '{
    "url": "https://api.sanhaijing.top/",
    "platform": "qq",
    "timeout_ms": 10000
  }'`,
      res: `{
  "ok": true,
  "trace_id": "qq-icp-20261229-004",
  "data": {
    "url": "https://api.sanhaijing.top/",
    "domain": "api.sanhaijing.top",
    "platform": "qq",
    "verdict": "BLOCKED",
    "level": "WARNING",
    "level_cn": "未备案风险提示",
    "middle_type": "ICP_UNFILED",
    "block_type": "ICP_UNFILED",
    "title": "温馨提醒",
    "desc": "该网站未完成ICP备案，无法确认其安全性，如要继续访问，请注意保护个人信息。",
    "platform_meta": {
      "state": "MIDDLE_PAGE",
      "middle_type": "ICP_UNFILED",
      "params": { "subeviltype": "2821" }
    }
  }
}`
    },
    multi: {
      method: 'POST',
      reqTitle: '/v1/check · 微信 + QQ 双平台并行检测',
      resTitle: '200 OK · mode="multi"（失败平台自动退次）',
      req: `curl -X POST "https://wxcheck.it.com/v1/check" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: wxg_your_api_key_here" \\
  -d '{
    "url": "https://api.sanhaijing.top/",
    "platform": ["wechat", "qq"],
    "fetch_copy": true,
    "timeout_ms": 10000
  }'`,
      res: `{
  "ok": true,
  "trace_id": "multi-20261229-001",
  "data": {
    "mode": "multi",
    "url": "https://api.sanhaijing.top/",
    "platforms": ["wechat", "qq"],
    "summary": {
      "total": 2,
      "succeeded": 2,
      "failed": 0,
      "highest_level": "WARNING"
    },
    "results": {
      "wechat": { "ok": true, "data": { "platform": "wechat", "level": "PASS" } },
      "qq": {
        "ok": true,
        "data": {
          "platform": "qq",
          "level": "WARNING",
          "middle_type": "ICP_UNFILED",
          "block_type": "ICP_UNFILED",
          "title": "温馨提醒"
        }
      }
    }
  }
}`
    },
    keyinfo: {
      method: 'GET',
      reqTitle: '/v1/key/info · 查询密钥套餐、余量与近 7 日用量',
      resTitle: '200 OK · 不消耗检测配额（过期/耗尽仍可查）',
      req: `curl -X GET "https://wxcheck.it.com/v1/key/info" \\
  -H "X-API-Key: wxg_your_api_key_here"`,
      res: `{
  "ok": true,
  "trace_id": "9f2a7c1e-4b8d-4e3a-9c52-8d71f6b3a120",
  "data": {
    "key_prefix": "wxg_a1b2c3d4",
    "effective_status": "active",
    "plan": { "type": "monthly", "label": "包月限并发", "is_unlimited_requests": true },
    "quota": { "max_requests": null, "used_requests": 12480, "remaining_requests": null, "is_exhausted": false },
    "limits": { "rate_limit_rpm": 600, "max_batch_size": 50, "max_concurrency": 10 },
    "validity": { "expires_at": "2027-01-25T16:00:00.000Z", "remaining_days": 30 },
    "supported_platforms": ["wechat", "qq"],
    "usage": { "timezone": "Asia/Shanghai", "today_requests": 412, "last_7d_total": 3285 }
  }
}`
    }
  };

  const SDK_SNIPPETS = {
    ts: {
      badge: 'Node 18+ Fetch · 零依赖',
      filename: 'link_guard_client.ts',
      code: `export type MiddlePageType = 'RISK_TIP' | 'ICP_UNFILED' | 'COPY_ONLY';

export class LinkGuardClient {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl = 'https://wxcheck.it.com'
  ) {}

  async check(url: string, platform: 'wechat' | 'qq' | Array<'wechat' | 'qq'> = ['wechat', 'qq']) {
    const res = await fetch(\`\${this.baseUrl}/v1/check\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': this.apiKey },
      body: JSON.stringify({ url, platform, fetch_copy: true, timeout_ms: 10_000 }),
      signal: AbortSignal.timeout(15_000),
    });
    const body = await res.json();
    if (!res.ok || !body.ok) throw new Error(\`[\${res.status}] \${body.error?.code}: \${body.error?.message}\`);
    return body.data;
  }
}

const client = new LinkGuardClient(process.env.WX_GUARD_API_KEY ?? 'wxg_your_api_key_here');
const dual = await client.check('https://api.sanhaijing.top/', ['wechat', 'qq']);
console.log(dual.summary.highest_level, dual.results.qq?.data?.middle_type);`
    },
    py: {
      badge: 'Python 3.10+ · httpx',
      filename: 'link_guard_client.py',
      code: `import httpx

def check_url(api_key: str, url: str, platform: str | list[str] = ["wechat", "qq"]) -> dict:
    resp = httpx.post(
        "https://wxcheck.it.com/v1/check",
        headers={"X-API-Key": api_key, "Content-Type": "application/json"},
        json={"url": url, "platform": platform, "fetch_copy": True, "timeout_ms": 10000},
        timeout=15.0,
    )
    body = resp.json()
    if not resp.is_success or not body.get("ok"):
        raise RuntimeError(body.get("error"))
    return body["data"]

# 一次并行检测微信与 QQ，并直接读取 QQ middle_type / block_type
result = check_url("wxg_your_api_key_here", "https://api.sanhaijing.top/", ["wechat", "qq"])
qq_data = (result["results"].get("qq") or {}).get("data") or {}
print(result["summary"]["highest_level"], qq_data.get("middle_type"), qq_data.get("block_type"))`
    },
    go: {
      badge: 'Go 标准库 net/http',
      filename: 'linkguard.go',
      code: `payload, _ := json.Marshal(map[string]any{
    "url":        "https://api.sanhaijing.top/",
    "platform":   []string{"wechat", "qq"}, // 或 "wechat" / "qq"
    "fetch_copy": true,
    "timeout_ms": 10000,
})
req, _ := http.NewRequestWithContext(ctx, http.MethodPost, "https://wxcheck.it.com/v1/check", bytes.NewReader(payload))
req.Header.Set("Content-Type", "application/json")
req.Header.Set("X-API-Key", "wxg_your_api_key_here")

resp, err := http.DefaultClient.Do(req)
if err != nil {
    return err
}
defer resp.Body.Close()`
    },
    php: {
      badge: 'PHP 8+ 原生 cURL',
      filename: 'LinkGuardClient.php',
      code: `<?php
$payload = [
    'url' => 'https://api.sanhaijing.top/',
    'platform' => ['wechat', 'qq'], // 支持 'wechat' | 'qq' | ['wechat', 'qq']
    'fetch_copy' => true,
    'timeout_ms' => 10000,
];
$ch = curl_init('https://wxcheck.it.com/v1/check');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 15,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'X-API-Key: wxg_your_api_key_here'],
    CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
]);
$res = json_decode((string) curl_exec($ch), true);
var_dump($res['data']['results']['qq']['data']['middle_type'] ?? null);`
    },
    java: {
      badge: 'JDK 11+ HttpClient',
      filename: 'LinkGuardClient.java',
      code: `String body = "{\\"url\\":\\"https://api.sanhaijing.top/\\",\\"platform\\":[\\"wechat\\",\\"qq\\"],\\"fetch_copy\\":true,\\"timeout_ms\\":10000}";
HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("https://wxcheck.it.com/v1/check"))
    .timeout(Duration.ofSeconds(15))
    .header("Content-Type", "application/json")
    .header("X-API-Key", "wxg_your_api_key_here")
    .POST(HttpRequest.BodyPublishers.ofString(body))
    .build();

HttpResponse<String> response = HttpClient.newHttpClient()
    .send(request, HttpResponse.BodyHandlers.ofString());
System.out.println(response.body());`
    }
  };

  const I18N = {
    zh: {
      brandName: '微安腾讯域名检测',
      navFeatures: '核心优势',
      navShowcase: '双平台风控展示',
      navComparison: '微信 vs QQ',
      navApi: 'OpenAPI 文档',
      navSdk: '5 语言 SDK',
      navFaq: 'FAQ',
      navTry: '在线体验 →',
      heroBadge: '微信 · QQ 双平台真实协议裁决 · 毫秒级返回',
      heroTitle: '微安腾讯域名检测',
      heroLead: '零点击、不发消息、无截图 OCR。直连微信与 QQ 官方安全裁决链路，毫秒级精准识别微信四态与 QQ 五类真实风控状态（含红页停止访问 BLOCKED、middle_type 风险/未备案细分与复制访问限制），提供统一 OpenAPI 与 5 语言 SDK。',
      upgradeBanner: '<strong>🆕 最新能力升级：</strong>补齐 <strong>QQ 红页停止访问（BLOCKED · /middlefraud）</strong> 五态完整展示，新增独立 <strong>middle_type</strong> 语义字段直接区分风险与未备案中间页，并开放 <strong>GET /v1/key/info</strong> 免计次查询密钥余量与近 7 日用量！',
      ctaPrimary: '免费在线检测 & 领 50 次 API Key',
      ctaMirror: '备用域名入口',
      ctaGithub: 'GitHub 仓库',
      stat1: '双平台统一接口',
      stat2: '毫秒级协议裁决',
      stat3: '免注册即领试用 Key',
      stat4: '失败平台自动返还',
      qlWx: '微信风控展示',
      qlQq: 'QQ风控展示（五态）',
      featTitle: '为什么选择微安腾讯域名检测？',
      featDesc: '网站返回 HTTP 200 不代表在微信与 QQ 内能正常打开，且双端拦截策略相互独立。一次接入即可同时守护微信与 QQ 流量入口。',
      f1Title: '微信四态精准裁决与文案解析',
      f1Desc: '精准识别 PASS / BLOCKED（红标停止访问）/ WARNING（蓝标提示）/ COPY（长按复制），异步解析 weixin110 官方 title、desc、block_type 与 appeal 申诉入口。',
      f2Title: 'QQ 五态裁决：红页阻断与 middle_type 细分',
      f2Desc: '直连 QQ 安全裁决链，覆盖正常直开、红页停止访问（BLOCKED · MIDDLE_FRAUD / MIDDLE_SCAM）、安全风险（RISK_TIP）、未备案（ICP_UNFILED）与复制限制（COPY_ONLY），无需解析底层协议码。',
      f3Title: '单接口并行联检 · 100% 向后兼容',
      f3Desc: '旧接口无需改代码（省略 platform 默认微信）；传 "qq" 查 QQ；传 ["wechat","qq"] 一次请求并行返回双端明细与 highest_level 最高风险汇总。',
      f4Title: '共享配额 · 失败退次与免计次查额',
      f4Desc: '微信与 QQ 共用一套密钥与余额，按 URL × 平台数计次，失败自动精确退还；支持 GET /v1/key/info 免计次查询套餐、余量、有效期与近 7 日调用量。',
      f5Title: '高并发批内去重与 QQ 原生批量加速',
      f5Desc: 'POST /v1/check/batch 支持批内 Singleflight 去重与严格保序，QQ 自动启用原生批量 RPC 毫秒级返回；传入 no_cache: true 即可穿透缓存实时复检。',
      f6Title: '五语言零/轻依赖开箱即用 SDK',
      f6Desc: '提供标准 RESTful JSON 契约与 5 语言客户端封装，原生支持 multi-platform、middle_type 精细路由与自动切流巡检闭环，5 分钟完成集成。',
      scTitle: '双平台风控界面与 JSON 响应交互对照',
      scDesc: '切换微信（4 态）与 QQ（5 态）并点击不同风控状态，直观预览客户端拦截表现与对应的 POST /v1/check 标准化 JSON 报文。',
      cmpTitle: '微信风控 vs QQ 风控核心机制对照',
      cmpDesc: '同一链接在微信与 QQ 生态中的裁决规则相互独立，推荐使用 platform: ["wechat", "qq"] 一次并行获取双端真实状态。',
      apiTitle: '统一开放 API 快速接入（WeChat + QQ）',
      apiDesc: '所有接口支持 X-API-Key 或 Authorization: Bearer 鉴权，切换下方模式即可复制对应 cURL 请求与响应示例。',
      sdkTitle: '5 语言双平台客户端 SDK（零 / 轻依赖）',
      sdkDesc: '开箱即用，支持自由切换 platform="wechat" / "qq" / ["wechat","qq"] 与读取 middle_type。完整工程示例与定时切流脚本请见 GitHub docs/SDK.md。',
      dirTitle: '官方线上服务与完整文档导航',
      dirDesc: '主站与备用域名实时同源同步，涵盖在线工具、双平台风控专题与 GitHub Markdown 技术文档。',
      faqTitle: '常见问题解答（FAQ）',
      faqDesc: '覆盖向后兼容性、QQ 红页阻断与 middle_type 细分含义、共享配额退次机制与申诉解封复检要点。'
    },
    en: {
      brandName: 'WeChat & QQ Link Guard',
      navFeatures: 'Features',
      navShowcase: 'Risk Showcase',
      navComparison: 'WeChat vs QQ',
      navApi: 'OpenAPI',
      navSdk: 'SDKs',
      navFaq: 'FAQ',
      navTry: 'Try Live →',
      heroBadge: 'WeChat & QQ Dual-Platform Protocol Verdicts · Millisecond Response',
      heroTitle: 'WeChat & QQ Link Guard',
      heroLead: 'Zero-click, no messaging, no screenshots or OCR. Real server-side risk verdicts for WeChat (4 states) and QQ (5 states including Red Stop Page BLOCKED, middle_type RISK_TIP / ICP_UNFILED, and COPY_ONLY) via one unified OpenAPI.',
      upgradeBanner: '<strong>🆕 Latest Update:</strong> Added full <strong>QQ 5-state showcase</strong> with Red Stop Page (<strong>BLOCKED · /middlefraud</strong>), dedicated <strong>middle_type</strong> field to distinguish risk vs. unfiled ICP interstitials, and quota-free <strong>GET /v1/key/info</strong>!',
      ctaPrimary: 'Try Online & Claim Free 50-Quota Key',
      ctaMirror: 'Mirror Domain',
      ctaGithub: 'GitHub Repo',
      stat1: 'Unified Dual-Platform API',
      stat2: 'Sub-Second Protocol Check',
      stat3: 'Instant Free Trial Key',
      stat4: 'Auto-Refund on Failure',
      qlWx: 'WeChat Risk Showcase',
      qlQq: 'QQ Risk Showcase (5 States)',
      featTitle: 'Why WeChat & QQ Link Guard?',
      featDesc: 'HTTP 200 in standard browsers does not guarantee accessibility in WeChat or QQ—and both platforms enforce independent blocklists. Protect both channels with one API.',
      f1Title: 'WeChat 4-State Verdicts & Copy Parsing',
      f1Desc: 'Accurately detects PASS / BLOCKED / WARNING / COPY and asynchronously extracts official weixin110 title, desc, block_type, and appeal links.',
      f2Title: 'QQ 5-State Verdicts: Red Block & middle_type',
      f2Desc: 'Direct QQ protocol checks covering PASS, Red Stop Page (BLOCKED · MIDDLE_FRAUD / MIDDLE_SCAM), Risk Tip (RISK_TIP), Unfiled ICP (ICP_UNFILED), and Copy-Only (COPY_ONLY)—no low-level protocol parsing required.',
      f3Title: 'Single-Endpoint Parallel Checks',
      f3Desc: '100% backward compatible (omitting platform defaults to WeChat). Pass "qq" or ["wechat","qq"] to inspect both ecosystems in one call with highest_level aggregation.',
      f4Title: 'Shared Quota, Auto-Refund & /v1/key/info',
      f4Desc: 'One API Key covers both WeChat and QQ with automatic quota refunds on failure, plus quota-free GET /v1/key/info to monitor plan limits and 7-day daily usage.',
      f5Title: 'Batch Deduplication & Native QQ Batch RPC',
      f5Desc: 'POST /v1/check/batch offers Singleflight deduplication, strict index ordering, native QQ batch RPC acceleration, and no_cache: true live rechecks.',
      f6Title: '5-Language Ready-to-Use SDKs',
      f6Desc: 'Zero or light-dependency clients for TypeScript, Python, Go, PHP, and Java supporting multi-platform queries and middle_type routing out of the box.',
      scTitle: 'Interactive Dual-Platform Risk Preview & JSON Mapping',
      scDesc: 'Switch between WeChat (4 states) and QQ (5 states) to inspect simulated client warning screens alongside normalized POST /v1/check JSON payloads.',
      cmpTitle: 'WeChat vs. QQ Risk Mechanism Matrix',
      cmpDesc: 'WeChat and QQ maintain separate risk policies. Use platform: ["wechat", "qq"] to query both ecosystems in parallel.',
      apiTitle: 'Unified RESTful OpenAPI Quickstart (WeChat + QQ)',
      apiDesc: 'Authenticate with X-API-Key or Bearer token. Switch modes below to copy ready-to-run cURL and JSON examples.',
      sdkTitle: '5-Language Dual-Platform SDK Snippets',
      sdkDesc: 'Zero or light-dependency clients supporting platform="wechat" / "qq" / ["wechat","qq"] and middle_type. See docs/SDK.md for full clients.',
      dirTitle: 'Live Portals & Documentation Directory',
      dirDesc: 'Primary and mirror domains stay in real-time sync, covering online testing, visual risk showcases, and full GitHub docs.',
      faqTitle: 'Frequently Asked Questions',
      faqDesc: 'Covers backward compatibility, QQ 5 states & middle_type semantics, shared quota auto-refunds, /v1/key/info, and appeal rechecks.'
    }
  };

  let currentLang = 'zh';
  let currentShowcasePlatform = 'wechat';
  let currentShowcaseIndex = 1; // default highlight BLOCKED on both WeChat and QQ

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 1800);
  }

  function renderShowcase() {
    const list = SHOWCASE_DATA[currentShowcasePlatform] || SHOWCASE_DATA.wechat;
    if (currentShowcaseIndex >= list.length) currentShowcaseIndex = 0;
    const item = list[currentShowcaseIndex];

    const chipsEl = document.getElementById('stateChips');
    chipsEl.innerHTML = '';
    list.forEach((entry, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'state-chip' + (idx === currentShowcaseIndex ? ' active' : '');
      btn.innerHTML = `<span class="dot ${entry.dotClass}"></span><span>${entry.chip}</span>`;
      btn.addEventListener('click', () => {
        currentShowcaseIndex = idx;
        renderShowcase();
      });
      chipsEl.appendChild(btn);
    });

    document.getElementById('mockEnvLabel').textContent = item.env;
    document.getElementById('mockUrl').textContent = item.url;
    const iconEl = document.getElementById('mockIcon');
    iconEl.className = 'mock-icon ' + item.iconClass;
    iconEl.textContent = item.iconChar;
    document.getElementById('mockTitle').textContent = item.title;
    document.getElementById('mockDesc').textContent = item.desc;
    document.getElementById('mockAdvice').textContent = item.advice;
    document.getElementById('mockTags').innerHTML = item.tags.map((t) => `<span class="mock-tag">${t}</span>`).join('');
    document.getElementById('showcaseJsonFilename').textContent = item.filename;
    document.getElementById('showcaseJsonCode').textContent = item.json;
  }

  function renderApiMode(mode) {
    const cfg = API_MODES[mode] || API_MODES.wechat;
    const methodEl = document.getElementById('apiReqMethod');
    if (methodEl) {
      const method = cfg.method || 'POST';
      methodEl.textContent = method;
      methodEl.className = method === 'GET' ? 'method-pill get' : 'method-pill';
    }
    document.getElementById('apiReqTitle').textContent = cfg.reqTitle;
    document.getElementById('apiResTitle').textContent = cfg.resTitle;
    document.getElementById('apiReqCode').textContent = cfg.req;
    document.getElementById('apiResCode').textContent = cfg.res;
  }

  function renderSdk(lang) {
    const cfg = SDK_SNIPPETS[lang] || SDK_SNIPPETS.ts;
    document.getElementById('sdkBadge').textContent = cfg.badge;
    document.getElementById('sdkFilename').textContent = cfg.filename;
    document.getElementById('sdkCode').textContent = cfg.code;
  }

  function applyLanguage(lang) {
    currentLang = lang;
    const dict = I18N[lang] || I18N.zh;
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        if (key === 'upgradeBanner') {
          el.innerHTML = dict[key];
        } else {
          el.textContent = dict[key];
        }
      }
    });
  }

  // Bind showcase platform tabs
  document.querySelectorAll('[data-sc-platform]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-sc-platform]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentShowcasePlatform = btn.getAttribute('data-sc-platform');
      currentShowcaseIndex = 1; // highlight BLOCKED (red block) on both WeChat and QQ
      renderShowcase();
    });
  });

  // Bind API mode tabs
  document.querySelectorAll('[data-api-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-api-mode]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderApiMode(btn.getAttribute('data-api-mode'));
    });
  });

  // Bind SDK tabs
  document.querySelectorAll('[data-sdk-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-sdk-lang]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderSdk(btn.getAttribute('data-sdk-lang'));
    });
  });

  // Copy buttons
  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-copy-target');
      const codeEl = document.getElementById(targetId);
      if (!codeEl) return;
      try {
        await navigator.clipboard.writeText(codeEl.textContent || '');
        showToast(currentLang === 'en' ? 'Copied to clipboard' : '已复制到剪贴板');
      } catch {
        showToast(currentLang === 'en' ? 'Copy failed' : '复制失败，请手动复制');
      }
    });
  });

  // Theme toggle
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const next = cur === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('wxcheck_pages_theme', next); } catch (e) {}
    });
  }

  // Language toggle
  const langBtn = document.getElementById('langToggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      applyLanguage(currentLang === 'zh' ? 'en' : 'zh');
    });
  }

  // Initial render
  renderShowcase();
  renderApiMode('wechat');
  renderSdk('ts');
})();

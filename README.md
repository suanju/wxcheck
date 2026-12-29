<div align="center">

<a href="https://wxcheck.it.com/" target="_blank">
  <img src="./assets/logo.svg" alt="微安腾讯域名检测 Logo" width="76" height="76" />
</a>

# 微安腾讯域名检测 · WeChat & QQ Link Guard (`wxcheck`)

**实时微信与 QQ 双平台链接风控检测 · 微信风控展示 · QQ风控展示 · 链接拦截查询与统一 OpenAPI 平台**

*基于微信与 QQ 底层真实协议裁决 · 零点击 · 不发消息 · 无截图/无 OCR · 毫秒级精准识别微信四态与 QQ 五类真实拦截状态（含红页停止访问、`middle_type` 风险/未备案细分与复制访问限制）*

<p>
  <a href="https://wxcheck.it.com/" target="_blank">
    <img src="https://img.shields.io/badge/线上主站-wxcheck.it.com-2563EB?style=for-the-badge&logo=googlechrome&logoColor=white" alt="线上主站" />
  </a>
  <a href="https://wxcheck.xisb.cn/" target="_blank">
    <img src="https://img.shields.io/badge/备用入口-wxcheck.xisb.cn-0EA5E9?style=for-the-badge&logo=cloudflare&logoColor=white" alt="备用入口" />
  </a>
  <a href="https://suanju.github.io/wxcheck/" target="_blank">
    <img src="https://img.shields.io/badge/GitHub%20Pages-在线展示站-4F46E5?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages" />
  </a>
  <a href="./docs/API.md">
    <img src="https://img.shields.io/badge/OpenAPI-WeChat%20%2B%20QQ-10B981?style=for-the-badge&logo=openapiinitiative&logoColor=white" alt="OpenAPI" />
  </a>
  <a href="./docs/SDK.md">
    <img src="https://img.shields.io/badge/SDK-TS%20%7C%20Python%20%7C%20Go%20%7C%20PHP%20%7C%20Java-6366F1?style=for-the-badge" alt="多语言 SDK" />
  </a>
  <a href="https://github.com/suanju/wxcheck/stargazers">
    <img src="https://img.shields.io/github/stars/suanju/wxcheck?style=for-the-badge&color=F59E0B&label=Star" alt="GitHub Stars" />
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/Docs%20License-MIT-64748B?style=for-the-badge" alt="License" />
  </a>
</p>

<p>
  <strong>简体中文</strong> · <a href="./README_EN.md">English</a> ·
  <a href="https://suanju.github.io/wxcheck/" target="_blank">GitHub Pages 文档站</a> ·
  <a href="https://wxcheck.it.com/" target="_blank">在线体验</a> ·
  <a href="./docs/API.md">API 文档</a> ·
  <a href="./docs/SDK.md">多语言 SDK</a> ·
  <a href="./docs/USE_CASES.md">防封切流方案</a> ·
  <a href="./docs/FAQ.md">常见问题</a>
</p>

<br />

<a href="https://wxcheck.it.com/" target="_blank">
  <img src="./assets/og-cover.png" alt="微安腾讯域名检测 - 微信与 QQ 双平台实时链接风控检测与统一 OpenAPI" width="100%" />
</a>

</div>

---

> 🆕 **最新能力升级（QQ 红页硬拦截 & `middle_type` 语义细分 & 密钥用量查询）**：
> - **补齐 QQ 五类真实风控状态**：新增 **QQ 红页停止访问（`BLOCKED` · `/middlefraud` / `/middlescam.html` / `/pc.html` / `/middlec` / `/middled`）** 硬拦截识别，与微信统一共用 `PASS` / `BLOCKED` / `WARNING` / `COPY` 四级 `level`。
> - **新增独立语义字段 `middle_type`**：无需解析底层协议码，直接通过 `middle_type` 精准区分安全风险中间页（`RISK_TIP`）、未完成 ICP 备案提示（`ICP_UNFILED`）与复制打开限制（`COPY_ONLY`）。
> - **新增 `GET /v1/key/info` 接口**：随时查询当前 API Key 套餐模式、剩余额度、到期时间与近 7 日调用量（不消耗检测配额，过期或耗尽仍可查询）。

---

## 🌐 线上服务与文档入口

无需部署，打开浏览器即可免登录在线检测微信 / QQ / 双平台链接状态，或自助免费领取试用 API Key 快速接入业务系统：

| 入口类型 | 访问地址 | 功能说明 |
| :--- | :--- | :--- |
| **🏠 官方主站（推荐）** | **[https://wxcheck.it.com/](https://wxcheck.it.com/)** | 免登录微信 / QQ / 双平台并行在线检测、免费领 50 次试用 API Key、交互式 OpenAPI 与 5 语言 SDK |
| **🔄 备用域名** | **[https://wxcheck.xisb.cn/](https://wxcheck.xisb.cn/)** | 与主站同源同步，适用于主域名访问异常时的备用直达入口 |
| **📘 GitHub Pages 展示站** | **[https://suanju.github.io/wxcheck/](https://suanju.github.io/wxcheck/)** | 交互式双平台风控对照（含 QQ 五态）、OpenAPI/SDK 代码速查与场景方案静态文档站 |
| **🟢 微信风控展示** | [https://wxcheck.it.com/risk-showcase](https://wxcheck.it.com/risk-showcase) | 微信内置浏览器 `PASS` / `BLOCKED` / `WARNING` / `COPY` 四态拦截页对照与 JSON 映射 |
| **🔵 QQ风控展示（五态升级）** | [https://wxcheck.it.com/qq-risk-showcase](https://wxcheck.it.com/qq-risk-showcase) | QQ 客户端五类真实画面（正常直开 / 红页停止访问 / 风险中间页 / 未完成 ICP 备案提醒 / 复制访问限制）与 `middle_type` 对照 |
| **📖 微信风控指南** | [https://wxcheck.it.com/wechat-risk-guide](https://wxcheck.it.com/wechat-risk-guide) | 微信链接风控判定机制、6 大常见拦截诱因与企业级防护策略 |
| **⚡ 双平台防封 API 方案** | [https://wxcheck.it.com/wechat-domain-api](https://wxcheck.it.com/wechat-domain-api) | 微信与 QQ 多落地域名池定时批量巡检、短链网关自动切流与解封复检最佳实践 |
| **🛠️ 申诉解封攻略** | [https://wxcheck.it.com/wechat-link-appeal](https://wxcheck.it.com/wechat-link-appeal) | 「已停止访问该网页」合规自查清单、官方申诉流程与恢复复检 |
| **📣 多渠道外链防拦截** | [https://wxcheck.it.com/wechat-official-account-links](https://wxcheck.it.com/wechat-official-account-links) | 公众号推文、朋友圈海报、微信群/企微群发与第三方短链避坑实战 |
| **❓ 常见问题 FAQ** | [https://wxcheck.it.com/faq](https://wxcheck.it.com/faq) | 双平台原理差异、`middle_type` 与红页状态解释、共享配额退次、限流重试与申诉恢复高频问答 |
| **🗺️ 站点目录地图** | [https://wxcheck.it.com/sitemap](https://wxcheck.it.com/sitemap) | 全站公开专题索引、XML Sitemap（`/sitemap.xml`）与 AI 检索说明（`/llms.txt`） |

> 💡 **免费体验福利**：访问 [https://wxcheck.it.com/](https://wxcheck.it.com/) 不仅可直接免登录在线测试微信与 QQ 链接，还可以**一键免费自助领取 50 次试用 API Key**（无需注册、即领即用，同一密钥同时支持微信、QQ 与双平台联检）。

---

## ✨ 为什么选择微安腾讯域名检测？

在微信与 QQ 双生态中，一个网站即使在普通浏览器返回 `HTTP 200` 正常打开，在微信内置浏览器或 QQ 客户端内仍可能被展示**红标/红页「已停止访问该网页」**、**安全风险中间页**、**QQ 未完成 ICP 备案提示**或**「复制后使用浏览器访问」限制**——而且同一域名在微信与 QQ 的拦截判定往往相互独立。

**微安腾讯域名检测** 面向研发团队、私域运营与推广业务，提供高精度、低延迟、高可用的 **微信 + QQ 双平台链接风控实时监测服务**：

- **🎯 双平台真实协议裁决，100% 还原终端表现**：直连微信安全服务端裁决链与 QQ 零点击链接安全校验链路，统一输出标准化风控等级（`PASS` / `BLOCKED` / `WARNING` / `COPY`），告别失真的 HTTP 探测与脆弱的截图 OCR。
- **🧩 独立 `middle_type` 语义字段，零协议解析成本**：QQ 侧在统一四态 `level` 之外直接提供 `middle_type`（`RISK_TIP` / `ICP_UNFILED` / `COPY_ONLY`）与细分 `block_type`（`MIDDLE_FRAUD` / `MIDDLE_SCAM` / `BLOCKED` / `RISK_TIP` / `ICP_UNFILED` / `COPY`），业务侧无需解析底层协议码即可精准路由。
- **🔀 微信 + QQ 一键单查或并行联检**：`POST /v1/check` 与 `POST /v1/check/batch` 均支持可选 `platform` 参数——缺省 `"wechat"` 100% 向后兼容；传 `"qq"` 走 QQ 原生零点击协议；传 `["wechat", "qq"]` 一次请求并行返回双端明细与最高风险汇总。
- **💎 同一 API Key 共享配额，失败自动精确退次**：无需维护两套密钥或配额池。按 `URL 数 × 平台数` 原子扣减；若单条探测超时或某个平台临时异常，系统自动退还对应失败次数（响应头 `X-Quota-Remaining` 实时回滚），并支持 `GET /v1/key/info` 免计次查询余量与近 7 日用量。
- **⚡ 毫秒级极速响应 + QQ 原生批量加速**：零点击、不发消息、无 UI 干扰；微信侧内置 Singleflight 并发合并与短 TTL 缓存（未命中约 **200 ~ 450ms**，命中缓存亚毫秒级）；QQ 批量接口底层走原生批量 RPC，单批链接毫秒级返回。
- **📄 完整解析 `weixin110` 与 `c.pc.qq.com` 拦截详情**：
  - 微信侧异步解析 `weixin110.qq.com` 拦截页结构，输出 `title`、`desc`、`block_type` 与官方 `appeal` 申诉链接（文案拉取波动时优雅降级返 `HTTP 200` + `copy_status: "FETCH_FAILED"`）。
  - QQ 侧直接在响应与 `platform_meta` 中返回 `state`、`middle_type`、`block_type`、`jump_url`、`params`（含 `kind`、`subeviltype=2821`、`iscontinue=1` 等）与官方中文提示文案。
- **🔌 标准化 RESTful OpenAPI & 五语言零/轻依赖 SDK**：提供 `TypeScript (Node.js)`、`Python`、`Go`、`PHP`、`Java` 开箱即用客户端代码，5 分钟完成双平台接入。

---

## 🔍 双平台风控状态精准识别

### 1. 微信四大风控状态（`platform: "wechat"`，默认）

| 等级 (`level`) | 微信内实际表现 | 官方典型文案 (`title` / `desc`) | 业务影响与建议动作 |
| :---: | :--- | :--- | :--- |
| 🟢 **`PASS`** | **正常直开，无任何拦截** | 无拦截页（`copy_status: "NOT_APPLICABLE"`） | 正常放行，纳入常规周期巡检 |
| 🔴 **`BLOCKED`** | **红标拦截 · 已停止访问该网页** | `已停止访问该网页`<br>如：`网页包含游戏、互动测试内容…已停止访问。`（附 `block_type` 与 `appeal`） | **严重阻断！** 立即自动摘除域名、切换热备域名，并依据 `desc` 整改后通过 `appeal` 申诉 |
| 🟡 **`WARNING`** | **蓝标 / 灰标安全风险提示** | `将要访问第三方网页，请注意账号安全`<br>用户需手动点击「继续访问」 | **中高风险预警！** 跳出率升高且可能升级为红标，建议推送告警、补齐备案/HTTPS 并准备降权 |
| 🔵 **`COPY`** | **长按复制 · 限制微信内直开** | `如需浏览，请长按网址复制后使用浏览器访问` | **较高流失！** 常见于未备案域名、海外域或下载链，建议更换已备案合规落地页域名 |

> 交互式微信四态模拟页与 JSON 映射：[微信风控展示 →](https://wxcheck.it.com/risk-showcase)

### 2. QQ 五类真实风控状态（`platform: "qq"`，统一四级 `level` + 独立 `middle_type`）

QQ 检测与微信共用 **`PASS` / `BLOCKED` / `WARNING` / `COPY`** 四级标准 `level`，并通过独立语义字段 **`middle_type`**（`RISK_TIP` / `ICP_UNFILED` / `COPY_ONLY`）与 **`block_type`** 直接区分红页硬拦截、普通风险中间页、未完成 ICP 备案提示与复制限制，业务侧无需解析底层协议码：

| 状态分类 | `level` / `middle_type` | `block_type` 与典型分支 | QQ 端实际展示与官方文案 | 业务影响与建议动作 |
| :--- | :--- | :--- | :--- | :--- |
| 🟢 **正常放行** | `level: "PASS"`<br>`middle_type: null` | `state: "NO_TIP"`<br>无中间页跳转 | **正常直开，无任何拦截提示**（`copy_status: "NOT_APPLICABLE"`） | 正常放行，纳入双平台定时巡检池 |
| 🔴 **红页阻断（新增）** | `level: "BLOCKED"`<br>`middle_type: null` | `MIDDLE_FRAUD` / `MIDDLE_SCAM` / `BLOCKED`<br>`/middlefraud` `/middlescam.html` `/pc.html` `/middlec` `/middled` | **已停止访问该网页（无继续访问入口）**<br>`网页被多人举报涉嫌欺诈引流，可能存在资金损失或信息泄露等安全隐患，现已停止访问`（及恶意欺诈、不安全内容、禁止分享/下载） | **最高级阻断！** 转化归零，捕获后立即切流至热备健康域，排查整改后提交「申请恢复访问」 |
| 🟡 **安全风险提示** | `level: "WARNING"`<br>`middle_type: "RISK_TIP"` | `RISK_TIP`<br>`middlect.html?iscontinue=1` `/urlshare.html` `/middlea.html` | **将要访问 / 温馨提醒（保留「继续访问」）**<br>`无法确认该网页的安全性，请谨慎访问` / `据用户举报投诉，该网页可能含有诱导类风险` | **中高风险预警！** 跳出率升高，核查合规性与跳转链路并通过「申请恢复访问 / 站长申述」核验 |
| 🟠 **未备案提醒** | `level: "WARNING"`<br>`middle_type: "ICP_UNFILED"` | `ICP_UNFILED`<br>`subeviltype=2821` | **温馨提醒（未完成 ICP 备案）**<br>`该网站未完成ICP备案，无法确认其安全性，如要继续访问，请注意保护个人信息`（提供「终止访问 / 继续访问 / 站长申述」） | **信任折损！** 切换已完成工信部 ICP 备案的国内合规主域；刚通过备案可提交站长申述加速同步 |
| 🔵 **复制访问限制** | `level: "COPY"`<br>`middle_type: "COPY_ONLY"` | `COPY`<br>`/middlem.html` 无 `iscontinue=1` 的 `/middlect.html` `/middlej.html` | **禁止 QQ 内直开（隐藏继续访问按钮）**<br>`如需浏览，请使用浏览器访问` / `如需浏览，请复制后使用浏览器访问` | **较高流失！** 立即自动切流至健康备用域，排查裸 IP / 下载直链或跨站跳转后提交「申请恢复访问」 |

> 交互式 QQ 五态高保真模拟页与完整对照：[QQ风控展示 →](https://wxcheck.it.com/qq-risk-showcase)

### 3. 微信风控 vs QQ 风控核心差异速览

| 对比维度 | 微信风控（WeChat · `weixin110`） | QQ 风控（QQ NT · `c.pc.qq.com`） |
| :--- | :--- | :--- |
| **官方拦截页域名** | `weixin110.qq.com`（`newredirectconfirmcgi` 等） | `c.pc.qq.com`（`middlefraud` / `middlem.html` / `middlect.html` 等） |
| **核心识别字段** | `level` 四态 + `type`（`block`/`warn`/`copy`）+ `block_type` 违规编号 | 统一 `level` 四态 + 独立 `middle_type`（`RISK_TIP` / `ICP_UNFILED` / `COPY_ONLY`）+ `block_type` |
| **典型终端展示形态** | `PASS` 正常、`BLOCKED` 红标拦截、`WARNING` 蓝标提示、`COPY` 长按复制 | `PASS` 正常、`BLOCKED` 红页阻断、`WARNING` 风险/未备案中间页、`COPY` 复制浏览器打开 |
| **双端一致性** | 策略独立：微信正常时 QQ 仍可能触发红页阻断或未备案提醒 | 策略独立：涉诈/高危页易触发红页 `MIDDLE_FRAUD`，未备案域名易触发 `ICP_UNFILED` |
| **批量探测特征** | 并发池 + Singleflight 批内去重，默认单批 50 条 | 原生批量协议 RPC，单批百条 URL 毫秒级返回，极适合全量域名池巡检 |
| **统一接口调用** | `POST /v1/check`（`platform` 可省略，默认 `"wechat"`） | 同一密钥传 `"platform": "qq"` 或 `["wechat", "qq"]` 双端并行联检 |

---

## 📊 检测方案横向对比

| 评估维度 | 传统 HTTP 状态码检测 | 客户端模拟截图 / OCR | **微安腾讯域名检测（微信 + QQ 真实协议）** |
| :--- | :--- | :--- | :--- |
| **判定准确率** | 仅检测 HTTP 200/404，无法感知腾讯内部封禁 | 依赖客户端 UI 与文字识别，改版或弱网极易误判 | **直连微信与 QQ 服务端裁决链，双端五类形态精准识别** |
| **单次响应耗时** | 50 ~ 200ms（无风控结论） | 3,000 ~ 12,000ms（需渲染 WebView） | **约 150 ~ 450ms（命中短缓存亚毫秒级）** |
| **原因与申诉元数据** | 无法获取 | 文本易截断，无法提取 `block_type` / `middle_type` | **结构化完整输出 `level` / `middle_type` / `block_type` / `title` / `desc` / `appeal` / `platform_meta`** |
| **多平台与稳定性** | 无法区分微信与 QQ | 极低，需发消息/点窗口，干扰大且易崩溃 | **零点击不发消息，微信 + QQ 统一接口并行检测与自动退次** |

---

## 🚀 30 秒快速上手

### 方式一：浏览器免登录在线体验

直接访问 **[https://wxcheck.it.com/](https://wxcheck.it.com/)**，选择 **「微信（默认）」**、**「QQ」** 或 **「微信 + QQ 同时检测」**，输入任意 `http://` 或 `https://` 链接（或点击页面内置测试样本），即可实时查看风控等级、`middle_type` 细分标签、拦截页文案与完整 JSON 报文。

### 方式二：领取免费试用 API Key 并调用双平台 OpenAPI

1. 打开 **[https://wxcheck.it.com/](https://wxcheck.it.com/)**，点击首页 **「免费领取 50 次 API Key」** 按钮获取专属密钥（`wxg_...`）。
2. 使用同一个密钥即可分别检测微信、QQ，一次请求并行联检双平台，或随时通过 `/v1/key/info` 查询余量：

#### 示例 A：检测微信链接（默认，省略 `platform` 即可）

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

#### 示例 B：检测 QQ 链接（传入 `"platform": "qq"`）

```bash
curl -X POST "https://wxcheck.it.com/v1/check" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: wxg_your_api_key_here" \
  -d '{
    "url": "https://api.sanhaijing.top/",
    "platform": "qq",
    "timeout_ms": 10000
  }'
```

#### 示例 C：微信 + QQ 双平台并行联合检测（传入 `"platform": ["wechat", "qq"]`）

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

**多平台联合返回示例（`mode: "multi"`，任一平台异常自动退还对应 1 次配额）：**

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
        "data": {
          "platform": "wechat",
          "verdict": "PASS",
          "level": "PASS",
          "level_cn": "正常"
        }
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
          "desc": "该网站未完成ICP备案，无法确认其安全性，如要继续访问，请注意保护个人信息。",
          "platform_meta": {
            "state": "MIDDLE_PAGE",
            "middle_type": "ICP_UNFILED",
            "params": { "subeviltype": "2821" }
          }
        }
      }
    }
  }
}
```

### 开放接口一览

| 方法 | 端点 | 说明 |
| :---: | :--- | :--- |
| `POST` | `/v1/check` | 单条链接实时风控检测（支持 `platform`: `"wechat"` / `"qq"` / `["wechat","qq"]`，返回统一 `level` 与 QQ `middle_type`） |
| `POST` | `/v1/check/batch` | 批量链接并发检测（支持单平台或双平台数组；QQ 自动走原生批量 RPC，自动去重、严格保序、失败子任务自动退次） |
| `GET` | `/v1/status` | 查询服务与集群可用状态、支持平台清单（`supported_platforms`）及 `platforms.wechat` / `platforms.qq` 分平台健康摘要 |
| `GET` | `/v1/key/info` | 查询当前 API Key 套餐模式（包月限并发 / 按次限额）、剩余次数、到期时间与近 7 日调用量（不消耗检测配额） |

👉 查阅完整参数说明、QQ 五态响应样例、`middle_type` / `block_type` 字典、错误码与退次规则：**[docs/API.md](./docs/API.md)**  
👉 复制即用的 5 语言双平台 SDK（TypeScript / Python / Go / PHP / Java）：**[docs/SDK.md](./docs/SDK.md)**

---

## 🧭 典型应用场景与双平台防封自动切流

无论是私域投放、QQ 群/企微社群分发、短链网关还是企业官网合规守护，均可通过微安统一 OpenAPI 构建微信 + QQ 双端自动化风控闭环：

```mermaid
flowchart LR
    A["定时巡检 / 发版预检<br/>POST /v1/check/batch<br/>platform=['wechat','qq']"] --> B{"双平台风险判定<br/>level & middle_type"}
    B -- "双端 PASS 正常" --> C["保持微信与 QQ 分发<br/>记录健康巡检日志"]
    B -- "WARNING 提示<br/>RISK_TIP / ICP_UNFILED" --> D["发送企微 / 钉钉 / 飞书告警<br/>按受损平台降权或切换已备案域"]
    B -- "BLOCKED 红标/红页<br/>或 COPY 复制限制" --> E["no_cache=true 二次实时复核"]
    E -- "确认受限" --> F["短链 / 路由网关秒级摘流<br/>自动切换热备健康域名"]
    F --> G["提取 block_type & appeal / 站长申述整改<br/>定时低频复检直至恢复 PASS"]
```

- **发前双端合规预检**：公众号推文、企微群发、QQ 群/频道推广与活动 H5 上线前调用 `/v1/check`（`platform: ["wechat", "qq"]`），精准排查跨平台状态差异。
- **多落地域名池定时批量巡检**：每 1 ~ 3 分钟批量检测活跃投放域与短链入口，QQ 走原生批量 RPC 毫秒级返回。
- **短链网关分平台自动切流**：微信红标、QQ 红页阻断（`BLOCKED`）或复制限制（`COPY`）命中后穿透缓存二次复核，确认即按渠道切至热备健康域。
- **申诉解封自动追踪**：提交微信安全中心（`weixin110.qq.com`）或腾讯网址安全中心（QQ 申请恢复访问 / 站长申述）后定时传入 `no_cache: true` 复检，恢复第一时间通知上线。

👉 查看完整架构实践、QQ/微信分渠道避坑指南与申诉 SOP：**[docs/USE_CASES.md](./docs/USE_CASES.md)**

---

## 📚 仓库与 GitHub Pages 文档导航

| 资源 / 文档 | 内容说明 |
| :--- | :--- |
| **[GitHub Pages 交互展示站](https://suanju.github.io/wxcheck/)** | 在线浏览双平台风控对比（含 QQ 五态交互模拟）、OpenAPI/SDK 切换与场景速查（由 `.github/workflows/pages.yml` 自动部署） |
| **[README.md](./README.md)** | 项目总览、线上入口、双平台核心能力与快速开始（本文档） |
| **[README_EN.md](./README_EN.md)** | English Overview & Quick Start (WeChat & QQ Link Guard) |
| **[docs/API.md](./docs/API.md)** | 完整 RESTful OpenAPI 规范（微信四态 + QQ 五态、`middle_type` 字段字典、`/v1/key/info`、计次退还与限流头） |
| **[docs/SDK.md](./docs/SDK.md)** | TypeScript / Python / Go / PHP / Java 开箱即用双平台 SDK 与自动化巡检脚本 |
| **[docs/USE_CASES.md](./docs/USE_CASES.md)** | 落地域名自动切流、微信与 QQ 多渠道外链风控实践与申诉恢复 SOP |
| **[docs/FAQ.md](./docs/FAQ.md)** | 常见问题解答（微信四态、QQ 红页阻断与 `middle_type` 细分、共享配额退次与解封排查） |

---

## 🤝 商务合作与技术支持

- **免费在线体验与试用领 Key**：直接访问 [https://wxcheck.it.com/](https://wxcheck.it.com/)（备用：[https://wxcheck.xisb.cn/](https://wxcheck.xisb.cn/)）
- **更高配额 / 包月并发套餐 / 定制对接**：请访问 [https://wxcheck.it.com/](https://wxcheck.it.com/) 点击页面右下角 **「联系我们」** 查看最新官方联系方式或微信扫码咨询
- **API 问题反馈与功能建议**：欢迎在本仓库直接提交 [GitHub Issue](https://github.com/suanju/wxcheck/issues)

---

## ⚖️ 合规与免责声明

1. 本仓库为 **微安腾讯域名检测（WeChat & QQ Link Guard）** 线上服务的公开文档、GitHub Pages 展示页、接口规范与客户端 SDK 示例库。
2. 本服务仅面向合法合规企业及开发者用于**自有站点可用性监测、链接安全巡检、防误封运维告警与合规整改复检**，严禁用于任何违法违规、欺诈、诱导传播或破坏网络安全的场景。
3. 检测结果实时反映查询时刻的微信与 QQ 链路裁决状态，仅供参考与运维辅助决策；具体域名申诉与解封规则以微信官方网址安全中心（`weixin110.qq.com`）与腾讯网址安全中心（`urlsec.qq.com`）最终审核为准。

---

<div align="center">
  <sub>如果这个项目对你的业务有帮助，欢迎点亮右上角 ⭐ <strong>Star</strong> 支持！</sub>
</div>

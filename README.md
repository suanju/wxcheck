<div align="center">

<a href="https://wxcheck.it.com/" target="_blank">
  <img src="./assets/logo.svg" alt="微安微信域名检测 Logo" width="76" height="76" />
</a>

# 微安微信域名检测 · WeChat Link Guard (`wxcheck`)

**实时微信链接风控检测 · 微信风控展示 · 链接拦截查询与开放 OpenAPI 平台**

*基于微信底层真实协议裁决 · 零点击 · 不发消息 · 无截图/无 OCR · 毫秒级精准识别红标、蓝标与长按复制限制*

<p>
  <a href="https://wxcheck.it.com/" target="_blank">
    <img src="https://img.shields.io/badge/线上主站-wxcheck.it.com-2563EB?style=for-the-badge&logo=googlechrome&logoColor=white" alt="线上主站" />
  </a>
  <a href="https://wxcheck.xisb.cn/" target="_blank">
    <img src="https://img.shields.io/badge/备用入口-wxcheck.xisb.cn-0EA5E9?style=for-the-badge&logo=cloudflare&logoColor=white" alt="备用入口" />
  </a>
  <a href="./docs/API.md">
    <img src="https://img.shields.io/badge/OpenAPI-REST%20JSON-10B981?style=for-the-badge&logo=openapiinitiative&logoColor=white" alt="OpenAPI" />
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
  <a href="https://wxcheck.it.com/" target="_blank">在线体验</a> ·
  <a href="./docs/API.md">API 文档</a> ·
  <a href="./docs/SDK.md">多语言 SDK</a> ·
  <a href="./docs/USE_CASES.md">防封切流方案</a> ·
  <a href="./docs/FAQ.md">常见问题</a>
</p>

<br />

<a href="https://wxcheck.it.com/" target="_blank">
  <img src="./assets/og-cover.png" alt="微安微信域名检测 - 精准识别正常访问、红标拦截、蓝标提示与长按复制限制" width="100%" />
</a>

</div>

---

## 🌐 线上服务入口

无需部署，打开浏览器即可免登录在线检测，或自助免费领取试用 API Key 快速接入业务系统：

| 入口类型 | 访问地址 | 功能说明 |
| :--- | :--- | :--- |
| **🏠 官方主站（推荐）** | **[https://wxcheck.it.com/](https://wxcheck.it.com/)** | 免登录在线检测、免费领 50 次试用 API Key、交互式 OpenAPI 与多语言 SDK 文档 |
| **🔄 备用域名** | **[https://wxcheck.xisb.cn/](https://wxcheck.xisb.cn/)** | 与主站同源同步，适用于主域名访问异常时的备用直达入口 |
| **🎨 微信风控展示** | [https://wxcheck.it.com/risk-showcase](https://wxcheck.it.com/risk-showcase) | 四态微信内置浏览器拦截页直观对照与响应 JSON 字段映射 |
| **📖 微信风控指南** | [https://wxcheck.it.com/wechat-risk-guide](https://wxcheck.it.com/wechat-risk-guide) | 微信链接风控判定机制、6 大常见拦截诱因与企业级防护策略 |
| **⚡ 域名防封 API 方案** | [https://wxcheck.it.com/wechat-domain-api](https://wxcheck.it.com/wechat-domain-api) | 批量域名池巡检、短链网关自动切流与解封复检最佳实践 |
| **🛠️ 申诉解封攻略** | [https://wxcheck.it.com/wechat-link-appeal](https://wxcheck.it.com/wechat-link-appeal) | 「已停止访问该网页」合规自查清单、官方申诉流程与恢复复检 |
| **📣 多渠道外链防拦截** | [https://wxcheck.it.com/wechat-official-account-links](https://wxcheck.it.com/wechat-official-account-links) | 公众号推文、朋友圈海报、微信群/企微群发与第三方短链避坑实战 |
| **❓ 常见问题 FAQ** | [https://wxcheck.it.com/faq](https://wxcheck.it.com/faq) | 原理差异、状态码解释、限流重试与申诉恢复高频问答 |

> 💡 **免费体验福利**：访问 [https://wxcheck.it.com/](https://wxcheck.it.com/) 不仅可直接免登录在线测试链接，还可以**一键免费自助领取 50 次试用 API Key**（无需注册、即领即用，支持单条与批量接口联调）。

---

## ✨ 为什么选择微安微信域名检测？

在微信生态中，一个网站即使在外部浏览器返回 `HTTP 200` 正常打开，在微信内置浏览器里仍可能被直接展示**「已停止访问该网页」红标拦截**、**蓝标风险提示**或**「如需浏览，请长按网址复制后使用浏览器访问」限制**，导致投放转化瞬间归零。

**微安微信域名检测** 面向研发团队、私域运营与推广业务，提供高精度、低延迟、高可用的微信链接风控实时监测服务：

- **🎯 真实协议裁决，100% 还原微信判定**：直连微信安全服务端真实裁决链路，精准区分 `PASS` / `BLOCKED` / `WARNING` / `COPY` 四大状态，告别不准的 HTTP 探测与脆弱的截图 OCR。
- **⚡ 毫秒级极速响应，零 UI 干扰**：零点击、不发消息、不操作微信窗口；实测未命中缓存耗时约 **200 ~ 450ms**，命中短 TTL 缓存**亚毫秒级返回**。
- **📄 完整解析 `weixin110` 拦截详情**：命中风险时异步解析官方拦截页结构，输出 `title`（拦截标题）、`desc`（具体违规原因）、`block_type`（腾讯细分违规编号）及 `appeal`（官方申诉入口）。
- **📦 原生批量并发与 Singleflight 去重**：`POST /v1/check/batch` 单批支持最多 **50 条 URL**，自动批内并发去重、按输入下标严格保序返回，支持部分成功容错。
- **🛡️ 优雅降级与高可用架构**：核心裁决与文案抓取异步解耦——即便 `weixin110` 页面拉取短暂波动，接口仍稳定返回 `HTTP 200` 与核心裁决等级（标记 `copy_status: "FETCH_FAILED"`）；后端多节点分布式调度与健康熔断保障全天候可用。
- **🔌 标准化 RESTful OpenAPI & 五语言零/轻依赖 SDK**：提供 `TypeScript (Node.js)`、`Python`、`Go`、`PHP`、`Java` 开箱即用客户端代码，5 分钟完成业务系统集成。

---

## 🔍 微信四大风控状态精准识别

平台将微信内置浏览器的真实打开表现标准化为 4 种核心等级（`data.level`），便于程序自动告警、降权或切流：

| 等级 (`level`) | 微信内实际表现 | 官方典型文案 (`title` / `desc`) | 业务影响与建议动作 |
| :---: | :--- | :--- | :--- |
| 🟢 **`PASS`** | **正常直开，无任何拦截** | 无拦截页（`copy_status: "NOT_APPLICABLE"`） | 正常放行，纳入常规周期巡检 |
| 🔴 **`BLOCKED`** | **红标拦截 · 已停止访问该网页** | `已停止访问该网页`<br>如：`网页包含游戏、互动测试内容…已停止访问。`（附 `block_type` 与 `appeal`） | **严重阻断！** 立即自动摘除域名、切换热备域名，并依据 `desc` 整改后通过 `appeal` 申诉 |
| 🟡 **`WARNING`** | **蓝标 / 灰标安全风险提示** | `将要访问第三方网页，请注意账号安全`<br>用户需手动点击「继续访问」 | **中高风险预警！** 跳出率升高且可能升级为红标，建议推送告警、补齐备案/HTTPS 并准备降权 |
| 🔵 **`COPY`** | **长按复制 · 限制微信内直开** | `如需浏览，请长按网址复制后使用浏览器访问` | **较高流失！** 常见于未备案域名、海外域或下载链，建议更换已备案合规落地页域名 |

> 完整交互式模拟界面与全部 JSON 字段对照可在线查看：[微信风控展示页 →](https://wxcheck.it.com/risk-showcase)

---

## 📊 检测方案横向对比

| 评估维度 | 传统 HTTP 状态码检测 | 客户端模拟截图 / OCR | **微安微信域名检测（真实协议裁决）** |
| :--- | :--- | :--- | :--- |
| **判定准确率** | 仅检测 HTTP 200/404，无法感知微信内部封禁 | 依赖客户端 UI 与文字识别，改版或弱网易误判 | **直连微信服务端裁决链，精准识别四态** |
| **单次响应耗时** | 50 ~ 200ms（无风控结论） | 3,000 ~ 12,000ms（需渲染 WebView） | **200 ~ 450ms（命中短缓存亚毫秒级）** |
| **拦截原因与申诉链接** | 无法获取 | 文本易截断，难以提取 `block_type` 与 `appeal` | **结构化完整返回 `title` / `desc` / `block_type` / `appeal`** |
| **并发与稳定性** | 高（但无效） | 极低，需发消息/点窗口，干扰大且易崩溃 | **零点击不发消息，支持批量 50 条并发与多机水平扩容** |

---

## 🚀 30 秒快速上手

### 方式一：浏览器免登录在线体验

直接访问 **[https://wxcheck.it.com/](https://wxcheck.it.com/)**，输入任意 `http://` 或 `https://` 链接（或点击页面内置的正常/红标/复制测试样本），完成轻量人机验证即可实时查看风控等级、拦截页文案与完整 JSON 报文。

### 方式二：领取免费试用 API Key 并调用 OpenAPI

1. 打开 **[https://wxcheck.it.com/](https://wxcheck.it.com/)**，点击首页 **「免费领取 50 次 API Key」** 按钮获取专属密钥（`wxg_...`）。
2. 使用 `curl` 发起一次单条检测请求：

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

**返回示例（红标拦截 `BLOCKED`）：**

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
    "appeal": "https://weixin110.qq.com/security/url/newreadtemplate?t=verifywebmaster/index&...",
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

### 开放接口一览

| 方法 | 端点 | 说明 |
| :---: | :--- | :--- |
| `POST` | `/v1/check` | 单条链接实时风控检测（支持 `fetch_copy`、`timeout_ms`、`no_cache`） |
| `POST` | `/v1/check/batch` | 批量链接并发检测（默认最多 50 条/批，自动去重、严格保序、部分成功容错） |
| `GET` | `/v1/status` | 查询服务与集群可用状态、短缓存统计，便于接入侧健康巡检 |

👉 查阅完整参数说明、错误码与响应头文档：**[docs/API.md](./docs/API.md)**  
👉 复制即用的 5 语言 SDK（TypeScript / Python / Go / PHP / Java）：**[docs/SDK.md](./docs/SDK.md)**

---

## 🧭 典型应用场景与防封自动切流

无论是私域投放、短链分发还是企业官网合规守护，均可通过微安 API 构建自动化风控闭环：

```mermaid
flowchart LR
    A["定时巡检 / 发版预检<br/>POST /v1/check/batch"] --> B{"风控等级判定<br/>data.level"}
    B -- "PASS 正常" --> C["保持流量分发<br/>记录健康日志"]
    B -- "WARNING 蓝标预警" --> D["发送企微 / 钉钉 / 飞书告警<br/>域名降权观察"]
    B -- "BLOCKED / COPY" --> E["no_cache=true 二次实时复核"]
    E -- "确认受限" --> F["短链 / 路由网关秒级摘流<br/>自动切换热备健康域名"]
    F --> G["提取 desc & appeal 整改申诉<br/>定时低频复检直至恢复 PASS"]
```

- **发前合规预检**：公众号推文、企微群发与活动 H5 上线前自动调用 `/v1/check`，仅 `PASS` 允许发布。
- **多落地域名池巡检**：每 1 ~ 3 分钟批量检测全部活跃投放域与短链入口，异常秒级感知。
- **短链网关自动切流**：命中红标或长按复制后穿透缓存二次复核，确认即自动切至热备健康域名。
- **申诉解封自动追踪**：提交官方申诉后定时传入 `no_cache: true` 复检，解封第一时间通知业务恢复。

👉 查看完整架构实践与渠道避坑指南：**[docs/USE_CASES.md](./docs/USE_CASES.md)**

---

## 📚 仓库文档导航

| 文档 | 内容说明 |
| :--- | :--- |
| **[README.md](./README.md)** | 项目总览、线上入口、核心能力与快速开始（本文档） |
| **[README_EN.md](./README_EN.md)** | English Overview & Quick Start |
| **[docs/API.md](./docs/API.md)** | 完整 RESTful OpenAPI 规范、请求参数、全状态 JSON 响应、错误码与限流头说明 |
| **[docs/SDK.md](./docs/SDK.md)** | TypeScript (Node.js) / Python / Go / PHP / Java 开箱即用客户端代码与批量巡检脚本 |
| **[docs/USE_CASES.md](./docs/USE_CASES.md)** | 落地域名自动切流、多渠道外链风控实践与申诉恢复 SOP |
| **[docs/FAQ.md](./docs/FAQ.md)** | 常见问题解答（原理、状态区别、缓存穿透、限流处理与解封排查） |

---

## 🤝 商务合作与技术支持

- **免费在线体验与试用领 Key**：直接访问 [https://wxcheck.it.com/](https://wxcheck.it.com/)（备用：[https://wxcheck.xisb.cn/](https://wxcheck.xisb.cn/)）
- **更高配额 / 包月并发套餐 / 定制对接**：请访问 [https://wxcheck.it.com/](https://wxcheck.it.com/) 点击页面右下角 **「联系我们」** 查看最新官方联系方式或微信扫码咨询
- **API 问题反馈与功能建议**：欢迎在本仓库直接提交 [GitHub Issue](https://github.com/suanju/wxcheck/issues)

---

## ⚖️ 合规与免责声明

1. 本仓库为 **微安微信域名检测（WeChat Link Guard）** 线上服务的公开文档、接口说明与客户端 SDK 示例库。
2. 本服务仅面向合法合规企业及开发者用于**自有站点可用性监测、链接安全巡检、防误封运维告警与合规整改复检**，严禁用于任何违法违规、欺诈、诱导传播或破坏网络安全的场景。
3. 检测结果实时反映查询时刻的微信链路裁决状态，仅供参考与运维辅助决策；具体域名申诉与解封规则以微信官方网址安全中心（`weixin110.qq.com`）最终审核为准。

---

<div align="center">
  <sub>如果这个项目对你的业务有帮助，欢迎点亮右上角 ⭐ <strong>Star</strong> 支持！</sub>
</div>

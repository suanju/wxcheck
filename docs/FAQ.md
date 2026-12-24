# 常见问题解答（FAQ）

> 在线完整版问答页：[https://wxcheck.it.com/faq](https://wxcheck.it.com/faq)  
> 微信风控展示：[https://wxcheck.it.com/risk-showcase](https://wxcheck.it.com/risk-showcase) · QQ风控展示：[https://wxcheck.it.com/qq-risk-showcase](https://wxcheck.it.com/qq-risk-showcase)

---

### Q1：微安为什么升级为「微安腾讯域名检测」？原有微信接口需要改代码吗？
平台在原有微信链接风控检测能力基础上，全面新增了 **QQ 零点击链接风控检测** 与 **微信 + QQ 多平台并行联检**，因此正式升级为 **微安腾讯域名检测（WeChat & QQ Link Guard）**。  
**完全无需修改旧代码！** 所有 `/v1/check`、`/v1/check/batch` 请求在不传 `platform` 参数时仍默认检测微信（`"wechat"`），保持 100% 向后兼容；需要检测 QQ 或双平台并查时，只需增加 `"platform": "qq"` 或 `"platform": ["wechat", "qq"]` 即可。

---

### Q2：什么是微信与 QQ 链接风控检测？为什么常规 HTTP 监控查不出来？
微信内置浏览器与 QQ 客户端在打开外部 `http/https` 链接前，都会由各自的安全服务端进行实时风控裁决。即便网站在普通浏览器中返回 `HTTP 200` 一切正常，微信内仍可能展示红标「已停止访问该网页」、蓝标提示或长按复制限制；QQ 内仍可能跳转到 `c.pc.qq.com` 安全中间页提示举报风险、未完成 ICP 备案或强制复制打开。常规 HTTP 探活完全无法感知这一层裁决。

---

### Q3：微信的 `PASS`、`BLOCKED`、`WARNING`、`COPY` 四种状态有什么区别？
- **`PASS`（正常访问）**：微信内直接打开，无任何拦截或提示。
- **`BLOCKED`（红标拦截）**：微信直接停止访问（`已停止访问该网页`），用户无法继续打开目标页，转化率归零。
- **`WARNING`（蓝标风险提示）**：弹出中间风险警示页，用户必须手动点击「继续访问」才能进入，跳出率显著升高且常为红标前兆。
- **`COPY`（长按复制限制）**：禁止在微信内置浏览器打开，引导用户长按复制网址后切换到手机系统浏览器访问。

你可以在 [微信风控展示页](https://wxcheck.it.com/risk-showcase) 直观对比四种界面效果与 JSON 字段结构。

---

### Q4：QQ 检测返回的 `code2=11`、`code2=15` 与 `subeviltype=2821` 分别代表什么？
在 QQ 真实链接安全裁决协议中（详见 `data.platform_meta`）：
- **`code1=0, code2=11`（`state="NO_TIP"`）**：无任何拦截中间页，QQ 内可直接打开，平台统一归一化为 **`PASS`（正常）**。
- **`code1=0, code2=15`（`state="MIDDLE_PAGE"`）**：触发 `c.pc.qq.com` 安全中心中间页，平台按路径与参数细分为：
  - `middlem.html`（无 2821）→ **`WARNING`**：用户举报/诱导类风险温馨提醒（提供「继续访问」与「站长申述」）。
  - `middlem.html?subeviltype=2821` → **`WARNING`**：**未完成 ICP 备案提醒**（提示「该网站未完成ICP备案，无法确认其安全性」）。
  - `middlect.html?iscontinue=1` → **`WARNING`**：安全未知中转确认页（保留「继续访问」按钮）。
  - `middlect.html`（无 `iscontinue=1`）→ **`COPY`**：强制复制浏览器访问限制（不提供继续访问按钮，需「申请恢复访问」）。

你可以在 [QQ风控展示页](https://wxcheck.it.com/qq-risk-showcase) 完整预览四种 QQ 界面与协议参数对照。

---

### Q5：同一个域名在微信和 QQ 的风控结果会一样吗？可以一次同时检测吗？
**不一定相同，经常出现一端放行、另一端受限的情况。** 例如很多未备案域名或新后缀域名在微信可能暂时正常，但在 QQ 会立刻触发 `subeviltype=2821` 未备案警示页；或者微信已红标封禁而 QQ 仅提示风险。  
调用 `POST /v1/check` 或 `POST /v1/check/batch` 时只需传入 `"platform": ["wechat", "qq"]`，即可在一次请求中并行获取双端真实裁决与最高风险汇总（`summary.highest_level`）。

---

### Q6：同一个 API Key 可以同时检测微信和 QQ 吗？计次和失败退次怎么算？
**可以，完全共享同一套 API Key 与配额池！**
- **计次规则**：单平台按 1 次/URL 扣减；多平台数组按 `URL 数量 × 平台数量` 预扣（例如 1 条 URL 同时测微信 + QQ 预扣 2 次）。
- **失败自动退还**：无论是单平台探测超时/节点离线，还是多平台或批量请求中某一条/某一个平台异常，系统都会**自动精确退还失败部分的预扣次数**，并在响应头 `X-Quota-Remaining` 中实时体现。

---

### Q7：检测过程会发送微信/QQ 消息、模拟点击或使用截图 OCR 吗？
**不会。** 平台在微信与 QQ 双端均采用零点击、不发消息、不操作 UI、无截图/无 OCR 的底层协议探测架构，仅获取官方安全服务端对目标 URL 的实时裁决结果，兼具毫秒级低延迟、高准确率与零 UI 干扰。

---

### Q8：命中拦截时能否获取具体的拦截原因和官方申诉入口？
**可以。**
- **微信侧**：当 `fetch_copy` 为 `true`（默认开启）时，平台通过独立异步连接池抓取并解析 `weixin110.qq.com`，结构化返回 `title`、`desc`、`block_type` 与官方 `appeal` 申诉链接；即便上游文案拉取短暂波动，仍优雅降级返 `HTTP 200`（标明 `copy_status: "FETCH_FAILED"`）。
- **QQ 侧**：协议响应直接自带 `platform_meta`（`jump_url`、`params`、`copy`），零额外请求即可返回官方中文提示文案、按钮与「站长申述 / 申请恢复访问」信息。

---

### Q9：如何免费试用？不需要注册也能体验吗？
可以！访问 **[https://wxcheck.it.com/](https://wxcheck.it.com/)** 即可：
1. **免登录在线检测**：直接在首页切换 **微信 / QQ / 微信 + QQ 同时检测**，测试任意 `http(s)` 链接或快捷样本。
2. **一键领取免费试用 API Key**：无需注册账号，点击 **「免费领取 50 次 API Key」** 即可获得立即可用的密钥，同时支持微信、QQ 单条与批量接口联调。

---

### Q10：批量检测一次最多支持多少条链接？返回顺序会乱吗？
`POST /v1/check/batch` 默认单次最多支持 **50 条 URL**（免费试用 Key 默认单批 20 条；QQ 底层自动走原生批量 RPC，响应极快）。服务端会自动对批内重复 URL 执行 Singleflight 去重，并按输入数组下标 `index` **严格保序**返回结果。单条 URL 格式错误或单平台波动不会导致整批失败，且失败子任务自动退还额度。

---

### Q11：短缓存会影响申诉解封后的实时复检吗？触发 `429` 限流怎么办？
- **穿透缓存实时复检**：中心短 TTL 缓存按平台隔离并仅保留数十秒；整改、切流二次复核或申诉解封复检时，只需在请求体中传入 `"no_cache": true` 即可强制执行实时协议探测。
- **限流与扩容**：命中每分钟限流（`RATE_LIMITED`）或并发限制（`CONCURRENCY_LIMITED`）时，响应体会提供 `error.retryAfterMs`，按该毫秒数退避重试即可；同时可通过响应头 `X-RateLimit-*` / `X-Quota-*` / `X-Concurrency-*` 实时监控余量。如需更高配额、包月并发或定制对接，请访问 **[https://wxcheck.it.com/](https://wxcheck.it.com/)** 点击右下角 **「联系我们」** 咨询。

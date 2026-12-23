# tinyfish-mcp

## [1.2.1](https://github.com/CaoMeiYouRen/tinyfish-mcp/compare/v1.2.0...v1.2.1) (2026-12-23)


### 🐛 Bug 修复

* **ci:** 将 Node 最低版本基线提升至 22.18.0 ([94e7e16](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/94e7e16))

# [1.2.0](https://github.com/CaoMeiYouRen/tinyfish-mcp/compare/v1.1.5...v1.2.0) (2026-12-23)


### ✨ 新功能

* **deps:** 升级 Hono 5 与工具链并适配 Bun/Node 运行时 ([171e8cb](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/171e8cb))

## [1.1.5](https://github.com/CaoMeiYouRen/tinyfish-mcp/compare/v1.1.4...v1.1.5) (2026-12-21)


### 🐛 Bug 修复

* **deps:** 升级 tar、glob、minimatch 修复安全告警 ([203017a](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/203017a))

## [1.1.4](https://github.com/CaoMeiYouRen/tinyfish-mcp/compare/v1.1.3...v1.1.4) (2026-12-02)


### 🐛 Bug 修复

* **auth:** 鉴权开启但未配置 token 时拒绝请求 ([f9c8654](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/f9c8654))
* **error:** 生产环境隐藏内部错误详情 ([30851ea](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/30851ea))
* **http:** 校验 MCP 请求来源并收紧 CORS ([175dfbc](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/175dfbc))
* **rate-limit:** 使用可信 IP 并限制存储增长 ([7d11a8b](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/7d11a8b))
* **rate-limit:** 取 X-Forwarded-For 最后一段 ([3256636](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/3256636))
* **schemas:** 拦截 IPv4-mapped IPv6 地址 ([2c57837](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/2c57837))
* **schemas:** 限制抓取 URL 与搜索输入 ([90778db](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/90778db))
* **security:** 停止在开发模式输出环境变量 ([ffb5cae](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/ffb5cae))

## [1.1.3](https://github.com/CaoMeiYouRen/tinyfish-mcp/compare/v1.1.2...v1.1.3) (2026-06-21)


### 🐛 Bug 修复

* **deps:** add overrides for high-severity transitive deps ([5f53fb2](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/5f53fb2)), closes [hi#severity](https://github.com/hi/issues/severity)

## [1.1.1](https://github.com/CaoMeiYouRen/tinyfish-mcp/compare/v1.1.0...v1.1.1) (2026-05-31)


### 🐛 Bug 修复

* **docker:** 构建阶段复制 pnpm-workspace.yaml 替代空的 .npmrc ([df08738](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/df08738))
* **security:** 升级依赖修复安全漏洞 ([e68b2e7](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/e68b2e7))

# [1.1.0](https://github.com/CaoMeiYouRen/tinyfish-mcp/compare/v1.0.6...v1.1.0) (2026-05-19)


### ✨ 新功能

* **search:** 添加低质域名过滤功能 ([21f41a6](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/21f41a6))

## [1.0.6](https://github.com/CaoMeiYouRen/tinyfish-mcp/compare/v1.0.5...v1.0.6) (2026-05-17)


### 🐛 Bug 修复

* **http:** 简化服务器创建逻辑 ([0078a0f](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/0078a0f))

## [1.0.5](https://github.com/CaoMeiYouRen/tinyfish-mcp/compare/v1.0.4...v1.0.5) (2026-05-17)


### 🐛 Bug 修复

* **http:** 重构获取服务器逻辑 ([cdf9347](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/cdf9347))

## [1.0.4](https://github.com/CaoMeiYouRen/tinyfish-mcp/compare/v1.0.3...v1.0.4) (2026-05-17)


### 🐛 Bug 修复

* **docker:** 修正启动命令指向正确的服务器文件 ([1826e85](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/1826e85))

## [1.0.3](https://github.com/CaoMeiYouRen/tinyfish-mcp/compare/v1.0.2...v1.0.3) (2026-05-17)


### 🐛 Bug 修复

* **env:** 优化环境变量加载逻辑 ([5498f1d](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/5498f1d))

## [1.0.2](https://github.com/CaoMeiYouRen/tinyfish-mcp/compare/v1.0.1...v1.0.2) (2026-05-17)


### 🐛 Bug 修复

* **handler:** 支持可选的 API 密钥参数 ([6723689](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/6723689))

## [1.0.1](https://github.com/CaoMeiYouRen/tinyfish-mcp/compare/v1.0.0...v1.0.1) (2026-05-17)


### 🐛 Bug 修复

* **package:** 更新描述和关键词，调整导出配置 ([5adbf0c](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/5adbf0c))


### 📦 代码重构

* **middlewares:** 将环境变量配置改为运行时动态获取 ([8efdec1](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/8efdec1))

# 1.0.0 (2026-05-17)


### ✨ 新功能

* 添加 TinyFish 适配器和中间件功能 ([dcf3a35](https://github.com/CaoMeiYouRen/tinyfish-mcp/commit/dcf3a35))

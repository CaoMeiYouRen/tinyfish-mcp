# 依赖安全与豁免记录

本文档记录依赖安全告警的修复结果、暂缓项及复核条件。复核时请重新运行 `pnpm audit --registry=https://registry.npmjs.org` 并核对 Dependabot 告警状态。

## 2026-12-21 告警修复

以下开放告警已在 `pnpm-workspace.yaml` 的 `overrides` 中升级传递依赖修复，`pnpm-lock.yaml` 仅保留对应版本变化：

| 包 | 告警范围 | 修复版本 | 告警数量 | 依赖链说明 |
|---|---|---|---|---|
| `tar` | `< 8.0.0` / `< 8.0.2` | `8.1.10` | 17 high + 1 medium | 仅 dev/optional 链：`vercel` → `@vercel/nft` → `@mapbox/node-pre-gyp` |
| `glob` | `<= 14.0.5` | `14.0.6` | 2 medium | dev 链：`rimraf`、`@vercel/nft`、`commitizen` 等 |
| `minimatch` | `<= 11.0.7` / `< 11.0.1` | `11.0.19` | 2 medium | dev 链：`eslint`、`@vercel/nft` 等 |

### 配套补丁与开发环境说明

- `patches/commitizen@4.3.2.patch`：`glob@14` 的 CommonJS 导出不再提供 `default`，补丁将 `commitizen` 配置加载处的 `_glob.default.sync` 兼容为 `(_glob.default || _glob).sync`。待 `commitizen` 升级到不再依赖 `glob@7` 的版本后可移除该补丁。无 staged 文件时 `pnpm run commit -- --help` 退出码为 1（提示 `No files added to staging!`）是 commitizen 的既有行为，不是本次补丁回归。
- 开发工具链中的 `tar@8.1.10` 要求 Node.js `>=22`；该依赖只在 `vercel` 相关的 dev/optional 链中。自 2026-12-23 工具链升级起，项目 `engines.node` 已提升至 `>=22.18.0`，CI 测试与 Docker 构建使用 Node.js `22.18.0`，Release 工作流使用 Node.js `26.13.0`（满足 `semantic-release 26` 与 `semantic-release-cmyr-config` 的引擎要求）。
- 残余风险：`@mapbox/node-pre-gyp@2.0.3` 仍声明 `tar: ^7.4.0`，其代码使用 tar 7 的回调/参数签名，与 `tar@8.1.10` 的 API 存在兼容性风险。目前 `pnpm exec vercel --version` 已验证通过，但 `node-pre-gyp` CLI 与 `vercel dev` 相关路径尚未完整验证；生产运行时不受影响。升级 `vercel` / `@mapbox/node-pre-gyp` 或使用这些开发路径前需复核并按需补丁或升级。

## 暂缓项（dev/optional 链，不随包发布）

截至 2026-12-21，`pnpm audit --registry=https://registry.npmjs.org` 仍报告 7 项（3 high + 4 moderate），全部来自 `vercel@68.0.0` 的 dev/optional 依赖链，对应 Dependabot 告警状态为 `auto_dismissed`，由仓库确认暂缓。生产依赖及构建产物不包含这些受影响版本。

| 包 | GHSA | 级别 | 暂缓原因 | 复核条件 |
|---|---|---|---|---|
| `path-to-regexp` | GHSA-9wv6-86v2-598j、GHSA-j3q9-mxjg-w52f、GHSA-27v5-c462-wpq7 | 2 high + 1 moderate | 仅 `vercel` CLI 内部依赖；跨主版本覆盖会破坏 CLI 路由行为 | 升级 `vercel` / `@vercel/*` 后复验；若进入生产依赖链立即修复 |
| `zod` | GHSA-mrhx-c7xc-m3w5 | high | 仅 `@vercel/cli-config@0.3.1` dev 链使用 `zod@4.1.11`；项目生产依赖使用的 `zod@4.6.7` 不受影响 | 升级 `vercel` 后复验 |
| `ajv` | GHSA-2g4f-4pwh-qvx6 | moderate | 仅 `@vercel/static-config` dev 链使用 `ajv@8.6.3`；仅在启用 `$data` 选项时触发 | 升级 `vercel` 后复验 |
| `semver` | GHSA-rfgr-cjwv-66j6 | moderate × 2 | 仅 `@vercel/fun`（`semver@7.5.4`）与 `@vercel/redwood`（`semver@6.3.1`）dev 链使用 | 升级 `vercel` 后复验 |

上述告警将在推送后由 Dependabot 重新扫描确认；本次修复未改动运行时依赖与发布流程。

## 2026-12-23 Hono 5 工具链升级说明

- Node.js 最低基线为 `22.18.0`：`tsdown@0.23.x` 要求 `^22.18.0 || ^24.11.0 || >=26.0.0`，且 Node.js 22.18+ 原生支持加载 TypeScript 配置文件；在 22.13 下缺少可选的 `unrun` 依赖会导致构建失败。
- `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` 仅豁免 `hono@5.0.5` 与 `@hono/bun@1.0.3`（2026-12-22 发布，处于升级窗口内、不足 pnpm 默认 24 小时最小发布年龄）。两者为官方包且锁文件固定精确版本与 integrity，发布满 7 天后复核移除，不扩展到包名通配或其他版本。
- `@modelcontextprotocol/sdk@1.32.2` 仍声明依赖 `hono ^4.11.4`，因此 lockfile 保留嵌套 `hono@4.13.23` 作为其传递依赖；本服务自身使用 `hono@5.0.5`，并通过 `WebStandardStreamableHTTPServerTransport` 处理 `/mcp`。待上游 SDK 支持 Hono 5 后再移除残留，不使用 override 强制其使用 Hono 5。

## 2026-12-31 js-yaml 与 ws 安全告警修复

以下 HIGH 告警已在 `pnpm-workspace.yaml` 的 `overrides` 中升级传递依赖修复（均为 dev 链，源码无直接 import）：

| 包 | 修复前 | 修复后 | 覆盖公告 | 依赖链说明 |
|---|---|---|---|---|
| `js-yaml` | `4.3.2` | `4.3.3` | GHSA-2xrw-5p2q-h55j / CVE-2026-162278 | dev 链：`vercel` → `@vercel/python-analysis`、`commitlint`/`semantic-release` → `cosmiconfig` |
| `ws` | `8.23.1` | `8.23.4` | GHSA-rx28-c24h-x234、GHSA-w7p6-25gg-jppr、GHSA-25qv-j4h4-x525、GHSA-8862-65x6-997w | dev 链：`wrangler` → `miniflare`、`vercel` → `sandbox` |

复核命令：`pnpm why js-yaml`、`pnpm why ws`、`pnpm audit --registry=https://registry.npmjs.org`。

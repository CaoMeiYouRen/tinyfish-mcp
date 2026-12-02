import type { Context } from 'hono'
import type { Next } from 'hono/types'
import { env } from 'hono/adapter'
import { parseCsvEnv } from '../env'

/**
 * 保护 /mcp 免受浏览器跨站调用与 DNS rebinding：
 * - 原生 MCP 客户端通常不带 Origin，放行
 * - 带 Origin 的请求必须命中 CORS_ORIGINS
 * - 配置 MCP_ALLOWED_HOSTS 后，Host 头也必须命中白名单
 */
export async function originMiddleware(c: Context, next: Next) {
    const allowedHosts = parseCsvEnv(env(c).MCP_ALLOWED_HOSTS)
    if (allowedHosts.length > 0) {
        const host = c.req.header('host')
        if (!host || !allowedHosts.includes(host)) {
            return c.json({ error: 'Host not allowed' }, 403)
        }
    }

    const origin = c.req.header('origin')
    if (!origin) {
        return next()
    }

    const allowedOrigins = parseCsvEnv(env(c).CORS_ORIGINS)
        .filter((item) => item !== '*')

    if (!allowedOrigins.includes(origin)) {
        return c.json({ error: 'Origin not allowed' }, 403)
    }

    return next()
}

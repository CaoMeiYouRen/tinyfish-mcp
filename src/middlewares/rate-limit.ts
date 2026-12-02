import type { Context } from 'hono'
import type { Next } from 'hono/types'
import { env } from 'hono/adapter'
import { IS_CLOUDFLARE_WORKERS } from '../env'

interface RateLimitEntry {
    count: number
    resetAt: number
}

const store = new Map<string, RateLimitEntry>()

// 防止伪造大量不同 key 导致 Map 无限增长。
const MAX_ENTRIES = 10_000
const SWEEP_INTERVAL = 256
let requestsSinceSweep = 0

interface NodeBindings {
    incoming?: {
        socket?: {
            remoteAddress?: string
        }
    }
}

function hashKey(value: string): string {
    // FNV-1a，仅用于压缩存储 key 长度，不用于安全摘要。
    let hash = 2166136261
    for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i)
        hash = Math.imul(hash, 16777619)
    }
    return (hash >>> 0).toString(36)
}

function getClientIp(c: Context): string {
    if (IS_CLOUDFLARE_WORKERS) {
        const cfIp = c.req.header('cf-connecting-ip')
        if (cfIp) {
            return cfIp
        }
    }

    // 反向代理必须覆盖 X-Real-IP / X-Forwarded-For，不能保留客户端自带值。
    if (env(c).TRUST_PROXY === 'true') {
        const realIp = c.req.header('x-real-ip')
        if (realIp) {
            return realIp
        }
        const forwardedFor = c.req.header('x-forwarded-for')
        // 取最后一段：代理追加场景下，客户端自带的伪造值通常在最左侧。
        const lastIp = forwardedFor?.split(',').at(-1)?.trim()
        if (lastIp) {
            return lastIp
        }
    }

    const bindings = c.env as NodeBindings | undefined
    return bindings?.incoming?.socket?.remoteAddress || 'unknown'
}

function getKey(c: Context): string {
    // 不使用 Authorization 作为 key：未认证请求可以任意伪造该头。
    return `ip:${hashKey(getClientIp(c))}`
}

function sweepStore(now: number) {
    for (const [key, entry] of store) {
        if (now > entry.resetAt) {
            store.delete(key)
        }
    }

    if (store.size <= MAX_ENTRIES) {
        return
    }

    // Map 按插入顺序迭代，优先移除最早的条目。
    const excess = store.size - MAX_ENTRIES
    let removed = 0
    for (const key of store.keys()) {
        store.delete(key)
        removed++
        if (removed >= excess) {
            break
        }
    }
}

export function resetRateLimitStore() {
    store.clear()
    requestsSinceSweep = 0
}

export async function rateLimitMiddleware(c: Context, next: Next) {
    const rateLimitEnabled = env(c).RATE_LIMIT_ENABLED !== 'false'
    if (!rateLimitEnabled) {
        return next()
    }

    const rateLimitWindow = parseInt(env(c).RATE_LIMIT_WINDOW || '60000') || 60000
    const rateLimitMax = parseInt(env(c).RATE_LIMIT_MAX || '30') || 30

    const key = getKey(c)
    const now = Date.now()

    let entry = store.get(key)
    if (!entry || now > entry.resetAt) {
        entry = { count: 0, resetAt: now + rateLimitWindow }
        store.set(key, entry)
    }

    entry.count++

    requestsSinceSweep++
    if (requestsSinceSweep >= SWEEP_INTERVAL || store.size > MAX_ENTRIES) {
        requestsSinceSweep = 0
        sweepStore(now)
    }

    if (entry.count > rateLimitMax) {
        const retryAfter = Math.ceil((entry.resetAt - now) / 1000)
        return c.json(
            { error: 'Rate limit exceeded' },
            429,
            { 'Retry-After': String(retryAfter) },
        )
    }

    return next()
}

import type { Context } from 'hono'
import type { Next } from 'hono/types'
import { env } from 'hono/adapter'

function constantTimeEqual(left: string, right: string): boolean {
    const encoder = new TextEncoder()
    const leftBytes = encoder.encode(left)
    const rightBytes = encoder.encode(right)

    if (leftBytes.length !== rightBytes.length) {
        return false
    }

    let diff = 0
    for (let i = 0; i < leftBytes.length; i++) {
        diff |= leftBytes[i] ^ rightBytes[i]
    }
    return diff === 0
}

export async function authMiddleware(c: Context, next: Next) {
    const authEnabled = env(c).AUTH_ENABLED !== 'false'
    if (!authEnabled) {
        return next()
    }

    const authToken = env(c).AUTH_TOKEN || ''
    const authTokens = env(c).AUTH_TOKENS
        ? env(c).AUTH_TOKENS.split(',').map((t) => t.trim()).filter(Boolean)
        : []

    const validTokens = [authToken, ...authTokens].filter(Boolean)

    if (validTokens.length === 0) {
        return c.json({
            error: 'Authentication is enabled but no token is configured. Set AUTH_TOKEN or AUTH_TOKENS, or explicitly set AUTH_ENABLED=false.',
        }, 503)
    }

    const authHeader = c.req.header('Authorization')
    if (!authHeader) {
        return c.json({ error: 'Missing Authorization header' }, 401)
    }

    const token = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : authHeader

    if (!validTokens.some((validToken) => constantTimeEqual(validToken, token))) {
        return c.json({ error: 'Invalid token' }, 401)
    }

    return next()
}

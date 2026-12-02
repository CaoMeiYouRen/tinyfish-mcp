import { describe, it, expect, beforeEach } from 'vitest'
import { Hono } from 'hono'
import { rateLimitMiddleware, resetRateLimitStore } from '../../src/middlewares/rate-limit'

function createApp() {
    const app = new Hono()
    app.use('*', rateLimitMiddleware)
    app.get('/api', (c) => c.json({ ok: true }))
    return app
}

describe('rateLimitMiddleware', () => {
    beforeEach(() => {
        delete process.env.RATE_LIMIT_ENABLED
        delete process.env.RATE_LIMIT_MAX
        delete process.env.RATE_LIMIT_WINDOW
        delete process.env.TRUST_PROXY
        resetRateLimitStore()
    })

    it('should skip rate limit when disabled', async () => {
        process.env.RATE_LIMIT_ENABLED = 'false'
        const app = createApp()
        for (let i = 0; i < 10; i++) {
            const res = await app.request('/api')
            expect(res.status).toBe(200)
        }
    })

    it('should allow requests within the limit', async () => {
        process.env.RATE_LIMIT_ENABLED = 'true'
        process.env.RATE_LIMIT_MAX = '3'
        const app = createApp()
        for (let i = 0; i < 3; i++) {
            const res = await app.request('/api')
            expect(res.status).toBe(200)
        }
    })

    it('should return 429 when limit exceeded', async () => {
        process.env.RATE_LIMIT_ENABLED = 'true'
        process.env.RATE_LIMIT_MAX = '2'
        const app = createApp()

        await app.request('/api')
        await app.request('/api')
        const res = await app.request('/api')
        expect(res.status).toBe(429)
    })

    it('should not be bypassed by rotating X-Forwarded-For when proxy is untrusted', async () => {
        process.env.RATE_LIMIT_ENABLED = 'true'
        process.env.RATE_LIMIT_MAX = '1'
        const app = createApp()

        const first = await app.request('/api', {
            headers: { 'X-Forwarded-For': '1.1.1.1' },
        })
        expect(first.status).toBe(200)

        const second = await app.request('/api', {
            headers: { 'X-Forwarded-For': '2.2.2.2' },
        })
        expect(second.status).toBe(429)
    })

    it('should not be bypassed by rotating Authorization', async () => {
        process.env.RATE_LIMIT_ENABLED = 'true'
        process.env.RATE_LIMIT_MAX = '1'
        const app = createApp()

        const first = await app.request('/api', {
            headers: { Authorization: 'Bearer fake-1' },
        })
        expect(first.status).toBe(200)

        const second = await app.request('/api', {
            headers: { Authorization: 'Bearer fake-2' },
        })
        expect(second.status).toBe(429)
    })

    it('should use X-Real-IP when proxy is trusted', async () => {
        process.env.RATE_LIMIT_ENABLED = 'true'
        process.env.RATE_LIMIT_MAX = '1'
        process.env.TRUST_PROXY = 'true'
        const app = createApp()

        const first = await app.request('/api', {
            headers: { 'X-Real-IP': '1.1.1.1' },
        })
        expect(first.status).toBe(200)

        const second = await app.request('/api', {
            headers: { 'X-Real-IP': '2.2.2.2' },
        })
        expect(second.status).toBe(200)

        const third = await app.request('/api', {
            headers: { 'X-Real-IP': '1.1.1.1' },
        })
        expect(third.status).toBe(429)
    })

    it('should use the last X-Forwarded-For entry when proxy is trusted', async () => {
        process.env.RATE_LIMIT_ENABLED = 'true'
        process.env.RATE_LIMIT_MAX = '1'
        process.env.TRUST_PROXY = 'true'
        const app = createApp()

        const first = await app.request('/api', {
            headers: { 'X-Forwarded-For': '1.1.1.1, 9.9.9.9' },
        })
        expect(first.status).toBe(200)

        const second = await app.request('/api', {
            headers: { 'X-Forwarded-For': '2.2.2.2, 9.9.9.9' },
        })
        expect(second.status).toBe(429)
    })
})

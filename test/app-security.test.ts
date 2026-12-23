import { beforeEach, describe, expect, it } from 'vitest'
import app from '../src/app'

function mcpRequest(headers: Record<string, string> = {}) {
    return app.request('/mcp', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json, text/event-stream',
            ...headers,
        },
        body: JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method: 'tools/list',
            params: {},
        }),
    })
}

describe('/mcp security', () => {
    beforeEach(() => {
        delete process.env.AUTH_ENABLED
        delete process.env.AUTH_TOKEN
        delete process.env.AUTH_TOKENS
        delete process.env.CORS_ORIGINS
        delete process.env.MCP_ALLOWED_HOSTS
        process.env.TINYFISH_API_KEY = 'test-key'
        process.env.RATE_LIMIT_ENABLED = 'false'
    })

    it('should fail closed when auth is enabled but no token is configured', async () => {
        const res = await mcpRequest()
        expect(res.status).toBe(503)
    })

    it('should reject browser origins that are not configured', async () => {
        process.env.AUTH_TOKEN = 'secret'
        const res = await mcpRequest({
            Authorization: 'Bearer secret',
            Origin: 'https://evil.example',
        })
        expect(res.status).toBe(403)
    })

    it('should allow configured origins and set CORS headers', async () => {
        process.env.AUTH_TOKEN = 'secret'
        process.env.CORS_ORIGINS = 'http://localhost:6274'
        const res = await mcpRequest({
            Authorization: 'Bearer secret',
            Origin: 'http://localhost:6274',
        })
        expect(res.status).toBe(200)
        expect(res.headers.get('access-control-allow-origin')).toBe('http://localhost:6274')
    })

    it('should expose MCP tools through the Hono 5 /mcp route', async () => {
        process.env.AUTH_ENABLED = 'false'
        const res = await mcpRequest()
        const body = await res.text()

        expect(res.status).toBe(200)
        expect(body).toContain('"name":"search"')
        expect(body).toContain('"name":"fetch"')
    })

    it('should allow native clients without an Origin header', async () => {
        process.env.AUTH_TOKEN = 'secret'
        const res = await mcpRequest({
            Authorization: 'Bearer secret',
        })
        expect(res.status).toBe(200)
    })

    it('should enforce the configured MCP host allowlist', async () => {
        process.env.AUTH_TOKEN = 'secret'
        process.env.MCP_ALLOWED_HOSTS = 'mcp.example.com'

        const rejected = await mcpRequest({
            Authorization: 'Bearer secret',
            Host: 'evil.example',
        })
        expect(rejected.status).toBe(403)

        const accepted = await mcpRequest({
            Authorization: 'Bearer secret',
            Host: 'mcp.example.com',
        })
        expect(accepted.status).toBe(200)
    })
})

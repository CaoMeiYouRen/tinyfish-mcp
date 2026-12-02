import { describe, expect, it } from 'vitest'
import { Hono } from 'hono'
import { errorhandler } from '../../src/middlewares/error'

describe('errorhandler', () => {
    it('should not expose internal error details outside development', async () => {
        const app = new Hono()
        app.onError(errorhandler)
        app.get('/boom', () => {
            throw new Error('secret internal detail')
        })

        const res = await app.request('/boom')
        const body = await res.json() as { message: string }

        expect(res.status).toBe(500)
        expect(body.message).toBe('Internal Server Error')
        expect(body.message).not.toContain('secret internal detail')
    })
})

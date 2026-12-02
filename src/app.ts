import { Hono } from 'hono'
import { timeout } from 'hono/timeout'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import { showRoutes } from 'hono/dev'
import { env } from 'hono/adapter'
import { bodyLimit } from 'hono/body-limit'
import { requestId } from 'hono/request-id'
import { __DEV__, parseCsvEnv } from './env'
import { loggerMiddleware } from './middlewares/logger'
import { errorhandler, notFoundHandler } from './middlewares/error'
import { authMiddleware } from './middlewares/auth'
import { originMiddleware } from './middlewares/origin'
import { rateLimitMiddleware } from './middlewares/rate-limit'
import { mcpHttpHandler } from './transports/http'
import { Bindings } from './types'
import routes from './routes'

const app = new Hono<{ Bindings: Bindings }>()

app.use(requestId())
app.use((c, next) => {
    const BENCHMARKS_TEST = env(c).BENCHMARKS_TEST
    if (BENCHMARKS_TEST === 'true') {
        return next()
    }
    return loggerMiddleware(c, next)
})
app.use((c, next) => {
    const TIMEOUT = parseInt(env(c).TIMEOUT) || 60000
    return timeout(TIMEOUT)(c, next)
})
app.use((c, next) => {
    const MAX_BODY_SIZE = parseInt(env(c).MAX_BODY_SIZE) || 4 * 1024 * 1024 // 默认 4MB
    return bodyLimit({ maxSize: MAX_BODY_SIZE })(c, next)
})

app.use((c, next) => {
    // 默认不发送 CORS 头；只有显式配置 CORS_ORIGINS 才允许浏览器跨域访问。
    const origins = parseCsvEnv(env(c).CORS_ORIGINS)
        .filter((origin) => origin !== '*')
    if (origins.length === 0) {
        return next()
    }
    return cors({ origin: origins })(c, next)
})
app.use(secureHeaders())

app.onError(errorhandler)
app.notFound(notFoundHandler)

app.all('/', (c) => c.json({
    message: 'Hello Hono!',
}))

// app.all('/runtime', (c) => c.json({
//     runtime: getRuntimeKey(),
//     nodeVersion: process?.version,
//     requestId: c.get('requestId'),
//     versions: __DEV__ ? process?.versions : undefined,
// }))

app.route('/', routes)

app.all('/mcp', originMiddleware, rateLimitMiddleware, authMiddleware, (c) => mcpHttpHandler(c))

if (__DEV__) {
    showRoutes(app, {
        verbose: true,
    })
}

if (process.env.BENCHMARKS_TEST === 'true') { // 如果是性能测试，等待 30 秒后退出
    setTimeout(() => {
        process.exit(0)
    }, 20000)
}

export default app

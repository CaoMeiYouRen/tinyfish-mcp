import { serve } from '@hono/node-server'
import { PORT } from './env'
import app from './app'
import logger from './middlewares/logger'

serve({
    fetch: app.fetch,
    port: PORT,
    hostname: process.env.HOST || undefined,
})

logger.info(`tinyfish-mcp HTTP server started at http://localhost:${PORT}`)

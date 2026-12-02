import { Context } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { ErrorHandler, NotFoundHandler } from 'hono/types'
import type { ContentfulStatusCode, StatusCode } from 'hono/utils/http-status'
import { __DEV__ } from '@/env'
import logger from '@/middlewares/logger'

type RequestIdContext = Context<{ Variables: { requestId: string } }>

export const errorhandler: ErrorHandler = (error: Error, c: Context) => {
    const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
    let status: StatusCode = 500
    let message = 'Internal Server Error'

    if (error instanceof HTTPException) {
        status = error.getResponse().status as StatusCode
        if (status < 500) {
            message = error.message || message
        }
    } else if (__DEV__) {
        message = error instanceof Error && error.stack ? error.stack : detail
    }

    const requestId = (c as RequestIdContext).get('requestId')
    const method = c.req.method
    const requestPath = c.req.path
    logger.error(`Error in ${method} ${requestPath}${requestId ? ` [${requestId}]` : ''}: \n${detail}`)
    return c.json({
        status,
        message,
        ...(requestId ? { requestId } : {}),
    }, status as ContentfulStatusCode)
}

export const notFoundHandler: NotFoundHandler = (c: Context) => {
    const method = c.req.method
    const requestPath = c.req.path
    const message = `Cannot ${method} ${requestPath}`
    logger.warn(message)
    return c.json({
        status: 404,
        message,
    }, 404)
}

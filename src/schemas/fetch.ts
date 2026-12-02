import { z } from 'zod'

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:'])

const PRIVATE_IPV4_PATTERNS = [
    /^0\./,
    /^10\./,
    /^127\./,
    /^169\.254\./,
    /^172\.(?:1[6-9]|2\d|3[01])\./,
    /^192\.168\./,
    /^100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
]

function normalizeHostname(hostname: string): string {
    return hostname.toLowerCase().replace(/^\[|\]$/g, '')
}

function isPrivateHostname(hostname: string): boolean {
    if (
        hostname === 'localhost'
        || hostname.endsWith('.localhost')
        || hostname === 'metadata.google.internal'
    ) {
        return true
    }

    if (PRIVATE_IPV4_PATTERNS.some((pattern) => pattern.test(hostname))) {
        return true
    }

    // 回环、未指定、唯一本地地址（fc00::/7）与链路本地地址（fe80::/10）。
    return hostname === '::1'
        || hostname === '::'
        || /^(?:fc|fd)[0-9a-f]{2}:/i.test(hostname)
        || /^fe[89ab][0-9a-f]:/i.test(hostname)
}

function isAllowedFetchUrl(value: string): boolean {
    try {
        const url = new URL(value)
        if (!ALLOWED_PROTOCOLS.has(url.protocol)) {
            return false
        }
        return !isPrivateHostname(normalizeHostname(url.hostname))
    } catch {
        return false
    }
}

const FetchUrlSchema = z.url().refine(isAllowedFetchUrl, {
    error: 'Only public http(s) URLs are supported',
})

export const FetchParamsSchema = z.object({
    urls: z.array(FetchUrlSchema).min(1).max(10),
    format: z.enum(['markdown', 'html', 'json']).optional(),
    links: z.boolean().optional(),
    imageLinks: z.boolean().optional(),
})

export type FetchParamsInput = z.infer<typeof FetchParamsSchema>

const BATCHEXECUTE_EVENT = "retrofit:batchexecute-captured"
const TARGET_PATH = "/batchexecute"
const FLAG = "__retrofitBatchInterceptorInstalled"

export interface CapturedBatchExecute {
    url: string
    rpcids?: string
    sourcePath?: string
    fsid?: string
    bl?: string
    reqid?: string
    rt?: string
    at?: string
    fReq?: string
    capturedAt: number
}

function toObject(params: URLSearchParams): Record<string, string> {
    const obj: Record<string, string> = {}
    params.forEach((value, key) => { obj[key] = value })
    return obj
}

function buildCaptured(url: string, rawBody: unknown): CapturedBatchExecute {
    const parsed = new URL(url, window.location.origin)
    const params = toObject(parsed.searchParams)

    let bodyParams: Record<string, string> = {}
    if (rawBody) {
        const bodyStr = rawBody instanceof URLSearchParams ? rawBody.toString() : String(rawBody)
        bodyParams = toObject(new URLSearchParams(bodyStr))
    }

    return {
        url: parsed.origin + parsed.pathname,
        rpcids: params.rpcids,
        sourcePath: params["source-path"],
        fsid: params["f.sid"],
        bl: params.bl,
        reqid: params._reqid,
        rt: params.rt,
        at: bodyParams.at,
        fReq: bodyParams["f.req"],
        capturedAt: Date.now(),
    }
}

function dispatchCapture(url: string, rawBody: unknown) {
    const detail = buildCaptured(url, rawBody)
    console.debug("[retrofit] batchexecute captured:", detail.rpcids, detail)
    window.dispatchEvent(new CustomEvent(BATCHEXECUTE_EVENT, { detail }))
}

export function installBatchExecuteInterceptor() {
    if((window as any)[FLAG]) return
    (window as any)[FLAG] = true

    // --- fetch ---
    const originalFetch = window.fetch
    window.fetch = function (input: RequestInfo | URL, init?: RequestInit) {
        try {
            const urlStr = input instanceof URL ? input.href : (input instanceof Request ? input.url : String(input))
            if (urlStr.includes(TARGET_PATH)) {
                dispatchCapture(urlStr, init?.body)
            }
        } catch (err) {
            console.debug("[retrofit] fetch capture failed:", err)
        }
        return originalFetch.apply(this, arguments as any)
    }

    // --- XMLHttpRequest fallback ---
    const OriginalXHR = window.XMLHttpRequest
    const originalOpen = OriginalXHR.prototype.open
    const originalSend = OriginalXHR.prototype.send

    const xhrUrls = new WeakMap<XMLHttpRequest, string>()

    OriginalXHR.prototype.open = function (this: XMLHttpRequest, method: string, url: string | URL, ...rest: any[]) {
        const urlStr = url instanceof URL ? url.href : String(url)
        xhrUrls.set(this, urlStr)

        return (originalOpen as any).apply(this, [method, url, ...rest])
    }

    OriginalXHR.prototype.send = function (this: XMLHttpRequest, body?: Document | XMLHttpRequestBodyInit | null) {
        try {
            const urlStr = xhrUrls.get(this)
            if (urlStr && urlStr.includes(TARGET_PATH)) {
                dispatchCapture(urlStr, body)
            }
        } catch (err) {
            console.debug("[retrofit] XHR capture failed:", err)
        }
        return originalSend.call(this, body as any)
    }

    console.debug("[retrofit] batchexecute interceptor installed (fetch + XHR)")
}

export { BATCHEXECUTE_EVENT }
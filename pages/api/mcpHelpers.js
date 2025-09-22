import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
})

let serverInitialization

const ensureServer = async ({ name, version, onInit }) => {
    if (serverInitialization) return serverInitialization
    const server = new McpServer({
        name,
        version,
    })
    if (onInit) {
        onInit(server)
    }
    serverInitialization = server
        .connect(transport)
        .then(() => server)
        .catch((error) => {
            serverInitialization = undefined
            throw error
        })
    return serverInitialization
}

const applyCors = ({
    origin = true,
    methods = '*',
    allowedHeaders = '*',
    allowCredentials = false,
} = {}) => {
    return (req, res, next) => {
        const requestOrigin = origin === true ? req.headers.origin ?? '*' : origin
        const requestHeaders = req.headers['access-control-request-headers']

        res.setHeader('Access-Control-Allow-Origin', requestOrigin)
        res.setHeader('Vary', 'Origin')
        res.setHeader(
            'Access-Control-Allow-Methods',
            methods === '*'
                ? 'GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS'
                : methods
        )
        res.setHeader(
            'Access-Control-Allow-Headers',
            requestHeaders ?? allowedHeaders
        )
        if (allowCredentials) {
            res.setHeader('Access-Control-Allow-Credentials', 'true')
        }

        next()
    }
}

const corsMiddleware = applyCors({
    origin: true,
    methods: '*',
    allowedHeaders: 'Authorization, Origin, Content-Type, Accept, *',
    allowCredentials: false,
})

const runMiddleware = (req, res, fn) =>
    new Promise((resolve, reject) => {
        fn(req, res, (result) => {
            if (result instanceof Error) {
                reject(result)
                return
            }
            resolve(result)
        })
    })

const methodNotAllowed = (req, res) => {
    console.log(`Received ${req.method} MCP request`)
    res.status(405).json({
        jsonrpc: '2.0',
        error: {
            code: -32000,
            message: 'Method not allowed.',
        },
        id: null,
    })
}

const handleOptions = (req, res) => {
    if (req.method !== 'OPTIONS') return false
    res.status(204).end()
    return true
}

const ensurePost = (req, res) => {
    if (req.method === 'POST') return true
    methodNotAllowed(req, res)
    return false
}

export const createMcpHandler = (params) => async (req, res) => {
    await runMiddleware(req, res, corsMiddleware)
    if (handleOptions(req, res)) return
    if (!ensurePost(req, res)) return

    await ensureServer(params)
    console.log('Received MCP request:', req.body)

    try {
        await transport.handleRequest(req, res, req.body)
    } catch (error) {
        console.error('Error handling MCP request:', error)
        if (!res.headersSent) {
            res.status(500).json({
                jsonrpc: '2.0',
                error: {
                    code: -32603,
                    message: 'Internal server error',
                },
                id: null,
            })
        }
    }
}

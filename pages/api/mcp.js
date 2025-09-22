import { createMcpHandler } from './mcpHelpers'

export const config = {
    api: {
        bodyParser: {
            sizeLimit: '1mb',
        },
    },
}

const initMcpServer = (server) => {
    server.tool(
        'get-dummy',
        'Get dummy data',
        {},
        async ({}) => ({
            content: [
                {
                    type: 'text',
                    text: 'DUMMY!',
                },
            ],
        })
    )
}

const handler = createMcpHandler({ name: 'test', version: '1.0.2', onInit: initMcpServer })

export default handler

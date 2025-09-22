const nextConfig = {
    transpilePackages: ["@modelcontextprotocol/sdk"],
    async rewrites() {
        return [
            {
                source: "/mcp",
                destination: "/api/mcp",
            },
        ]
    },
}
export default nextConfig;

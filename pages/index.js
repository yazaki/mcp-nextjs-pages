export default function Home() {
  return (
    <main style={{ fontFamily: 'sans-serif', margin: '4rem auto', maxWidth: 680 }}>
      <h1>Next.js MCP Server Demo</h1>
      <p>
        This project exposes a minimal <abbr title="Model Context Protocol">MCP</abbr> server
        via the legacy Next.js <code>pages</code> router. Use <code>/api/mcp</code> to send
        JSON-RPC requests.
      </p>
    </main>
  );
}

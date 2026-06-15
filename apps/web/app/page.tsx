export default function Home() {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: "2rem", maxWidth: 640 }}>
      <h1>Vibe Kanban</h1>
      <p>The API is mounted at <code>/api</code>. The frontend UI is coming in a later stage.</p>
      <ul>
        <li><a href="/api/ui">Swagger UI</a></li>
        <li><a href="/openapi.json">OpenAPI spec</a></li>
        <li><a href="/api/health">Health check</a></li>
      </ul>
    </main>
  );
}

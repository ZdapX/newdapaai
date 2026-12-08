export async function GET() {
  return Response.json({
    online: true,
    transport: 'streamable-http (stateless)',
    toolCount: 5,
    storage: 'browser localStorage',
  })
}

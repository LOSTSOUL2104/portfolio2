const MAX_BODY_BYTES = 16 * 1024
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get('content-length') ?? 0)
  if (contentLength > MAX_BODY_BYTES) {
    return Response.json({ error: 'Request is too large.' }, { status: 413 })
  }

  const raw = await request.text()
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
    return Response.json({ error: 'Request is too large.' }, { status: 413 })
  }

  let body: { name?: unknown; email?: unknown; message?: unknown } | null = null
  try {
    const parsed: unknown = JSON.parse(raw)
    body = parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as { name?: unknown; email?: unknown; message?: unknown })
      : null
  } catch {
    body = null
  }

  if (typeof body?.email !== 'string' || !EMAIL_RE.test(body.email)) {
    return Response.json({ error: 'Enter a valid email address.' }, { status: 400 })
  }
  if (typeof body.message !== 'string' || !body.message.trim() || body.message.length > 2000) {
    return Response.json({ error: 'Write a few words about the project.' }, { status: 400 })
  }

  // Forward to your inbox with an email API (key in Vercel Environment
  // Variables) or store in a database; for now it validates and acknowledges.
  return Response.json({ ok: true, demo: true })
}

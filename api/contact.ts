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

  const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 120) : ''
  if (typeof body?.email !== 'string' || !EMAIL_RE.test(body.email)) {
    return Response.json({ error: 'Enter a valid email address.' }, { status: 400 })
  }
  if (typeof body.message !== 'string' || !body.message.trim() || body.message.length > 2000) {
    return Response.json({ error: 'Write a few words about the project.' }, { status: 400 })
  }

  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}
  const apiKey = env.RESEND_API_KEY
  if (!apiKey) {
    return Response.json({ ok: true, demo: true })
  }

  const toEmail = env.CONTACT_TO_EMAIL || 'godinvoker0221@gmail.com'
  const fromEmail = env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>'

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: body.email,
      subject: `Portfolio inquiry from ${name || body.email}`,
      text: `Name: ${name || 'Not provided'}\nEmail: ${body.email}\n\n${body.message.trim()}`,
    }),
  })

  if (!res.ok) {
    console.error('Resend API error:', res.status)
    return Response.json({ error: 'Could not send message right now. Please email directly.' }, { status: 502 })
  }

  return Response.json({ ok: true, demo: false })
}

import {
  checkContactRateLimit,
  clientIp,
  validateContactBody,
} from '@/lib/contact'

export const runtime = 'nodejs'

type WebhookBody = {
  source: string
  name: string
  email: string
  company: string
  message: string
  receivedAt: string
  ip: string
}

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status })
}

export async function POST(request: Request) {
  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return json(400, { ok: false, error: 'Invalid request.' })
  }

  const parsed = validateContactBody(raw)
  if (!parsed.ok) {
    return json(parsed.status, { ok: false, error: parsed.error })
  }

  const ip = clientIp(request)
  if (!checkContactRateLimit(ip)) {
    return json(429, { ok: false, error: 'Too many messages. Please try again later.' })
  }

  const { name, email, company, message } = parsed.data
  const receivedAt = new Date().toISOString()
  const payload: WebhookBody = {
    source: 'christianjwallace.com/contact',
    name,
    email,
    company,
    message,
    receivedAt,
    ip,
  }

  // Server-side log of the message. Never log CONTACT_WEBHOOK_KEY or Authorization.
  console.info('[contact]', {
    source: payload.source,
    name: payload.name,
    email: payload.email,
    company: payload.company,
    message: payload.message,
    receivedAt: payload.receivedAt,
    ip: payload.ip,
  })

  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim()
  const webhookKey = process.env.CONTACT_WEBHOOK_KEY?.trim()

  if (!webhookUrl || !webhookKey) {
    console.warn(
      '[contact] CONTACT_WEBHOOK_URL or CONTACT_WEBHOOK_KEY is not set; message logged only.',
    )
    return json(200, { ok: true })
  }

  try {
    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${webhookKey}`,
      },
      body: JSON.stringify(payload),
    })

    if (!upstream.ok) {
      console.error('[contact] webhook failed', { status: upstream.status })
      return json(502, { ok: false, error: 'Could not send the message. Please try again.' })
    }
  } catch (error) {
    console.error('[contact] webhook error', error instanceof Error ? error.message : 'unknown')
    return json(502, { ok: false, error: 'Could not send the message. Please try again.' })
  }

  return json(200, { ok: true })
}

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { POST } from '@/app/api/contact/route'
import {
  COMPANY_MAX_LENGTH,
  MIN_SUBMIT_MS,
  RATE_LIMIT_MAX,
  checkContactRateLimit,
  resetContactRateLimit,
  validateContactBody,
} from '@/lib/contact'

function body(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    company: '',
    message: 'Hello from the portfolio.',
    website: '',
    startedAt: Date.now() - MIN_SUBMIT_MS - 50,
    ...overrides,
  }
}

function request(payload: unknown, ip = '203.0.113.10') {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': ip,
    },
    body: JSON.stringify(payload),
  })
}

describe('validateContactBody', () => {
  it('accepts a valid payload', () => {
    const result = validateContactBody(body({ company: 'Analytical Engines' }))
    expect(result).toMatchObject({
      ok: true,
      data: { company: 'Analytical Engines' },
    })
  })

  it('rejects missing fields', () => {
    expect(validateContactBody(body({ name: '' })).ok).toBe(false)
    expect(validateContactBody(body({ email: 'not-an-email' })).ok).toBe(false)
    expect(validateContactBody(body({ message: '   ' })).ok).toBe(false)
  })

  it('rejects a filled website honeypot', () => {
    const result = validateContactBody(body({ website: 'https://spam.example' }))
    expect(result).toMatchObject({ ok: false, status: 400 })
  })

  it('rejects an oversized company value', () => {
    const result = validateContactBody(body({ company: 'A'.repeat(COMPANY_MAX_LENGTH + 1) }))
    expect(result).toMatchObject({ ok: false, status: 400 })
  })

  it('rejects submissions sent too quickly', () => {
    const result = validateContactBody(body({ startedAt: Date.now() }))
    expect(result).toMatchObject({ ok: false, status: 400 })
  })
})

describe('checkContactRateLimit', () => {
  beforeEach(() => {
    resetContactRateLimit()
  })

  it('allows up to five hits per hour, then blocks', () => {
    const ip = '198.51.100.4'
    for (let i = 0; i < RATE_LIMIT_MAX; i += 1) {
      expect(checkContactRateLimit(ip)).toBe(true)
    }
    expect(checkContactRateLimit(ip)).toBe(false)
  })
})

describe('POST /api/contact', () => {
  beforeEach(() => {
    resetContactRateLimit()
    vi.stubGlobal('fetch', vi.fn())
    delete process.env.CONTACT_WEBHOOK_URL
    delete process.env.CONTACT_WEBHOOK_KEY
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('returns 400 for invalid JSON', async () => {
    const req = new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{',
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('returns 400 for a website honeypot fill', async () => {
    const res = await POST(request(body({ website: 'spam' })))
    expect(res.status).toBe(400)
    await expect(res.json()).resolves.toMatchObject({ ok: false })
  })

  it('returns 400 when startedAt is too recent', async () => {
    const res = await POST(request(body({ startedAt: Date.now() })))
    expect(res.status).toBe(400)
  })

  it('returns 429 after the rate limit', async () => {
    process.env.CONTACT_WEBHOOK_URL = 'https://hooks.example.test/contact'
    process.env.CONTACT_WEBHOOK_KEY = 'secret-test-key'
    vi.mocked(fetch).mockResolvedValue(new Response('ok', { status: 200 }))

    for (let i = 0; i < RATE_LIMIT_MAX; i += 1) {
      const res = await POST(request(body(), '203.0.113.50'))
      expect(res.status).toBe(200)
    }
    const blocked = await POST(request(body(), '203.0.113.50'))
    expect(blocked.status).toBe(429)
  })

  it('logs and returns 503 when webhook env is missing', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const info = vi.spyOn(console, 'info').mockImplementation(() => {})
    const res = await POST(request(body()))
    expect(res.status).toBe(503)
    await expect(res.json()).resolves.toEqual({
      ok: false,
      error: "That didn't go through. Please copy my email above and write to me directly.",
    })
    expect(fetch).not.toHaveBeenCalled()
    expect(info).toHaveBeenCalled()
    expect(warn).toHaveBeenCalled()
    const logged = JSON.stringify(info.mock.calls)
    expect(logged).not.toContain('CONTACT_WEBHOOK_KEY')
    expect(logged).not.toMatch(/Bearer\s+\S+/)
  })

  it('posts name, email, company, and message with a bearer token', async () => {
    process.env.CONTACT_WEBHOOK_URL = 'https://hooks.example.test/contact'
    process.env.CONTACT_WEBHOOK_KEY = 'secret-test-key'
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockResolvedValue(new Response('ok', { status: 200 }))

    const res = await POST(
      request(body({ name: 'Grace', company: 'USNO' })),
    )
    expect(res.status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://hooks.example.test/contact')
    expect(init.method).toBe('POST')
    expect(init.headers).toMatchObject({
      'content-type': 'application/json',
      authorization: 'Bearer secret-test-key',
    })
    const sent = JSON.parse(String(init.body)) as Record<string, unknown>
    expect(sent).toMatchObject({
      source: 'christianjwallace.com/contact',
      name: 'Grace',
      email: 'ada@example.com',
      company: 'USNO',
      message: 'Hello from the portfolio.',
      ip: '203.0.113.10',
    })
    expect(typeof sent.receivedAt).toBe('string')
    expect(sent).not.toHaveProperty('website')
  })

  it('keeps company as an empty string when blank', async () => {
    process.env.CONTACT_WEBHOOK_URL = 'https://hooks.example.test/contact'
    process.env.CONTACT_WEBHOOK_KEY = 'secret-test-key'
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockResolvedValue(new Response('ok', { status: 200 }))

    await POST(request(body({ company: '   ' })))
    const sent = JSON.parse(String((fetchMock.mock.calls[0] as [string, RequestInit])[1].body))
    expect(sent.company).toBe('')
  })

  it('returns 503 when the webhook fails', async () => {
    process.env.CONTACT_WEBHOOK_URL = 'https://hooks.example.test/contact'
    process.env.CONTACT_WEBHOOK_KEY = 'secret-test-key'
    vi.mocked(fetch).mockResolvedValue(new Response('nope', { status: 500 }))
    vi.spyOn(console, 'error').mockImplementation(() => {})

    const res = await POST(request(body()))
    expect(res.status).toBe(503)
    const payload = await res.json()
    expect(payload).toEqual({
      ok: false,
      error: "That didn't go through. Please copy my email above and write to me directly.",
    })
    expect(JSON.stringify(payload)).not.toContain('secret-test-key')
  })
})

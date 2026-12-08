export {
  COMPANY_MAX_LENGTH,
  MIN_SUBMIT_MS,
  RATE_LIMIT_MAX,
  RATE_LIMIT_WINDOW_MS,
} from '@/lib/contact-constants'

import {
  COMPANY_MAX_LENGTH,
  MIN_SUBMIT_MS,
  RATE_LIMIT_MAX,
  RATE_LIMIT_WINDOW_MS,
} from '@/lib/contact-constants'

export type ContactPayload = {
  name: string
  email: string
  message: string
  company: string
  startedAt: number
}

export type ContactValidation =
  | { ok: true; data: ContactPayload }
  | { ok: false; status: number; error: string }

const hitsByIp = new Map<string, number[]>()

/** Test helper — clears the in-memory rate-limit bucket. */
export function resetContactRateLimit() {
  hitsByIp.clear()
}

export function checkContactRateLimit(ip: string, now = Date.now()): boolean {
  const cutoff = now - RATE_LIMIT_WINDOW_MS
  const recent = (hitsByIp.get(ip) ?? []).filter((stamp) => stamp > cutoff)
  if (recent.length >= RATE_LIMIT_MAX) {
    hitsByIp.set(ip, recent)
    return false
  }
  recent.push(now)
  hitsByIp.set(ip, recent)
  return true
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

export function validateContactBody(body: unknown, now = Date.now()): ContactValidation {
  if (!isRecord(body)) {
    return { ok: false, status: 400, error: 'Invalid request.' }
  }

  const website = typeof body.website === 'string' ? body.website.trim() : ''
  if (website) {
    return { ok: false, status: 400, error: 'Unable to send message.' }
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''
  const company = typeof body.company === 'string' ? body.company.trim() : ''
  const startedAt = typeof body.startedAt === 'number' ? body.startedAt : Number.NaN

  if (!name) return { ok: false, status: 400, error: 'Please add your name.' }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return { ok: false, status: 400, error: 'Please enter a valid email.' }
  }
  if (!message) return { ok: false, status: 400, error: 'Please add a message.' }
  if (company.length > COMPANY_MAX_LENGTH) {
    return { ok: false, status: 400, error: 'Company name is too long.' }
  }
  if (!Number.isFinite(startedAt)) {
    return { ok: false, status: 400, error: 'Unable to send message.' }
  }
  if (now - startedAt < MIN_SUBMIT_MS) {
    return { ok: false, status: 400, error: 'Please wait a moment and try again.' }
  }

  return { ok: true, data: { name, email, message, company, startedAt } }
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  const realIp = request.headers.get('x-real-ip')?.trim()
  if (realIp) return realIp
  return 'unknown'
}

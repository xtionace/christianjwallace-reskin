'use client'

import { useState, type FormEvent } from 'react'
import { AlertCircle, Check } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

type FieldErrors = { name?: string; email?: string; message?: string }

type ContactFormProps = {
  projectTypes: string[]
  title: string
  description: string
  note: string
  successTitle: string
  successBody: string
  email: string
}

export function ContactForm({
  projectTypes,
  title,
  description,
  note,
  successTitle,
  successBody,
  email,
}: ContactFormProps) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string>()
  const [sent, setSent] = useState(false)
  const [type, setType] = useState(projectTypes[0] ?? 'Saying hello')

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const from = String(data.get('email') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()
    const nextErrors: FieldErrors = {}

    if (!name) nextErrors.name = 'Please add your name.'
    if (!/^\S+@\S+\.\S+$/.test(from)) nextErrors.email = 'Please enter a valid email.'
    if (!message) nextErrors.message = 'Please add a message.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setFormError('Please fix the highlighted fields.')
      setSent(false)
      return
    }

    const subject = `Hello from christianjwallace.com (${type})`
    const body = `${message}\n\n— ${name}\n${from}`
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setFormError(undefined)
    setSent(true)
  }

  return (
    <section aria-labelledby="form-title" className="luminous rounded-3xl bg-card p-7 md:p-9">
      <h2 id="form-title" className="font-display text-2xl font-semibold text-foreground">
        {title}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>

      {sent ? (
        <Alert className="mt-8 border-moss/40 bg-moss/10 p-6">
          <span className="grid size-10 place-items-center rounded-full bg-moss text-background">
            <Check className="size-5" aria-hidden="true" />
          </span>
          <AlertTitle className="mt-4 font-display text-xl">{successTitle}</AlertTitle>
          <AlertDescription>
            {successBody} {email}.
          </AlertDescription>
          <Button type="button" variant="outline" className="mt-5" onClick={() => setSent(false)}>
            Send another
          </Button>
        </Alert>
      ) : (
        <form noValidate className="mt-8" onSubmit={onSubmit}>
          <FieldGroup>
            {formError ? (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertTitle>Check the form</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
            <div className="grid gap-5 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.name) || undefined}>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input
                  id="name"
                  name="name"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  placeholder="Your name"
                  className="h-11"
                />
                <FieldError>{errors.name}</FieldError>
              </Field>
              <Field data-invalid={Boolean(errors.email) || undefined}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  placeholder="you@email.com"
                  className="h-11"
                />
                <FieldError>{errors.email}</FieldError>
              </Field>
            </div>
            <FieldSet>
              <FieldLegend variant="label">Topic</FieldLegend>
              <input type="hidden" name="projectType" value={type} />
              <ToggleGroup
                variant="outline"
                spacing={2}
                value={[type]}
                onValueChange={(groupValue) => {
                  const next = groupValue[groupValue.length - 1]
                  if (next) setType(next)
                }}
                aria-label="Topic"
                className="flex w-full flex-wrap"
              >
                {projectTypes.map((item) => (
                  <ToggleGroupItem
                    key={item}
                    value={item}
                    className="h-auto rounded-full px-3.5 py-2 data-[state=on]:border-primary/50 data-[state=on]:bg-primary/10 data-[state=on]:text-primary"
                  >
                    {item}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </FieldSet>
            <Field data-invalid={Boolean(errors.message) || undefined}>
              <FieldLabel htmlFor="message">Message</FieldLabel>
              <Textarea
                id="message"
                name="message"
                rows={5}
                aria-invalid={Boolean(errors.message)}
                placeholder="A few sentences is plenty."
              />
              <FieldError>{errors.message}</FieldError>
            </Field>
            <div className="flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
              <p className="text-xs text-muted-foreground/70">{note}</p>
              <Button type="submit" size="cta">
                Send message
              </Button>
            </div>
          </FieldGroup>
        </form>
      )}
    </section>
  )
}

# Auth page

Use when people sign in, register or verify before they reach the app.

- Build the page on AuthLayout: a brand panel with the product name, a headline and one sentence on the left, the form column on the right.
- Start the form column with an AuthHeader: the page title and one sentence of context.
- Use InputGroupPasswordToggle on every password field.
- Offer one primary button and keep secondary links as ghost buttons.
- Show a wrong-credentials error in an Alert, and field errors inline.

`auth-page.tsx`:

```tsx
import {
  Alert, AlertDescription, AlertTitle, AuthHeader, AuthLayout, Button, Field, FieldControl, FieldLabel, FieldMessage, Input,
  InputGroup, InputGroupPasswordToggle,
} from 'design-system'
import { ArrowRight, Stethoscope } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'

const demoPassword = 'demo1234'

function validate(email: string, password: string) {
  const errors: { email?: string; password?: string } = {}
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter an email like name@clinic.de.'
  if (!password) errors.password = 'Enter your password.'
  return errors
}

export default function AuthPage() {
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({})
  const [rejected, setRejected] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (attempt > 0) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [attempt])

  function change(patch: Partial<typeof values>) {
    const next = { ...values, ...patch }
    setValues(next)
    setRejected(false)
    if (errors.email || errors.password) setErrors(validate(next.email, next.password))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const found = validate(values.email, values.password)
    setErrors(found)
    if (found.email || found.password) return setAttempt((n) => n + 1)
    setRejected(values.password !== demoPassword)
  }

  return (
    <AuthLayout
      logo={<Stethoscope />}
      brand="Praxis Mitte"
      headline="A calmer front desk, every morning."
      description="Appointments, patient records and reminders in one quiet place."
      footer="Hosted in Germany. GDPR-compliant."
    >
      <AuthHeader title="Welcome back" description="Sign in to see today's schedule." />
      {rejected && (
        <Alert variant="danger" live>
          <AlertTitle>That email and password don't match.</AlertTitle>
          <AlertDescription>Check both, or reset your password.</AlertDescription>
        </Alert>
      )}
      <form ref={formRef} noValidate onSubmit={submit} className="grid gap-4">
        <Field error={errors.email}>
          <FieldLabel>Email</FieldLabel>
          <FieldControl>
            <Input type="email" autoComplete="username" placeholder="name@clinic.de" value={values.email} onChange={(e) => change({ email: e.target.value })} />
          </FieldControl>
          <FieldMessage />
        </Field>
        <Field error={errors.password}>
          <div className="flex items-center justify-between">
            <FieldLabel>Password</FieldLabel>
            <Button type="button" variant="ghost" size="sm" className="-my-1 px-1.5 text-primary">Forgot password?</Button>
          </div>
          <InputGroup>
            <FieldControl>
              <Input type="password" autoComplete="current-password" value={values.password} onChange={(e) => change({ password: e.target.value })} />
            </FieldControl>
            <InputGroupPasswordToggle />
          </InputGroup>
          <FieldMessage />
        </Field>
        <Button type="submit" size="lg">
          Sign in
          <ArrowRight aria-hidden />
        </Button>
      </form>
    </AuthLayout>
  )
}
```

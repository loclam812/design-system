import { AuthHeader, Button, Checkbox, Field, FieldControl, FieldLabel, FieldMessage, Input, InputGroup, InputGroupPasswordToggle, Stepper } from 'design-system'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'

interface Values {
  name: string
  email: string
  password: string
  terms: boolean
}

function validate(v: Values) {
  const errors: Partial<Record<keyof Values, string>> = {}
  if (!v.name.trim()) errors.name = 'Enter your full name.'
  if (!/^\S+@\S+\.\S+$/.test(v.email)) errors.email = 'Enter an email like name@clinic.de.'
  if (v.password.length < 8) errors.password = 'Use at least 8 characters.'
  if (!v.terms) errors.terms = 'Accept the terms to continue.'
  return errors
}

export function RegisterForm({ onRegistered, onSignIn }: { onRegistered: (email: string) => void; onSignIn: () => void }) {
  const [values, setValues] = useState<Values>({ name: '', email: '', password: '', terms: false })
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({})
  const [loading, setLoading] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)
  const header = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const heading = header.current?.querySelector<HTMLElement>('h1')
    heading?.setAttribute('tabindex', '-1')
    heading?.focus()
  }, [])

  useEffect(() => {
    if (attempt > 0) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [attempt])

  function change(patch: Partial<Values>) {
    const next = { ...values, ...patch }
    setValues(next)
    if (Object.keys(errors).length > 0) setErrors(validate(next))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      setAttempt((n) => n + 1)
      return
    }
    setLoading(true)
    setTimeout(() => onRegistered(values.email), 500)
  }

  return (
    <>
      <Stepper variant="compact" steps={['Your details', 'Confirm email']} current={0} />
      <AuthHeader ref={header} title="Create your account" description="Takes about a minute. We'll email you a code to confirm." />
      <form ref={formRef} noValidate onSubmit={submit} className="grid gap-4">
        <Field error={errors.name}>
          <FieldLabel>Full name</FieldLabel>
          <FieldControl>
            <Input autoComplete="name" placeholder="Anna Weber" value={values.name} onChange={(e) => change({ name: e.target.value })} />
          </FieldControl>
          <FieldMessage />
        </Field>
        <Field error={errors.email}>
          <FieldLabel>Work email</FieldLabel>
          <FieldControl>
            <Input type="email" autoComplete="email" placeholder="name@clinic.de" value={values.email} onChange={(e) => change({ email: e.target.value })} />
          </FieldControl>
          <FieldMessage />
        </Field>
        <Field error={errors.password} help="At least 8 characters.">
          <FieldLabel>Password</FieldLabel>
          <InputGroup>
            <FieldControl>
              <Input type="password" autoComplete="new-password" value={values.password} onChange={(e) => change({ password: e.target.value })} />
            </FieldControl>
            <InputGroupPasswordToggle />
          </InputGroup>
          <FieldMessage />
        </Field>
        <Field error={errors.terms}>
          <FieldControl>
            <Checkbox
              label="I agree to the terms and the privacy notice"
              checked={values.terms}
              onCheckedChange={(checked) => change({ terms: checked === true })}
            />
          </FieldControl>
          <FieldMessage />
        </Field>
        <Button type="submit" size="lg" loading={loading}>
          Continue
          <ArrowRight aria-hidden />
        </Button>
      </form>
      <p className="text-body text-fg-muted">
        Already have an account?{' '}
        <Button variant="link" onClick={onSignIn}>
          Sign in
        </Button>
      </p>
    </>
  )
}

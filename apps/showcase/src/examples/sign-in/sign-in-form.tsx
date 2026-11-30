import { Alert, AlertDescription, AlertTitle, AuthHeader, Button, toast, Field, FieldControl, FieldLabel, FieldMessage, Input, InputGroup, InputGroupPasswordToggle } from 'design-system'
import { ArrowRight } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'

export const demoPassword = 'demo1234'
const pause = 500

export function SignInForm({ onSignedIn, onRegister }: { onSignedIn: (email: string) => void; onRegister: () => void }) {
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [rejected, setRejected] = useState(false)
  const [loading, setLoading] = useState(false)
  const [values, setValues] = useState({ email: '', password: '' })

  function validate(next = values) {
    const found: { email?: string; password?: string } = {}
    if (!next.email.trim()) found.email = 'Enter your email address.'
    else if (!/^\S+@\S+\.\S+$/.test(next.email)) found.email = 'Enter an email like name@clinic.de.'
    if (!next.password) found.password = 'Enter your password.'
    return found
  }

  function change(field: 'email' | 'password', value: string) {
    const next = { ...values, [field]: value }
    setValues(next)
    setRejected(false)
    if (errors.email || errors.password) setErrors(validate(next))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (found.email) return emailRef.current?.focus()
    if (found.password) return passwordRef.current?.focus()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      if (values.password === demoPassword) onSignedIn(values.email)
      else {
        setRejected(true)
        passwordRef.current?.focus()
      }
    }, pause)
  }

  return (
    <>
      <AuthHeader title="Welcome back" description="Sign in to see today's schedule." />
      {rejected && (
        <Alert variant="danger" live>
          <AlertTitle>That email and password don't match.</AlertTitle>
          <AlertDescription>Check both, or reset your password.</AlertDescription>
        </Alert>
      )}
      <form noValidate onSubmit={submit} className="grid gap-4">
        <Field error={errors.email}>
          <FieldLabel>Email</FieldLabel>
          <FieldControl>
            <Input ref={emailRef} type="email" autoComplete="username" placeholder="name@clinic.de" value={values.email} onChange={(e) => change('email', e.target.value)} />
          </FieldControl>
          <FieldMessage />
        </Field>
        <Field error={errors.password}>
          <div className="flex items-center justify-between">
            <FieldLabel>Password</FieldLabel>
            <Button type="button" variant="ghost" size="sm" className="-my-1 px-1.5 text-primary" onClick={() => toast.success('Reset link sent')}>
              Forgot password?
            </Button>
          </div>
          <InputGroup>
            <FieldControl>
              <Input ref={passwordRef} type="password" autoComplete="current-password" value={values.password} onChange={(e) => change('password', e.target.value)} />
            </FieldControl>
            <InputGroupPasswordToggle />
          </InputGroup>
          <FieldMessage />
        </Field>
        <Button type="submit" size="lg" loading={loading}>
          Sign in
          <ArrowRight aria-hidden />
        </Button>
      </form>
      <p className="text-body text-fg-muted">
        New to Praxis Mitte?{' '}
        <Button variant="ghost" size="sm" className="px-1.5 text-primary" onClick={onRegister}>
          Create an account
        </Button>
      </p>
    </>
  )
}

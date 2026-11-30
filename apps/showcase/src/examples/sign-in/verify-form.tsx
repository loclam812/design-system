import { AuthHeader, Button, Field, FieldControl, FieldMessage, OtpInput, Stepper } from 'design-system'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'

export const demoCode = '246810'
const length = 6

export function VerifyForm({ email, onVerified, onBack }: { email: string; onVerified: () => void; onBack: () => void }) {
  const group = useRef<HTMLDivElement>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string>()
  const header = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const heading = header.current?.querySelector<HTMLElement>('h1')
    heading?.setAttribute('tabindex', '-1')
    heading?.focus()
  }, [])
  const [loading, setLoading] = useState(false)
  const [seconds, setSeconds] = useState(30)

  useEffect(() => {
    if (seconds === 0) return
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (code.length < length) {
      setError('Enter all 6 digits.')
      group.current?.focus()
      return
    }
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      if (code === demoCode) onVerified()
      else {
        setError("That code doesn't match. Check the email and try again.")
        group.current?.focus()
      }
    }, 500)
  }

  return (
    <>
      <Stepper variant="compact" steps={['Your details', 'Confirm email']} current={1} />
      <AuthHeader
        ref={header}
        title="Check your inbox"
        description={
          <>
            We sent a 6-digit code to <b className="font-semibold text-fg">{email}</b>. It expires in 10 minutes.
          </>
        }
      />
      <form noValidate onSubmit={submit} className="grid gap-4">
        <Field error={error}>
          <FieldControl>
            <OtpInput
              ref={group}
              aria-label="Confirmation code"
              length={length}
              value={code}
              getDigitLabel={(index) => `Digit ${index + 1}`}
              onValueChange={(next) => {
                setCode(next)
                setError(undefined)
              }}
            />
          </FieldControl>
          <FieldMessage />
        </Field>
        <div className="flex items-center justify-between text-small text-fg-muted">
          <span>Didn't get it? Check spam first.</span>
          <Button type="button" variant="ghost" size="sm" disabled={seconds > 0} onClick={() => setSeconds(30)}>
            {seconds > 0 ? `Resend in 0:${String(seconds).padStart(2, '0')}` : 'Resend code'}
          </Button>
        </div>
        <Button type="submit" size="lg" loading={loading}>
          Confirm email
          <ArrowRight aria-hidden />
        </Button>
      </form>
      <Button variant="ghost" size="sm" className="justify-self-start" onClick={onBack}>
        Use a different email
      </Button>
    </>
  )
}

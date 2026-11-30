import { Button, Field, FieldControl, FieldLabel, Input } from 'design-system'

export default function Link() {
  return (
    <div className="grid max-w-sm gap-6">
      <p className="text-body text-fg-muted">
        New to Praxis Mitte? <Button variant="link">Create an account</Button>
      </p>
      <Field>
        <div className="flex items-center justify-between">
          <FieldLabel>Password</FieldLabel>
          <Button variant="link">Forgot password?</Button>
        </div>
        <FieldControl><Input type="password" /></FieldControl>
      </Field>
      <p className="text-body text-fg-muted">
        Reset links are paused. <Button variant="link" disabled>Send a reset link</Button>
      </p>
    </div>
  )
}

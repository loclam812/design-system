import { OtpInput } from 'design-system'

export default function States() {
  return (
    <div className="grid gap-4">
      <OtpInput aria-label="Four-digit code" length={4} defaultValue="12" />
      <OtpInput aria-label="Wrong code" defaultValue="246810" aria-invalid />
      <OtpInput aria-label="Locked code" defaultValue="246810" disabled />
    </div>
  )
}

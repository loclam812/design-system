import { AuthHeader, AuthLayout, Button, Field, FieldControl, FieldLabel, Input } from 'design-system'
import { Stethoscope } from 'lucide-react'

export default function SignIn() {
  return (
    <AuthLayout
      logo={<Stethoscope />}
      brand="Praxis Mitte"
      headline="A calmer front desk, every morning."
      description="Appointments, patient records and reminders in one quiet place."
      stat={{ value: '2,418', label: 'appointments booked this week' }}
      footer="Hosted in Germany. GDPR-compliant."
    >
      <AuthHeader title="Sign in" description="Welcome back. Enter your details to continue." headingLevel={3} />
      <form className="grid gap-4">
        <Field><FieldLabel>Email</FieldLabel><FieldControl><Input type="email" /></FieldControl></Field>
        <Field><FieldLabel>Password</FieldLabel><FieldControl><Input type="password" /></FieldControl></Field>
        <Button type="button">Sign in</Button>
      </form>
    </AuthLayout>
  )
}

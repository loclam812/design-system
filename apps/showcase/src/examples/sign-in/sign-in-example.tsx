import { AuthLayout, Button, StatePage } from 'design-system'
import { CircleCheck, Stethoscope } from 'lucide-react'
import { useState } from 'react'
import { RegisterForm } from './register-form'
import { SignInForm } from './sign-in-form'
import { VerifyForm } from './verify-form'

type Step = { name: 'signin' } | { name: 'register' } | { name: 'verify'; email: string } | { name: 'done'; title: string; description: string }

export function SignInExample() {
  const [step, setStep] = useState<Step>({ name: 'signin' })
  return (
    <AuthLayout
      logo={<Stethoscope />}
      brand="Praxis Mitte"
      headline="A calmer front desk, every morning."
      description="Appointments, patient records and reminders in one quiet place, so the team can look at the person in front of them."
      stat={{ value: '2,418', label: 'appointments booked this week' }}
      footer="Hosted in Germany. GDPR-compliant."
    >
      {step.name === 'signin' && (
        <SignInForm
          onRegister={() => setStep({ name: 'register' })}
          onSignedIn={() =>
            setStep({ name: 'done', title: 'Welcome back, Anna', description: 'You have 14 appointments today. The first patient checks in at 08:30.' })
          }
        />
      )}
      {step.name === 'register' && <RegisterForm onSignIn={() => setStep({ name: 'signin' })} onRegistered={(email) => setStep({ name: 'verify', email })} />}
      {step.name === 'verify' && (
        <VerifyForm
          email={step.email}
          onBack={() => setStep({ name: 'register' })}
          onVerified={() =>
            setStep({ name: 'done', title: "You're all set", description: 'Your account is ready. Your practice admin will give you access to the calendar.' })
          }
        />
      )}
      {step.name === 'done' && (
        <StatePage
          icon={<CircleCheck />}
          title={step.title}
          description={step.description}
          actions={<Button variant="outline" onClick={() => setStep({ name: 'signin' })}>Start over</Button>}
        />
      )}
    </AuthLayout>
  )
}

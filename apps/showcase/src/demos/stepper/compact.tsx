import { AuthHeader, Stepper } from 'design-system'

export default function Compact() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Stepper variant="compact" steps={['Your details', 'Confirm email']} current={0} />
      <AuthHeader headingLevel={3} title="Create your account" description="Takes about a minute." />
    </div>
  )
}

import { Stepper } from 'design-system'

const steps = ['Persönliche Angaben', 'Versicherungsangaben', 'Krankengeschichte', 'Einverständniserklärung', 'Überprüfung']

export default function LongNames() {
  return (
    <div lang="de" className="@container w-full max-w-2xl rounded-md border border-border p-4">
      <Stepper steps={steps} current={1} />
    </div>
  )
}

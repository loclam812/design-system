import { Stepper } from 'design-system'

const steps = ['Persönliche Angaben', 'Versicherungsangaben', 'Krankengeschichte', 'Einverständniserklärung', 'Überprüfung']

export default function LongNames() {
  return (
    <div lang="de" className="p-4">
      <Stepper steps={steps} current={1} />
    </div>
  )
}

import { Progress } from 'design-system'

export default function Values() {
  return (
    <div className="grid w-72 gap-4">
      <Progress aria-label="Not started" value={0} />
      <Progress aria-label="Importing, amount unknown" value={null} />
      <Progress aria-label="Upload progress" value={60} />
      <Progress aria-label="Complete" value={100} />
    </div>
  )
}

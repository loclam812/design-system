import { Switch } from 'design-system'

export default function States() {
  return (
    <div className="grid gap-3">
      <label className="flex items-center gap-2 text-body"><Switch /> Off</label>
      <label className="flex items-center gap-2 text-body"><Switch defaultChecked /> On</label>
      <label className="flex items-center gap-2 text-body"><Switch disabled /> Disabled off</label>
      <label className="flex items-center gap-2 text-body"><Switch disabled defaultChecked /> Disabled on</label>
    </div>
  )
}

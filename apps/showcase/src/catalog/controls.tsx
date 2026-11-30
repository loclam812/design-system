import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
} from 'design-system'
import { useId } from 'react'
import type { Control, ControlValues } from './types'

type Props = { controls: Control[]; values: ControlValues; onChange: (values: ControlValues) => void }

export function Controls({ controls, values, onChange }: Props) {
  const prefix = useId()
  const set = (name: string, value: string | boolean | number) => onChange({ ...values, [name]: value })

  return (
    <div className="grid content-start gap-5">
      {controls.map((control) => {
        const id = `${prefix}-${control.name}`
        if (control.kind === 'boolean') {
          return (
            <div key={control.name} className="flex items-center justify-between gap-3">
              <Label htmlFor={id}>{control.label}</Label>
              <Switch id={id} checked={values[control.name] === true} onCheckedChange={(next) => set(control.name, next)} />
            </div>
          )
        }
        if (control.kind === 'range') {
          const value = Number(values[control.name])
          return (
            <div key={control.name} className="grid gap-2">
              <div className="flex justify-between gap-2">
                <Label id={id}>{control.label}</Label>
                <span aria-hidden="true" className="font-mono text-small text-fg-muted">{value}</span>
              </div>
              <Slider
                aria-labelledby={id}
                min={control.min}
                max={control.max}
                step={control.step}
                value={[value]}
                onValueChange={([next]) => set(control.name, next ?? control.min)}
              />
            </div>
          )
        }
        return (
          <div key={control.name} className="grid gap-1.5">
            <Label id={id}>{control.label}</Label>
            <Select value={String(values[control.name])} onValueChange={(next) => set(control.name, next)}>
              <SelectTrigger id={`${id}-trigger`} aria-labelledby={`${id} ${id}-trigger`}><SelectValue /></SelectTrigger>
              <SelectContent>
                {control.options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )
      })}
    </div>
  )
}

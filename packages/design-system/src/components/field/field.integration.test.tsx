import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { Checkbox } from '../checkbox/checkbox.js'
import { Combobox } from '../combobox/combobox.js'
import { FileUpload } from '../file-upload/file-upload.js'
import { Textarea } from '../input/input.js'
import { Switch } from '../switch/switch.js'
import { Field, FieldControl, FieldLabel, FieldMessage } from './field.js'

const ERROR = 'This field is required'

function renderField(control: ReactNode) {
  render(
    <Field required error={ERROR}>
      <FieldLabel>Subject</FieldLabel>
      <FieldControl>{control}</FieldControl>
      <FieldMessage />
    </Field>,
  )
}

const controls: Record<string, ReactNode> = {
  Combobox: <Combobox options={[{ value: 'a', label: 'Alpha' }]} />,
  Switch: <Switch />,
  Textarea: <Textarea />,
  FileUpload: <FileUpload label="Drop files here" onFiles={() => {}} />,
}

describe('controls inside Field', () => {
  describe.each(Object.entries(controls))('%s', (_name, control) => {
    it('is named by the FieldLabel and exposes required, invalid and the error as description', () => {
      renderField(control)
      const element = screen.getByLabelText(/Subject/)
      expect(element).toHaveAccessibleName(/Subject/)
      expect(element).toHaveAttribute('aria-invalid', 'true')
      expect(element).toHaveAttribute('aria-required', 'true')
      expect(element).toHaveAccessibleDescription(ERROR)
    })
  })

  describe('Checkbox', () => {
    it('with an inline label keeps its own name; invalid, required and the error still reach the box', () => {
      render(
        <Field required error={ERROR}>
          <FieldControl>
            <Checkbox />
          </FieldControl>
          <FieldMessage />
        </Field>,
      )
      const box = screen.getByRole('checkbox')
      expect(box).toHaveAttribute('aria-invalid', 'true')
      expect(box).toHaveAttribute('aria-required', 'true')
      expect(box).toHaveAccessibleDescription(ERROR)
    })

    it('is named by the FieldLabel when one exists', () => {
      renderField(<Checkbox />)
      expect(screen.getByRole('checkbox', { name: /Subject/ })).toHaveAccessibleDescription(ERROR)
    })
  })
})

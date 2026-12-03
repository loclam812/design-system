import { ContextualHelp, Field, FieldControl, FieldLabel, FieldMessage, Link, NumberInput } from 'design-system'

export default function FieldHelp() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Field>
        <FieldLabel
          contextualHelp={
            <ContextualHelp label="Price (EUR)" title="Price">
              What customers pay, VAT included. <Link href="#tax">Tax settings</Link>
            </ContextualHelp>
          }
        >
          Price (EUR)
        </FieldLabel>
        <FieldControl><NumberInput defaultValue={24.9} decimals={2} unit="EUR" /></FieldControl>
      </Field>
      <Field disabled help="Upgrade to track stock.">
        <FieldLabel contextualHelp={<ContextualHelp label="Stock (pieces)" title="Stock">Pieces you can ship today. Stock tracking comes with the Business plan.</ContextualHelp>}>
          Stock (pieces)
        </FieldLabel>
        <FieldControl><NumberInput decimals={0} /></FieldControl>
        <FieldMessage />
      </Field>
    </div>
  )
}

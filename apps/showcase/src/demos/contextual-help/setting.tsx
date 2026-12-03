import { ContextualHelp, FieldControl, NumberInput, SettingRow } from 'design-system'

export default function SettingHelp() {
  return (
    <div className="grid w-full max-w-xl">
      <SettingRow
        title="Book up to (days)"
        description="How far ahead people can book, from 1 to 365 days."
        contextualHelp={
          <ContextualHelp label="Book up to (days)" title="Booking window">
            Counted from today. Bookings already made stay when you shorten it.
          </ContextualHelp>
        }
      >
        <FieldControl><NumberInput defaultValue={60} min={1} max={365} decimals={0} className="w-24" /></FieldControl>
      </SettingRow>
    </div>
  )
}

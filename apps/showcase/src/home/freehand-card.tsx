import { useState } from 'react'

export const drifts = {
  card: 'radius 10px, padding 14px · tokens --radius, 16px',
  title: '19px · not a type step',
  label: 'gray-600 · not a colour token',
  input: 'height 38px · token --control-h',
  slot: 'div onClick · no keyboard',
  primary: '#3b82f6 · not the brand colour',
} as const

const drift = (id: keyof typeof drifts) => ({ 'data-drift': drifts[id] })

const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30']

/** The booking card as an LLM writes it in one go: close to the system card at a glance, with the usual mistakes left in. */
export function FreehandCard() {
  const [slot, setSlot] = useState('10:30')
  const [booked, setBooked] = useState(false)
  const [open, setOpen] = useState(false)
  return (
    <div {...drift('card')} className="w-full max-w-sm rounded-[10px] border border-gray-200 bg-white text-gray-900 shadow-lg">
      <div className="grid gap-4 p-[14px]">
        <div>
          <span className="inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[12px] font-medium text-blue-700">Freehand</span>
          <div {...drift('title')} className="mt-2 text-[19px] font-bold">Book a check-up</div>
          <p className="mt-1 text-[14px] text-gray-500">Dr. Weber, 20 minutes.</p>
        </div>
        <div className="grid gap-1.5">
          <label {...drift('label')} className="text-[13px] font-medium text-gray-600">Date</label>
          <div {...drift('input')}>
            <input type="date" defaultValue="2026-12-03" className="h-[38px] w-full rounded-md border border-gray-300 bg-white px-3 text-[15px]" />
          </div>
        </div>
        <div className="grid gap-1.5">
          <label className="text-[13px] font-medium text-gray-600">Time</label>
          <div {...drift('slot')} className="relative">
            <div onClick={() => setOpen(!open)} className="flex h-[38px] cursor-pointer items-center justify-between rounded-md border border-gray-300 bg-white px-3 text-[15px]">
              {slot}
              <span className="text-gray-400">▾</span>
            </div>
            {open && (
              <div className="absolute inset-x-0 top-[42px] z-10 grid grid-cols-3 gap-1 rounded-md border border-gray-200 bg-white p-1 shadow-lg">
                {slots.map((time) => (
                  <div
                    key={time}
                    onClick={() => {
                      setSlot(time)
                      setOpen(false)
                    }}
                    className={`cursor-pointer rounded px-2 py-1 text-center text-[14px] ${time === slot ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-100'}`}
                  >
                    {time}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div {...drift('primary')}>
          <button
            type="button"
            onClick={() => setBooked(true)}
            className="w-full rounded-md bg-[#3b82f6] py-2.5 text-[15px] font-semibold text-white hover:bg-[#2563eb] focus:outline-none"
          >
            {booked ? 'Booked' : 'Confirm booking'}
          </button>
        </div>
      </div>
    </div>
  )
}

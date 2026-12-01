export type Status = 'Completed' | 'In progress' | 'Checked in' | 'Booked'

export const statusVariant = {
  Completed: 'success',
  'In progress': 'warning',
  'Checked in': 'primary',
  Booked: 'neutral',
} as const

export const schedule: { time: string; patient: string; type: string; doctor: string; status: Status }[] = [
  { time: '08:30', patient: 'Ana Weber', type: 'Check-up', doctor: 'Dr. Hahn', status: 'Completed' },
  { time: '09:00', patient: 'Mira Schulz', type: 'Follow-up', doctor: 'Dr. Hahn', status: 'In progress' },
  { time: '09:15', patient: 'Paul Brandt', type: 'Vaccination', doctor: 'Dr. Lindqvist', status: 'Checked in' },
  { time: '09:30', patient: 'Lena Fischer', type: 'First visit', doctor: 'Dr. Okafor', status: 'Checked in' },
  { time: '09:45', patient: 'Omar Haddad', type: 'Check-up', doctor: 'Dr. Hahn', status: 'Booked' },
  { time: '10:00', patient: 'Sofia Rossi', type: 'Follow-up', doctor: 'Dr. Lindqvist', status: 'Booked' },
]

export const labResults = [
  { patient: 'Jonas Keller', test: 'Blood count', received: '07:52' },
  { patient: 'Ana Weber', test: 'Thyroid panel', received: '07:40' },
  { patient: 'Mira Schulz', test: 'HbA1c', received: 'Yesterday' },
]

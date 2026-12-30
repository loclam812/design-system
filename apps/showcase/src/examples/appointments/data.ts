export type Status = 'Booked' | 'Checked in' | 'In progress' | 'Completed' | 'Cancelled'

export interface Appointment {
  id: string
  time: string
  patient: string
  type: string
  doctor: string
  room: string
  status: Status
}

export const statusVariant = {
  Booked: 'neutral',
  'Checked in': 'primary',
  'In progress': 'warning',
  Completed: 'success',
  Cancelled: 'danger',
} as const

export const doctors = ['Dr. Hahn', 'Dr. Okafor', 'Dr. Lindqvist', 'Dr. Becker', 'Dr. Nguyen', 'Dr. Klein', 'Dr. Tran', 'Dr. Schneider']

export const appointments: Appointment[] = [
  { id: 'A-1201', time: '08:30', patient: 'Ana Weber', type: 'Check-up', doctor: 'Dr. Hahn', room: 'Room 204', status: 'Completed' },
  { id: 'A-1202', time: '08:45', patient: 'Jonas Keller', type: 'Blood test', doctor: 'Dr. Okafor', room: 'Lab 1', status: 'Completed' },
  { id: 'A-1203', time: '09:00', patient: 'Mira Schulz', type: 'Follow-up', doctor: 'Dr. Hahn', room: 'Room 204', status: 'In progress' },
  { id: 'A-1204', time: '09:15', patient: 'Paul Brandt', type: 'Vaccination', doctor: 'Dr. Lindqvist', room: 'Room 101', status: 'Checked in' },
  { id: 'A-1205', time: '09:30', patient: 'Lena Fischer', type: 'First visit', doctor: 'Dr. Okafor', room: 'Room 203', status: 'Checked in' },
  { id: 'A-1206', time: '09:45', patient: 'Omar Haddad', type: 'Check-up', doctor: 'Dr. Hahn', room: 'Room 204', status: 'Booked' },
  { id: 'A-1207', time: '10:00', patient: 'Sofia Rossi', type: 'Follow-up', doctor: 'Dr. Lindqvist', room: 'Room 101', status: 'Booked' },
  { id: 'A-1208', time: '10:15', patient: 'Tim Becker', type: 'Blood test', doctor: 'Dr. Okafor', room: 'Lab 1', status: 'Cancelled' },
  { id: 'A-1209', time: '10:30', patient: 'Hannah Vogel', type: 'Check-up', doctor: 'Dr. Hahn', room: 'Room 204', status: 'Booked' },
  { id: 'A-1210', time: '11:00', patient: 'Felix Neumann', type: 'Vaccination', doctor: 'Dr. Lindqvist', room: 'Room 101', status: 'Booked' },
  { id: 'A-1211', time: '11:15', patient: 'Clara Winter', type: 'First visit', doctor: 'Dr. Okafor', room: 'Room 203', status: 'Booked' },
  { id: 'A-1212', time: '11:45', patient: 'Emil Krause', type: 'Follow-up', doctor: 'Dr. Hahn', room: 'Room 204', status: 'Booked' },
  { id: 'A-1213', time: '13:30', patient: 'Nora Lang', type: 'Check-up', doctor: 'Dr. Lindqvist', room: 'Room 101', status: 'Booked' },
  { id: 'A-1214', time: '14:15', patient: 'Leon Richter', type: 'Blood test', doctor: 'Dr. Okafor', room: 'Lab 1', status: 'Booked' },
]

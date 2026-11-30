export const patient = {
  name: 'Ana Weber',
  id: 'P-4471',
  insurance: 'TK 1048822',
  born: 'Mar 14, 1986 (40)',
  phone: '+49 30 5550 1423',
  email: 'ana.weber@example.de',
  doctor: 'Dr. Hahn',
  next: 'Mon, Nov 24 · 08:30',
  allergies: 'Penicillin, latex',
}

export const vitals = [
  { label: 'Blood pressure', value: '118 / 76', unit: 'mmHg' },
  { label: 'Heart rate', value: '68', unit: 'bpm' },
  { label: 'Weight', value: '64.5', unit: 'kg' },
  { label: 'Temperature', value: '36.7', unit: '°C' },
]

export const medications = [
  { name: 'Levothyroxine 50 µg', schedule: 'Once daily, morning' },
  { name: 'Vitamin D3 1,000 IU', schedule: 'Once daily with food' },
]

export interface Visit {
  date: string
  type: string
  doctor: string
  summary: string
  status: 'Completed' | 'Upcoming'
}

export const visits: Visit[] = [
  { date: 'Nov 24, 2026', type: 'Check-up', doctor: 'Dr. Hahn', summary: 'Annual check-up and blood pressure review.', status: 'Upcoming' },
  { date: 'Nov 12, 2026', type: 'Follow-up', doctor: 'Dr. Hahn', summary: 'Thyroid levels discussed, dose unchanged.', status: 'Completed' },
  { date: 'Aug 30, 2026', type: 'Blood test', doctor: 'Dr. Okafor', summary: 'Fasting panel and TSH.', status: 'Completed' },
  { date: 'Mar 18, 2026', type: 'Vaccination', doctor: 'Dr. Lindqvist', summary: 'Tetanus and diphtheria booster.', status: 'Completed' },
]

export const documents = [
  { name: 'Lab results, Nov 14.pdf', kind: 'Lab report', added: 'Nov 14, 2026', size: '212 KB' },
  { name: 'Referral cardiology.pdf', kind: 'Referral', added: 'Sep 02, 2026', size: '96 KB' },
  { name: 'Vaccination record.pdf', kind: 'Certificate', added: 'Mar 18, 2026', size: '148 KB' },
]

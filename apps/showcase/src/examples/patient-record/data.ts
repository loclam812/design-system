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
  at: Date
  type: string
  doctor: string
  summary: string
}

export const visits: Visit[] = [
  { at: new Date(2026, 10, 12, 10, 30), type: 'follow-up', doctor: 'Dr. Hahn', summary: 'Thyroid levels discussed, dose unchanged.' },
  { at: new Date(2026, 7, 30, 8, 15), type: 'blood test', doctor: 'Dr. Okafor', summary: 'Fasting panel and TSH.' },
  { at: new Date(2026, 2, 18, 14, 0), type: 'vaccination', doctor: 'Dr. Lindqvist', summary: 'Tetanus and diphtheria booster.' },
]

export const documents = [
  { name: 'Lab results, Nov 14.pdf', kind: 'Lab report', added: 'Nov 14, 2026', size: '212 KB' },
  { name: 'Referral cardiology.pdf', kind: 'Referral', added: 'Sep 02, 2026', size: '96 KB' },
  { name: 'Vaccination record.pdf', kind: 'Certificate', added: 'Mar 18, 2026', size: '148 KB' },
]

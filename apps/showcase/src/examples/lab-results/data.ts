export type Flag = 'high' | 'low' | 'normal'

export interface LabResult {
  id: string
  patient: string
  test: string
  received: string
  value: string
  unit: string
  range: string
  flag: Flag
}

export const results: LabResult[] = [
  { id: 'r1', patient: 'Ana Weber', test: 'Fasting glucose', received: '08:10', value: '126', unit: 'mg/dL', range: '70–99', flag: 'high' },
  { id: 'r2', patient: 'Jonas Keller', test: 'Blood count', received: '07:52', value: '13.9', unit: 'g/dL', range: '13.5–17.5', flag: 'normal' },
  { id: 'r3', patient: 'Mira Schulz', test: 'HbA1c', received: '07:44', value: '6.1', unit: '%', range: '4.0–5.6', flag: 'high' },
  { id: 'r4', patient: 'Paul Brandt', test: 'Thyroid panel', received: '07:30', value: '0.3', unit: 'mIU/L', range: '0.4–4.0', flag: 'low' },
  { id: 'r5', patient: 'Lena Fischer', test: 'Vitamin D', received: '07:12', value: '34', unit: 'ng/mL', range: '30–100', flag: 'normal' },
  { id: 'r6', patient: 'Omar Haddad', test: 'Creatinine', received: 'Yesterday', value: '1.0', unit: 'mg/dL', range: '0.7–1.3', flag: 'normal' },
  { id: 'r7', patient: 'Sofia Rossi', test: 'Ferritin', received: 'Yesterday', value: '9', unit: 'ng/mL', range: '15–150', flag: 'low' },
  { id: 'r8', patient: 'Tim Becker', test: 'Lipid panel', received: 'Yesterday', value: '212', unit: 'mg/dL', range: 'below 200', flag: 'high' },
]

export const flagLabel: Record<Flag, string> = { high: 'Above range', low: 'Below range', normal: 'In range' }

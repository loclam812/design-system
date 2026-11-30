export type Role = 'Admin' | 'Doctor' | 'Reception'

export interface Member {
  name: string
  email: string
  role: Role
  status: 'Active' | 'Invited'
}

export const members: Member[] = [
  { name: 'Anna Hahn', email: 'anna.hahn@praxis-mitte.de', role: 'Admin', status: 'Active' },
  { name: 'Chidi Okafor', email: 'chidi.okafor@praxis-mitte.de', role: 'Doctor', status: 'Active' },
  { name: 'Ingrid Lindqvist', email: 'ingrid.lindqvist@praxis-mitte.de', role: 'Doctor', status: 'Active' },
  { name: 'Marta Kowalski', email: 'marta.kowalski@praxis-mitte.de', role: 'Reception', status: 'Active' },
  { name: 'Jonas Peters', email: 'jonas.peters@praxis-mitte.de', role: 'Reception', status: 'Invited' },
]

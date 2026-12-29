const recorded = [
  { value: 'p-4471', label: 'Ana Weber (TK 1048822)' },
  { value: 'p-4472', label: 'Jonas Keller (AOK 7731904)' },
  { value: 'p-4473', label: 'Mira Schulz (TK 2290417)' },
  { value: 'p-4475', label: 'Lena Fischer (AOK 1188302)' },
  { value: 'p-4476', label: 'Omar Haddad (TK 6642130)' },
  { value: 'p-4477', label: 'Sofia Rossi (BKK 9035571)' },
]

const firstNames = ['Ines', 'Karl', 'Frieda', 'Yusuf', 'Greta', 'Anton', 'Marie', 'David', 'Elif', 'Oskar', 'Julia', 'Moritz', 'Amara', 'Henrik', 'Paula', 'Rafael', 'Ida', 'Matteo', 'Lotte', 'Samir']
const lastNames = ['Albrecht', 'Brandt', 'Demir', 'Engel', 'Franke', 'Graf', 'Huber', 'Jansen', 'Kaya', 'Lorenz', 'Maurer', 'Nowak', 'Otto', 'Peters', 'Roth', 'Seidel', 'Thiele', 'Ullrich', 'Voigt', 'Zimmer']
const insurers = ['TK', 'AOK', 'BKK']

export const patients = [
  ...recorded,
  ...lastNames.flatMap((last, l) =>
    firstNames.map((first, f) => {
      const n = l * firstNames.length + f
      return { value: `p-${5000 + n}`, label: `${first} ${last} (${insurers[n % insurers.length]} ${2000000 + n * 7919})` }
    }),
  ),
]

export const recentPatients = recorded.map((patient) => ({ ...patient, group: 'Recent' }))

export const findPatients = (query: string) => patients.filter((patient) => patient.label.toLowerCase().includes(query.toLowerCase())).slice(0, 20)

export const appointmentTypes = [
  { value: 'checkup', label: 'Check-up', minutes: 30 },
  { value: 'followup', label: 'Follow-up', minutes: 15 },
  { value: 'vaccination', label: 'Vaccination', minutes: 15 },
  { value: 'blood', label: 'Blood test', minutes: 15 },
  { value: 'first', label: 'First visit', minutes: 45 },
]

export const doctors = [
  { value: 'hahn', label: 'Dr. Hahn' },
  { value: 'okafor', label: 'Dr. Okafor' },
  { value: 'lindqvist', label: 'Dr. Lindqvist' },
]

export const bookedSlots: Record<string, string[]> = {
  hahn: ['08:30', '09:00', '09:45', '10:30', '11:45'],
  okafor: ['08:45', '09:30', '10:15', '11:15', '14:15'],
  lindqvist: ['09:15', '10:00', '11:00', '13:30'],
}

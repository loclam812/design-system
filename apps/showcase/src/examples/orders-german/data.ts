export const statusVariant = { 'In Bearbeitung': 'neutral', Versendet: 'primary', Zugestellt: 'success', Storniert: 'danger' } as const

export const categories = ['Verbandmaterial', 'Laborbedarf', 'Medizintechnik', 'Praxiseinrichtung', 'Desinfektionsmittel', 'Arbeitskleidung', 'Büromaterial', 'Diagnostik'] as const

export const customers = ['Ana Weber', 'Brandenburg Medizintechnik GmbH', 'Jonas Keller', 'Mira Schulz', 'Praxisgemeinschaft Friedrichshain', 'Tom Richter', 'Lena Fischer', 'Dr. Jürgen Groß'] as const

const statuses = Object.keys(statusVariant) as (keyof typeof statusVariant)[]

export const orders = Array.from({ length: 23 }, (_, index) => ({
  id: `ORD-${1046 - index}`,
  customer: customers[(index * 3) % customers.length]!,
  category: categories[(index * 5) % categories.length]!,
  placed: new Date(2026, 10, 28 - index),
  total: [1310, 84, 129.5, 42.9, 18_240.75][index % 5]!,
  status: statuses[index % statuses.length]!,
}))

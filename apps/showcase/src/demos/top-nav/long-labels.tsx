import { AppBar, AppShell, Page, PageHeader, SideNav, SideNavItem, TopNav, TopNavItem } from 'baseplate-ui'
import { useState } from 'react'

const destinations = [
  { label: 'Übersicht' },
  { label: 'Bestellungen', count: 12 },
  { label: 'Lagerbestand' },
  { label: 'Kundenverwaltung' },
  { label: 'Auswertungen' },
  { label: 'Einstellungen' },
]
const open = (n: number) => `${n} offen`

// The limit is set too low for six German labels on purpose: the row scrolls, and the current one stays in view.
export default function LongLabels() {
  const [current, setCurrent] = useState('Einstellungen')
  const item = ({ label, count }: (typeof destinations)[number]) => ({
    key: label,
    href: `#${label}`,
    active: label === current,
    count,
    labels: { count: open },
    onClick: (event: { preventDefault: () => void }) => {
      event.preventDefault()
      setCurrent(label)
    },
    children: label,
  })
  return (
    <div className="h-full" lang="de">
      <AppShell
        className="h-full"
        sidebar={false}
        topNavFrom={768}
        labels={{ skipToContent: 'Zum Inhalt springen', close: 'Schließen' }}
        nav={<SideNav labels={{ main: 'Hauptnavigation' }}>{destinations.map((destination) => <SideNavItem {...item(destination)} key={destination.label} />)}</SideNav>}
        appBar={
          <AppBar
            labels={{ openNavigation: 'Navigation öffnen' }}
            brand={<a href="#Übersicht" onClick={(event) => event.preventDefault()} className="rounded-sm font-display font-semibold text-fg no-underline">Lager</a>}
            nav={<TopNav labels={{ main: 'Hauptnavigation' }}>{destinations.map((destination) => <TopNavItem {...item(destination)} key={destination.label} />)}</TopNav>}
          />
        }
      >
        <Page><PageHeader headingLevel={3} title={current} /></Page>
      </AppShell>
    </div>
  )
}

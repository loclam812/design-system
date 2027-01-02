import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ReactNode } from 'react'
import { BarChart, Combobox, CommandLoading, DatePicker, DateRangePicker, Dialog, DialogContent, DialogHeader, DialogTitle, FileUpload, FilterBar, FilterDateRange, FilterMultiSelect, german, LanguageProvider, MultiSelect, NumberInput, OtpInput, Pagination, SideNav, SideNavItem, Table, TableBody, TableHeader, TableLoading, TableRow, TableSelectHead, TimeField, VideoPlayer } from '../index.js'

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
  globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} }
})

const inGerman = (children: ReactNode) => render(<LanguageProvider language={german}>{children}</LanguageProvider>)

it('leaves out the text of CommandLoading when it is given null', () => {
  render(<CommandLoading>{null}</CommandLoading>)
  expect(screen.queryByText('Searching…')).not.toBeInTheDocument()
})

describe('LanguageProvider', () => {
  it('sets the words of the labels, and those that are props of their own', async () => {
    inGerman(<><Pagination showCount page={2} pageCount={3} onPageChange={() => {}} /><MultiSelect aria-label="Regionen" options={[{ value: 'by', label: 'Bayern' }]} value={[]} onValueChange={() => {}} /></>)
    expect(screen.getByRole('navigation', { name: 'Seitennavigation' })).toHaveTextContent('Seite 2 von 3')
    expect(screen.getByRole('combobox', { name: 'Regionen' })).toHaveTextContent('Auswählen')
    await userEvent.click(screen.getByRole('combobox', { name: 'Regionen' }))
    await userEvent.type(screen.getByRole('combobox', { name: 'Suchen' }), 'zz')
    expect(screen.getByText('Keine Ergebnisse für „zz“')).toBeInTheDocument()
  })

  it('gives way to what a component is given, and ignores a label that is explicitly undefined', () => {
    inGerman(
      <>
        <Pagination page={1} pageCount={2} onPageChange={() => {}} labels={{ nextPage: 'Vor', previousPage: undefined }} />
        <Combobox aria-label="Arzt" options={[]} placeholder="Bitte wählen" />
        <NumberInput aria-label="Preis" defaultValue={1234.5} locale="en-US" />
      </>,
    )
    expect(screen.getByRole('button', { name: 'Vor' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Vorherige Seite' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Arzt' })).toHaveTextContent('Bitte wählen')
    expect(screen.getByRole('spinbutton', { name: 'Preis' })).toHaveValue('1,234.5')
  })

  it('keeps the empty text of a combobox once something is searched', async () => {
    inGerman(<Combobox aria-label="Arzt" options={[{ value: 'a', label: 'Ana' }]} emptyText="Kein Arzt gefunden" />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Arzt' }))
    await userEvent.type(screen.getByRole('combobox', { name: 'Suchen' }), 'zz')
    expect(screen.getByText('Kein Arzt gefunden')).toBeInTheDocument()
  })

  it('writes dates and numbers its way, in the calendar too', async () => {
    const range = { from: new Date(2026, 9, 5), to: new Date(2026, 9, 9) }
    inGerman(
      <>
        <DatePicker aria-label="Termin" defaultValue={new Date(2026, 9, 5)} />
        <NumberInput aria-label="Preis" defaultValue={1234.5} />
        <DateRangePicker aria-label="Zeitraum" value={range} />
        <BarChart title="Umsatz" data={[{ label: 'Okt', value: 1234.5 }]} />
      </>,
    )
    expect(screen.getByRole('textbox', { name: 'Termin' })).toHaveValue('05.10.2026')
    expect(screen.getByRole('textbox', { name: 'Termin' })).toHaveAttribute('placeholder', 'TT.MM.JJJJ')
    expect(screen.getByRole('spinbutton', { name: 'Preis' })).toHaveValue('1.234,5')
    expect(screen.getByRole('combobox', { name: 'Zeitraum' })).toHaveTextContent('5. Okt. – 9. Okt. 2026')
    expect(screen.getByRole('group', { name: /höchster Wert Okt 1\.234,5/ })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Kalender öffnen/ }))
    expect(screen.getByRole('grid', { name: 'Oktober 2026' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Zum nächsten Monat' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Montag, 5\. Oktober 2026, ausgewählt$/ })).toBeInTheDocument()
  })

  it('reaches the parts inside a part: a dialog, a filter sheet, a count, a table', async () => {
    inGerman(
      <>
        <SideNav><SideNavItem href="#a" count={3}>Aufträge</SideNavItem></SideNav>
        <Table aria-label="Aufträge"><TableHeader><TableRow><TableSelectHead /></TableRow></TableHeader><TableBody><TableLoading colSpan={1} /></TableBody></Table>
        <OtpInput aria-label="Code" length={2} />
        <FilterBar onClearAll={() => {}}>
          <FilterMultiSelect label="Region" options={Array.from({ length: 9 }, (_, i) => ({ value: `${i}`, label: `R${i}` }))} value={[]} onValueChange={() => {}} />
          <FilterDateRange label="Datum" value={undefined} onValueChange={() => {}} />
        </FilterBar>
      </>,
    )
    expect(screen.getByRole('link', { name: 'Aufträge, 3 offen' })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Alle Zeilen auswählen' })).toBeInTheDocument()
    expect(screen.getByText('Wird geladen')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Ziffer 2 von 2' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Filter' }))
    const sheet = screen.getByRole('dialog', { name: 'Filter' })
    expect(sheet).toHaveTextContent('Auswählen')
    expect(sheet).toHaveTextContent('Zeitraum auswählen')
    expect(sheet).toHaveTextContent('Ergebnisse anzeigen')
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument()
  })

  it('writes the speeds of a video and the format of a time its way', async () => {
    inGerman(<><VideoPlayer title="Einrichtung" src="a.mp4" /><TimeField aria-label="Beginn" /></>)
    expect(screen.getByRole('spinbutton', { name: 'Beginn' })).toHaveAttribute('placeholder', 'HH:MM')
    await userEvent.click(screen.getByRole('button', { name: 'Einstellungen' }))
    expect(screen.getAllByRole('menuitemradio').map((item) => item.textContent)).toEqual(['0,5×', '0,75×', 'Normal', '1,25×', '1,5×', '2×'])
  })

  it('writes a file size with the decimal comma', () => {
    const onFiles = vi.fn()
    const { container } = inGerman(<FileUpload label="Datei" maxSize={1.5 * 1024 * 1024} onFiles={onFiles} />)
    return userEvent.upload(container.querySelector('input')!, new File([new Uint8Array(1.6 * 1024 * 1024)], 'a.png')).then(() => expect(onFiles.mock.calls[0]![1][0].reason).toBe('Größer als 1,5 MB'))
  })

  it('leaves English where there is no language', () => {
    render(<LanguageProvider><Pagination showCount page={1} pageCount={2} onPageChange={() => {}} /><Dialog open><DialogContent aria-describedby={undefined}><DialogHeader><DialogTitle>T</DialogTitle></DialogHeader></DialogContent></Dialog></LanguageProvider>)
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })
})

it('has a component that reads each part of the words', () => {
  const sources = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? sources(join(dir, entry.name)) : /(?<!\.test)\.tsx$/.test(entry.name) ? [readFileSync(join(dir, entry.name), 'utf8')] : []))
  const code = sources(join(import.meta.dirname, '../components')).join('\n')
  expect(Object.keys(german.words).filter((part) => !new RegExp(`use(?:Labels|Words)\\('${part}'`).test(code))).toEqual([])
})

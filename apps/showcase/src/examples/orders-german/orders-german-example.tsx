import {
  AppBar, AppShell, Badge, Button, Combobox, CommandGroup, CommandItem, CommandPalette, CommandPaletteTrigger, DatePicker, dateProblem, Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger, EmptyState, Field, FieldControl, FieldLabel, FieldMessage, FilterBar, FilterDateRange, FilterMultiSelect, FilterSelect, german, LanguageProvider, Link, ListLayout,
  NotificationCenter, NumberInput, Page, PageHeader, Pagination, SideNav, SideNavItem, Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow, toast,
} from 'baseplate-ui'
import { ClipboardList, Package, Plus, Search, Users } from 'lucide-react'
import { type MouseEvent, useContext, useRef, useState } from 'react'
import { InPreview } from '../_shared/preview-context'
import { categories, customers, orders, statusVariant } from './data'

const pageSize = 5
const choices = (names: readonly string[]) => names.map((name) => ({ value: name, label: name }))
const stay = (event: MouseEvent) => event.preventDefault()
const date = new Intl.DateTimeFormat(german.locale, { dateStyle: 'medium' })
const money = new Intl.NumberFormat(german.locale, { style: 'currency', currency: 'EUR' })

function NewOrder() {
  const [open, setOpen] = useState(false)
  const [customer, setCustomer] = useState('')
  const [delivery, setDelivery] = useState<Date | null>(null)
  const [tried, setTried] = useState(false)
  const today = new Date()
  const problem = dateProblem(delivery, { min: today })
  const deliveryError = !delivery ? 'Geben Sie ein Lieferdatum ein.' : problem === 'invalid' ? 'Geben Sie ein Datum wie 24.12.2027 ein.' : problem ? 'Das Lieferdatum liegt in der Vergangenheit.' : undefined
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus aria-hidden />Auftrag anlegen</Button></DialogTrigger>
      <DialogContent lang="de">
        <DialogHeader>
          <DialogTitle>Auftrag anlegen</DialogTitle>
          <DialogDescription>Sie können den Auftrag später noch ändern.</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            setTried(true)
            if (!customer || deliveryError) return
            setOpen(false)
            toast.success('Auftrag angelegt')
          }}
        >
          <DialogBody className="grid gap-4">
            <Field required error={tried && !customer ? 'Wählen Sie eine Kundin oder einen Kunden aus.' : undefined}>
              <FieldLabel>Kunde</FieldLabel>
              <FieldControl><Combobox options={choices(customers)} value={customer} onValueChange={setCustomer} clearable /></FieldControl>
              <FieldMessage />
            </Field>
            <Field required error={tried ? deliveryError : undefined}>
              <FieldLabel>Lieferdatum</FieldLabel>
              <FieldControl><DatePicker value={delivery} onValueChange={(next) => setDelivery(next)} min={today} /></FieldControl>
              <FieldMessage />
            </Field>
            <Field>
              <FieldLabel>Menge</FieldLabel>
              <FieldControl><NumberInput defaultValue={1000} min={1} /></FieldControl>
            </Field>
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">Abbrechen</Button></DialogClose>
            <Button type="submit">Auftrag anlegen</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function Orders() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<string>()
  const [category, setCategory] = useState<string[]>([])
  const [range, setRange] = useState<{ from: Date | undefined; to?: Date }>()
  const [page, setPage] = useState(1)
  const searchRef = useRef<HTMLInputElement>(null)
  const change = <Value,>(set: (value: Value) => void) => (value: Value) => {
    set(value)
    setPage(1)
  }
  const rows = orders.filter((order) =>
    (!status || order.status === status) && (category.length === 0 || category.includes(order.category)) && (!range?.from || order.placed >= range.from) && (!range?.to || order.placed <= range.to) &&
    order.customer.toLowerCase().includes(query.trim().toLowerCase()))
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const clear = () => {
    setQuery('')
    setStatus(undefined)
    setCategory([])
    setRange(undefined)
    setPage(1)
  }
  return (
    <ListLayout
      header={<PageHeader title="Aufträge" description="Aufträge der letzten Wochen" secondaryActions={[{ label: 'Exportieren', onSelect: () => toast('Export gestartet') }]} actions={<NewOrder />} />}
      toolbar={
        <FilterBar searchPlaceholder="Name der Kundin oder des Kunden" searchValue={query} onSearchChange={change(setQuery)} searchRef={searchRef} onClearAll={clear} results={rows.length}>
          <FilterSelect label="Status" options={choices(Object.keys(statusVariant))} value={status} onValueChange={change(setStatus)} />
          <FilterMultiSelect label="Kategorie" options={choices(categories)} value={category} onValueChange={change(setCategory)} />
          <FilterDateRange label="Bestelldatum" value={range} onValueChange={change(setRange)} />
        </FilterBar>
      }
      summary={rows.length > 0 && `${rows.length} von ${orders.length} Aufträgen`}
      pagination={rows.length > pageSize && <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />}
    >
      <Table aria-label="Aufträge">
        <TableHeader>
          <TableRow><TableHead>Auftrag</TableHead><TableHead>Kunde</TableHead><TableHead>Bestellt am</TableHead><TableHead numeric>Summe</TableHead><TableHead>Status</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableEmpty colSpan={5}>
              <EmptyState
                icon={<Search />}
                title="Keine Aufträge für diese Filter"
                description="Prüfen Sie die Schreibweise, oder löschen Sie die Filter."
                action={<Button size="sm" variant="outline" onClick={() => {
                  clear()
                  searchRef.current?.focus()
                }}>Filter löschen</Button>}
              />
            </TableEmpty>
          )}
          {rows.slice((page - 1) * pageSize, page * pageSize).map((order) => (
            <TableRow key={order.id}>
              <TableCell className="whitespace-nowrap"><Link href={`#${order.id}`} onClick={stay}>{order.id}</Link></TableCell>
              <TableCell>{order.customer}</TableCell>
              <TableCell>{date.format(order.placed)}</TableCell>
              <TableCell numeric>{money.format(order.total)}</TableCell>
              <TableCell><Badge variant={statusVariant[order.status]}>{order.status}</Badge></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListLayout>
  )
}

/** A whole page in German. The library's own words come from LanguageProvider; the page passes none of them. */
export function OrdersGermanExample() {
  const [searching, setSearching] = useState(false)
  const inPreview = useContext(InPreview)
  return (
    <LanguageProvider language={german}>
      <div lang="de" className="contents">
        <AppShell
          className="h-full"
          nav={
            <SideNav>
              <SideNavItem href="#auftraege" active count={4} onClick={stay}><ClipboardList aria-hidden />Aufträge</SideNavItem>
              <SideNavItem href="#kunden" onClick={stay}><Users aria-hidden />Kunden</SideNavItem>
              <SideNavItem href="#lager" onClick={stay}><Package aria-hidden />Lagerbestand</SideNavItem>
            </SideNav>
          }
          appBar={
            <AppBar
              search={<CommandPaletteTrigger onClick={() => setSearching(true)} />}
              actions={<NotificationCenter notifications={[{ id: 'n1', at: new Date(Date.now() - 3_600_000), href: '#auftraege', unread: true, title: 'Neuer Auftrag von Ana Weber' }]} onOpen={(_, event) => event.preventDefault()} />}
            />
          }
        >
          <Page><Orders /></Page>
        </AppShell>
        <CommandPalette open={searching} onOpenChange={setSearching} shortcut={!inPreview}>
          <CommandGroup heading="Seiten">
            <CommandItem value="auftraege">Aufträge</CommandItem>
            <CommandItem value="kunden">Kunden</CommandItem>
          </CommandGroup>
        </CommandPalette>
      </div>
    </LanguageProvider>
  )
}

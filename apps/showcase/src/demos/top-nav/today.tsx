import {
  AppBar, AppShell, Avatar, AvatarFallback, Button, Card, CardContent, Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle, DropdownMenu,
  DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, NotificationCenter, Page, PageHeader, RadioGroup, RadioGroupItem, Select, SelectContent,
  SelectItem, SelectTrigger, SelectValue, SideNav, SideNavItem, StatePage, TopNav, TopNavItem,
} from 'baseplate-ui'
import { CalendarDays, CloudOff, LayoutDashboard, Users } from 'lucide-react'
import { type MouseEvent, useEffect, useRef, useState } from 'react'

const words = {
  en: {
    today: 'Today', patients: 'Patients', team: 'Team', profile: 'Profile', language: 'Language', practice: 'Practice', waiting: (n: number) => `${n} to review`,
    failed: 'We couldn’t load this page', retry: 'Try again', opening: 'Loading page',
  },
  de: {
    today: 'Heute', patients: 'Patienten', team: 'Team', profile: 'Profil', language: 'Sprache', practice: 'Praxis', waiting: (n: number) => `${n} zu prüfen`,
    failed: 'Diese Seite konnte nicht geladen werden', retry: 'Erneut versuchen', opening: 'Seite wird geladen',
  },
}
const german = { openNavigation: 'Navigation öffnen' }
const germanShell = { skipToContent: 'Zum Inhalt springen', close: 'Schließen' }

const destinations = [
  { id: 'today', icon: LayoutDashboard },
  { id: 'patients', icon: Users, count: 4 },
  { id: 'team', icon: CalendarDays },
] as const

type PageId = (typeof destinations)[number]['id'] | 'profile'

export default function Today() {
  const [language, setLanguage] = useState<'en' | 'de'>('en')
  const [page, setPage] = useState<PageId>('today')
  const [pending, setPending] = useState<PageId | null>(null)
  const [slow, setSlow] = useState(false)
  const [failed, setFailed] = useState(false)
  const [choosingLanguage, setChoosingLanguage] = useState(false)
  const [languageInMenu, setLanguageInMenu] = useState(false)
  const teamFails = useRef(true)
  const content = useRef<HTMLDivElement>(null)
  const languageSwitch = useRef<HTMLButtonElement>(null)
  const userButton = useRef<HTMLButtonElement>(null)
  const arrived = useRef(false)
  const t = words[language]

  // Stands in for the router: a page takes 600ms, and Team fails the first time.
  useEffect(() => {
    if (!pending) return
    const progress = setTimeout(() => setSlow(true), 150)
    const arrival = setTimeout(() => {
      setFailed(pending === 'team' && teamFails.current)
      if (pending === 'team') teamFails.current = false
      arrived.current = true
      setPage(pending)
      setPending(null)
    }, 600)
    return () => {
      clearTimeout(progress)
      clearTimeout(arrival)
      setSlow(false)
    }
  }, [pending])

  useEffect(() => {
    if (!arrived.current) return
    arrived.current = false
    content.current?.querySelector<HTMLElement>('h1, h2, h3')?.focus()
  }, [page, failed])

  const open = (id: PageId) => (event?: MouseEvent) => {
    event?.preventDefault()
    setPending(id)
  }

  return (
    <div className="relative h-full" lang={language}>
      {slow && (
        <div role="status" className="absolute inset-x-0 top-0 z-10 border-t-2 border-primary motion-safe:animate-pulse">
          <span className="sr-only">{t.opening}</span>
        </div>
      )}
      <AppShell
        className="h-full"
        sidebar={false}
        topNavFrom={768}
        labels={language === 'de' ? germanShell : undefined}
        nav={
          <SideNav>
            {destinations.map(({ id, icon: Icon, ...rest }) => (
              <SideNavItem key={id} href={`#${id}`} active={page === id} count={'count' in rest ? rest.count : undefined} labels={{ count: t.waiting }} onClick={open(id)}>
                <Icon aria-hidden />
                {t[id]}
              </SideNavItem>
            ))}
          </SideNav>
        }
        appBar={
          <AppBar
            labels={language === 'de' ? german : undefined}
            brand={
              <a href="#today" onClick={open('today')} className="flex items-center gap-2 rounded-sm font-display font-semibold text-fg no-underline">
                <span aria-hidden className="grid size-7 place-items-center rounded-md bg-primary text-small text-primary-fg">P</span>
                <span className="@max-[640px]:sr-only">Praxis Mitte</span>
              </a>
            }
            nav={
              <TopNav>
                {destinations.map(({ id, ...rest }) => (
                  <TopNavItem key={id} href={`#${id}`} active={page === id} count={'count' in rest ? rest.count : undefined} labels={{ count: t.waiting }} onClick={open(id)}>
                    {t[id]}
                  </TopNavItem>
                ))}
              </TopNav>
            }
            actions={
              <>
                <Select defaultValue="mitte">
                  <SelectTrigger aria-label={t.practice} className="w-40 min-w-0"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mitte">Berlin, Mitte</SelectItem>
                    <SelectItem value="hafen">Hamburg, Hafen</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={language} onValueChange={(value) => setLanguage(value as 'en' | 'de')}>
                  <SelectTrigger ref={languageSwitch} aria-label={t.language} className="w-18 shrink-0 @max-[640px]:hidden"><SelectValue>{language.toUpperCase()}</SelectValue></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="de">Deutsch</SelectItem>
                  </SelectContent>
                </Select>
                <NotificationCenter label={language === 'de' ? 'Benachrichtigungen' : undefined} notifications={[]} />
                <DropdownMenu onOpenChange={(menuOpen) => menuOpen && setLanguageInMenu(!languageSwitch.current?.getClientRects().length)}>
                  <DropdownMenuTrigger asChild>
                    <Button ref={userButton} variant="ghost" size="sm" iconOnly aria-label="AH, Dr. Anna Hahn" className="shrink-0"><Avatar size="sm"><AvatarFallback>Anna Hahn</AvatarFallback></Avatar></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => open('profile')()}>{t.profile}</DropdownMenuItem>
                    {languageInMenu && <DropdownMenuItem onSelect={() => setChoosingLanguage(true)}>{t.language}</DropdownMenuItem>}
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            }
          />
        }
      >
        <div ref={content} aria-busy={slow || undefined}>
          {failed ? (
            <StatePage icon={<CloudOff />} headingLevel={3} title={t.failed} actions={<Button onClick={() => open(page)()}>{t.retry}</Button>} />
          ) : (
            <Page>
              <PageHeader headingLevel={3} title={t[page]} />
              <Card><CardContent>Praxis Mitte</CardContent></Card>
            </Page>
          )}
        </div>
      </AppShell>
      <Dialog open={choosingLanguage} onOpenChange={setChoosingLanguage}>
        <DialogContent
          aria-describedby={undefined}
          labels={language === 'de' ? { close: 'Schließen' } : undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            userButton.current?.focus()
          }}
        >
          <DialogHeader><DialogTitle>{t.language}</DialogTitle></DialogHeader>
          <DialogBody>
            <RadioGroup aria-label={t.language} value={language} onValueChange={(value) => setLanguage(value as 'en' | 'de')}>
              <RadioGroupItem value="en" label="English" />
              <RadioGroupItem value="de" label="Deutsch" />
            </RadioGroup>
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  )
}

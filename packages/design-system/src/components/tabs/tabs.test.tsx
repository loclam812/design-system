import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs.js'

function Example() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Patient">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="visits">Visits</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview panel</TabsContent>
      <TabsContent value="visits">Visits panel</TabsContent>
    </Tabs>
  )
}

describe('Tabs', () => {
  it('shows the active panel and marks the active tab', () => {
    render(<Example />)
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Overview panel')
  })

  it('moves between tabs with the arrow keys', async () => {
    render(<Example />)
    screen.getByRole('tab', { name: 'Overview' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Visits' })).toHaveFocus()
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Visits panel')
  })

  it('skips a disabled tab with the arrow keys', async () => {
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b" disabled>B</TabsTrigger>
          <TabsTrigger value="c">C</TabsTrigger>
        </TabsList>
      </Tabs>,
    )
    screen.getByRole('tab', { name: 'A' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'C' })).toHaveFocus()
  })

  it('scrolls the list horizontally and underlines the active tab', () => {
    render(<Example />)
    expect(screen.getByRole('tablist')).toHaveClass('overflow-x-auto')
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveClass('data-[state=active]:border-primary')
  })

  it('takes focus without the keyboard frame on a mouse click, and still selects the tab', async () => {
    render(<Example />)
    const visits = screen.getByRole('tab', { name: 'Visits' })
    const focus = vi.spyOn(visits, 'focus')
    await userEvent.click(visits)
    expect(focus).toHaveBeenCalledWith({ focusVisible: false })
    expect(visits).toHaveAttribute('aria-selected', 'true')
    expect(visits).toHaveFocus()
  })

  it('draws the focus frame over the underline, not on top of it', () => {
    render(<Example />)
    const tab = screen.getByRole('tab', { name: 'Overview' })
    expect(tab).toHaveClass('focus-visible:ring-2', 'focus-visible:ring-inset')
    expect(tab.className).not.toMatch(/focus-visible:outline-[0-9]/)
  })

  it('puts a 16px gap between the tab list and the panel', () => {
    render(<Example />)
    expect(screen.getByRole('tabpanel')).toHaveClass('pt-4')
    expect(screen.getByRole('tabpanel').className).not.toContain('text-fg-muted')
  })
})

describe('Tabs focus', () => {
  it('moves from the active tab into its panel with Tab', async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.tab()
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('tabpanel')).toHaveFocus()
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './accordion.js'

function Sample(props: { type: 'single' | 'multiple'; defaultValue?: string | string[] }) {
  const items = (
    <>
      <AccordionItem value="a"><AccordionTrigger>Allergies</AccordionTrigger><AccordionContent>Penicillin</AccordionContent></AccordionItem>
      <AccordionItem value="b"><AccordionTrigger>Medication</AccordionTrigger><AccordionContent>Ibuprofen</AccordionContent></AccordionItem>
    </>
  )
  return props.type === 'single'
    ? <Accordion type="single" collapsible defaultValue={props.defaultValue as string | undefined}>{items}</Accordion>
    : <Accordion type="multiple" defaultValue={props.defaultValue as string[] | undefined}>{items}</Accordion>
}

describe('Accordion', () => {
  it('opens and closes with the keyboard', async () => {
    render(<Sample type="single" />)
    const trigger = screen.getByRole('button', { name: 'Allergies' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await userEvent.tab()
    expect(trigger).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Penicillin')).toBeVisible()
    await userEvent.keyboard(' ')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('moves focus between triggers with the arrow keys', async () => {
    render(<Sample type="single" />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: 'Medication' })).toHaveFocus()
  })

  it('single mode closes the other item', async () => {
    render(<Sample type="single" defaultValue="a" />)
    await userEvent.click(screen.getByRole('button', { name: 'Medication' }))
    expect(screen.getByRole('button', { name: 'Allergies' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('multiple mode keeps several items open', async () => {
    render(<Sample type="multiple" defaultValue={['a']} />)
    await userEvent.click(screen.getByRole('button', { name: 'Medication' }))
    expect(screen.getByRole('button', { name: 'Allergies' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Medication' })).toHaveAttribute('aria-expanded', 'true')
  })
})

describe('Accordion structure for assistive tech', () => {
  it('puts each title in a heading and names the open panel by it', async () => {
    render(<Sample type="single" />)
    expect(screen.getByRole('heading', { name: 'Allergies' })).toContainElement(screen.getByRole('button', { name: 'Allergies' }))
    const trigger = screen.getByRole('button', { name: 'Allergies' })
    await userEvent.click(trigger)
    expect(screen.getByRole('region', { name: 'Allergies' })).toHaveTextContent('Penicillin')
    expect(trigger).toHaveAttribute('aria-controls', screen.getByRole('region', { name: 'Allergies' }).id)
  })

  it('jumps to the first and last title with Home and End', async () => {
    render(<Sample type="single" />)
    await userEvent.tab()
    await userEvent.keyboard('{End}')
    expect(screen.getByRole('button', { name: 'Medication' })).toHaveFocus()
    await userEvent.keyboard('{Home}')
    expect(screen.getByRole('button', { name: 'Allergies' })).toHaveFocus()
  })
})

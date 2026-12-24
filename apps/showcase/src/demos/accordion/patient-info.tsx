import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from 'baseplate-ui'

export default function PatientInfo() {
  return (
    <Accordion type="multiple" defaultValue={['allergies']}>
      <AccordionItem value="allergies">
        <AccordionTrigger>Allergies</AccordionTrigger>
        <AccordionContent>Penicillin (severe), latex (mild).</AccordionContent>
      </AccordionItem>
      <AccordionItem value="medication">
        <AccordionTrigger>Current medication</AccordionTrigger>
        <AccordionContent>Ibuprofen 400 mg as needed.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="history">
        <AccordionTrigger>Visit history</AccordionTrigger>
        <AccordionContent>Last visit on 12 Oct 2026: annual check-up.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="billing" disabled>
        <AccordionTrigger>Billing (no access)</AccordionTrigger>
        <AccordionContent>Invoices and payments.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

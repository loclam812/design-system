import { Alert, AlertDescription, AlertTitle, Button } from 'design-system'
import { useState } from 'react'

export default function Dismissible() {
  const [shown, setShown] = useState(true)
  return shown ? (
    <Alert className="max-w-lg" onDismiss={() => setShown(false)}>
      <AlertTitle>New: export to CSV</AlertTitle>
      <AlertDescription>Every list can now export what it shows.</AlertDescription>
    </Alert>
  ) : (
    <Button variant="outline" onClick={() => setShown(true)}>Show the alert again</Button>
  )
}

import { Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from 'design-system'

export default function Patient() {
  return (
    <Card className="max-w-85">
      <CardHeader>
        <CardTitle>Anna Meyer</CardTitle>
        <CardDescription>Next visit Monday, 09:30</CardDescription>
      </CardHeader>
      <CardContent><p className="text-body">Follow-up after the knee operation.</p></CardContent>
      <CardFooter className="justify-end">
        <Button size="sm" variant="outline">Reschedule</Button>
        <Button size="sm">Open record</Button>
      </CardFooter>
    </Card>
  )
}

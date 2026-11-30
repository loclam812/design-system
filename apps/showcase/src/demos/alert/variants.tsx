import { Alert, AlertDescription, AlertTitle } from 'design-system'

export default function Variants() {
  return (
    <div className="grid max-w-xl gap-3">
      <Alert variant="info"><AlertTitle>Heads up</AlertTitle><AlertDescription>The schedule syncs every 5 minutes.</AlertDescription></Alert>
      <Alert variant="success"><AlertTitle>Saved</AlertTitle><AlertDescription>Your changes are live.</AlertDescription></Alert>
      <Alert variant="warning"><AlertTitle>Review needed</AlertTitle><AlertDescription>2 referrals have no recipient.</AlertDescription></Alert>
      <Alert variant="danger" live><AlertTitle>Unsaved changes</AlertTitle><AlertDescription>Save before leaving this page.</AlertDescription></Alert>
    </div>
  )
}

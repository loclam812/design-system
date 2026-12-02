import { Link } from 'design-system'

export default function Placements() {
  return (
    <div className="grid max-w-md gap-4 text-body">
      <p>
        Read the <Link href="#refunds" inline>refund policy</Link> before you pay. Questions go to the{' '}
        <Link href="https://help.example.com" target="_blank" inline>help centre</Link>.
      </p>
      <Link href="#orders">Open the orders</Link>
      <Link href="https://status.example.com" target="_blank">Service status</Link>
    </div>
  )
}

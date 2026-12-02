import { Tag, TagGroup } from 'design-system'

const topics = ['Billing', 'Invoices', 'Refunds', 'Shipping', 'Returns', 'Accounts', 'Security', 'Integrations', 'API', 'Exports', 'Reports', 'Ansprechpartner Buchhaltung und Mahnwesen']

export default function Many() {
  return (
    <div className="max-w-sm">
      <TagGroup aria-label="Topics" maxRows={2}>
        {topics.map((topic) => <Tag key={topic} id={topic}>{topic}</Tag>)}
      </TagGroup>
    </div>
  )
}

# State page

Use when a page cannot show its content: not found, forbidden, an error, or nothing yet.

- Use StatePage for a whole page that failed or is unavailable, and EmptyState for a region with no data.
- Say what happened, whether data is safe, and offer one way forward.
- Show a reference code for server errors so support can find the request.
- Render the state inside the page area so the app navigation stays around it.

`state-page.tsx`:

```tsx
import {
  Button, EmptyState, Page, PageHeader, SegmentedControl, SegmentedControlItem, StatePage,
} from 'baseplate-ui'
import { Inbox } from 'lucide-react'
import { useState } from 'react'

const failures = {
  'not-found': {
    code: '404',
    title: "We can't find that page",
    description: 'It may have moved, or the link is out of date. Go back to the dashboard.',
    action: 'Back to the dashboard',
  },
  forbidden: {
    code: '403',
    title: "You don't have access to this page",
    description: 'Ask a workspace administrator to add you to the team.',
    action: 'Back to the dashboard',
  },
  error: {
    code: 'Reference 7F3A-91C2',
    title: "We couldn't load this page",
    description: 'Your data is safe. Check your connection and try again.',
    action: 'Try again',
  },
}

type Case = keyof typeof failures | 'empty'

export default function StateScreen() {
  const [current, setCurrent] = useState<Case>('not-found')

  return (
    <Page>
      <SegmentedControl className="w-fit" aria-label="State" value={current} onValueChange={(value) => setCurrent(value as Case)}>
        <SegmentedControlItem value="not-found">Not found</SegmentedControlItem>
        <SegmentedControlItem value="forbidden">Forbidden</SegmentedControlItem>
        <SegmentedControlItem value="error">Error</SegmentedControlItem>
        <SegmentedControlItem value="empty">Empty</SegmentedControlItem>
      </SegmentedControl>
      {current === 'empty' ? (
        <>
          <PageHeader title="Documents" />
          <EmptyState
            icon={<Inbox />}
            title="No documents yet"
            description="Contracts and invoices appear here once they are uploaded."
            action={<Button size="sm" variant="outline">Upload a document</Button>}
          />
        </>
      ) : (
        <StatePage
          code={failures[current].code}
          title={failures[current].title}
          description={failures[current].description}
          actions={<Button>{failures[current].action}</Button>}
        />
      )}
    </Page>
  )
}
```

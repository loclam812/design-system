import { CommentThread } from 'design-system'

export default function States() {
  return (
    <div className="grid gap-8 p-4 md:grid-cols-3">
      <CommentThread aria-label="Comments, loading" comments={[]} loading onSend={() => {}} />
      <CommentThread aria-label="Comments, empty" comments={[]} onSend={() => {}} />
      <CommentThread aria-label="Comments, error" comments={[]} error onReload={() => {}} onSend={() => {}} />
    </div>
  )
}

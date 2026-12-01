/** Renders the `backticked` parts of a rule line as code. */
export function InlineCode({ text }: { text: string }) {
  return text.split(/`([^`]+)`/).map((part, index) => (index % 2 ? <code key={index} className="font-mono text-[0.92em]">{part}</code> : part))
}

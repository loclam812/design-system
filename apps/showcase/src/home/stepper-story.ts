import graph from '../../../../packages/design-system/src/components/stepper/design-graph.md?raw'
import tests from '../../../../packages/design-system/src/components/stepper/stepper.test.tsx?raw'
import rules from '../generated/rules.json'

const match = (source: string, pattern: RegExp) => source.match(pattern)?.[1]?.trim() ?? ''

/** One Stepper decision followed from the design graph to the test, quoted from the files themselves. */
export const stepperStory = {
  question: match(graph, /^### 3\. (.+)$/m),
  why: match(graph, /^Why hard: (jumping.+)$/m),
  decision: match(graph, /^3\. (Done steps.+?)\s*Recommended: \w+\.$/m),
  rule: rules.Stepper.find((line) => line.startsWith('Only done steps')) ?? '',
  test: match(tests, /it\('(lets people go back[^']*)'/),
}

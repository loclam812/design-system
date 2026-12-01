import { stepperStory } from './stepper-story'

describe('stepperStory', () => {
  it('quotes every step of the decision from the files', () => {
    expect(stepperStory).toEqual({
      question: 'Can people jump to a done step',
      why: 'jumping back is handy, but jumping forward would skip validation.',
      decision: 'Done steps are links in the full list; upcoming steps are not.',
      rule: 'Only done steps can be chosen, through `onStepSelect`; values the person typed are kept when they go back.',
      test: 'lets people go back to a done step, never forward to an upcoming one',
    })
  })
})

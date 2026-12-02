/** Popover-like overlays: fade and scale in from the side they open on, out faster. */
export const floatingMotion =
  'data-[state=open]:animate-float-in data-[state=delayed-open]:animate-float-in data-[state=instant-open]:animate-float-in data-[state=closed]:animate-float-out data-[side=bottom]:[--float-y:-4px] data-[side=top]:[--float-y:4px] data-[side=left]:[--float-x:4px] data-[side=right]:[--float-x:-4px]'

/** Centered dialogs: fade and scale in, out faster. */
export const dialogMotion = 'data-[state=open]:animate-dialog-in data-[state=closed]:animate-dialog-out'

/** The scrim behind a dialog or sheet. */
export const scrimMotion = 'data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out'

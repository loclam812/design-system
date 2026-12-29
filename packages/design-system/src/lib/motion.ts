/** Fade and scale in from the side it opens on. Alone, for a Tooltip: one that fades out is still the top layer and takes the Escape meant for the Dialog under it. */
export const floatInMotion =
  'data-[state=open]:animate-float-in data-[state=delayed-open]:animate-float-in data-[state=instant-open]:animate-float-in data-[side=bottom]:[--float-y:-4px] data-[side=top]:[--float-y:4px] data-[side=left]:[--float-x:4px] data-[side=right]:[--float-x:-4px]'

/** Popover-like overlays: in as above, out faster. */
export const floatingMotion = `${floatInMotion} data-[state=closed]:animate-float-out`

/** Centered dialogs: fade and scale in, out faster. */
export const dialogMotion = 'data-[state=open]:animate-dialog-in data-[state=closed]:animate-dialog-out'

/** The scrim behind a dialog or sheet. */
export const scrimMotion = 'data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out'

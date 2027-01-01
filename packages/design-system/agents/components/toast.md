# Toaster

Short, non-blocking feedback after an action. Mount one Toaster, call toast().

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/toast/toast.d.ts`.

Exports: `Toaster`.

- Confirms an action the user just took; it never asks for a response.
- Closes by itself after about 4 seconds. A problem the user must act on is an Alert or a dialog.
- A toast with an `action` (Undo) stays until people act or close it.
- Bottom right, at most 3 stacked.
- While a BottomNav shows, toasts rise above it, so neither is hidden. A product that passes its own `offset` or `mobileOffset` adds `var(--bottom-nav-height, 0px)` to its bottom value.
- Render one Toaster near the app root; call `toast.success('Saved')` from anywhere.
- In forced colors (Windows contrast themes) icons take the text colour: the tone is told by the icon shape and the words, not by hue.
- Accessibility: Sonner renders one `region` named "Notifications" that is a polite live region (`aria-live="polite"`), so each toast is announced without taking focus; Alt+T moves focus into it; a toast with an `action` has real buttons (the action and a close button named "Close toast") and stays until used; the status icons are hidden from assistive tech, and the words carry the meaning, not the colour.

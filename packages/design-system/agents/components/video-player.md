# VideoPlayer

One video to watch, stop, replay and jump through by named moments, with captions, speed and full screen.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/video-player/video-player.d.ts`.

Exports: `VideoPlayer`.

- For one video in a page or a Dialog (`size="xl"`). Not for live streams, playlists, advertisements, protected content, uploading or editing. A still picture that opens a video is a MediaThumbnail.
- The product gives the title, the sources, the poster, the markers (name, start, maybe end) and the captions with their language names. Captions, a transcript and a described version (WCAG 1.2.2, 1.2.3, 1.2.5) are the product's to make.
- The controls are the library's own and sit under the picture, always there. In full screen they are over it and go after 3 seconds while playing, until a key, a move or a tap; they stay while the menu or the moments are open.
- Every button stays at 320px, 10 seconds back and forward too; below 480px the times move to the ends of the seek bar and there is no volume bar.
- Seek bar: marks over the rail are not buttons; the list carries the names, and the bubble names the mark under the pointer. A press lands where it is pressed; dragging moves the video on release, and Escape gives the drag up.
- The moments are a list of the player's own buttons, beside the video from 900px (688px on a Lightbox's stage) and else below it, 5 and a half rows high. The playing row is the marker that started last and is not over. A marker plays from its start, also while paused or ended.
- The list scrolls along until the person scrolls it; "Follow the video" turns that on again. Nothing is read aloud as markers pass; only "Loading" and errors are.
- The video is shown whole, never cropped, at most 75% of the window high; `--video-max-height` on an ancestor gives another limit, such as 75% of a viewer's stage.
- Streams that the browser cannot play need the product's library, attached through `videoRef`.
- Two errors: "The connection was lost" when it fails after the video was ready, else "This video cannot be played", both with Try again. Add `errorReason`, set `canRetry={false}` where trying cannot help, or `status="removed"`.
- It never starts on page load. `autoPlay` only right after the press that opened it; when the browser refuses, the video waits for Play.
- Keys work while focus is in the player and its menu is closed: k (and Space on the seek bar) play or pause, m sound, c captions, f full screen, j and l 10 seconds, Ctrl (Option on a Mac) with ← → previous and next marker, ← → on the seek bar 5 seconds (1 under a minute), with Shift ten times that.
- Speed (0.5 to 2 times) and caption language are radio items in one menu and act at once.
- Captions are drawn by the browser in its own look. The CC button turns on the language chosen last, else the page's, else the first.
- Before Play only the length is fetched.
- A press on the picture plays or pauses and moves focus to the player; in full screen a tap only shows or hides the controls.
- On an iPhone the full screen button opens the browser's own player, without marks and list.
- Right-to-left: the seek bar, the times and the back, play and forward buttons stay left to right; the rest mirrors.
- In full screen a Moments button opens the list as a panel beside the picture.
- Left out on purpose: seek pictures, the downloaded part, frame steps, remembering or sharing a place, one player pausing another.
- In forced colors (Windows contrast themes) the playing row has a Highlight bar at its start, and the plates get an edge.
- Accessibility: a `group` named by `title`; every control is a button with a name and a tooltip; the seek bar is a `slider` whose value is spoken as a time; the moments are a list of buttons, one Tab stop, where ↑ ↓ Home End move and the playing one has `aria-current`; "Loading" and errors are `role="status"`; full screen keeps the hidden controls in the accessibility tree.

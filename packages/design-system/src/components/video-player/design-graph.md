# Design graph: video player

## 1. Job
People watch one video in a page or a Dialog, stop and replay it, and jump to a named moment or stretch of it. Places:
- `apps/showcase/src/layouts/detail-page.tsx`: a clip from the Documents tab opens in a Dialog, or plays in its Card (assumed).
- `apps/showcase/src/layouts/split-page.tsx`: the clip a customer sent plays inside the open ticket (assumed).
- `apps/showcase/src/examples/patient-record/patient-record-example.tsx`: a long recording with its moments (assumed).

Out of scope: live streams, playlists and "up next", advertisements, protected content, uploading, editing.

## 2. Existing pieces
- `MediaThumbnail`: fits partly. Its rules say "not a player", but as a plain picture it is the poster, with the plate, and it has
  the states being made, failed and removed. It stops at 760px wide (16:9), a limit the player must lift.
- `Slider`: fits partly as the seek bar: thumb, touch, forced colors. It needs five changes, in it or around it: marks; a spoken
  value (now "526", not "8 minutes 46 seconds"); an arrow step apart from the pointer's (one `step` rounds both, so with 5s
  arrows a drag lands on every fifth second only); Esc to cancel a drag; 24px of height (it has 20px).
- `Button` (`ghost`, `iconOnly`) with `Tooltip`: fits every control. `Spinner`: fits for waiting; it is silent.
- `DropdownMenu`: fits partly for speed and captions: it has radio items, but its rule says choosing a value is a Select.
  It and `Tooltip` always open in the page's body, so in full screen nobody would see them: hard cell 3.
- `Dialog`: fits as a frame, but its widest size is 560px, which leaves a 518 × 291px picture: decision 15.
- `List`, `SplitList`: do not fit the markers fully: hard cell 7. List rows open only as links, and only a selected row is marked.
  SplitList has one Tab stop, ↑ ↓ Home End and a current row, but its rows are links to records and cut a title after one line.
- `ScrollArea`: not used: it adds a border and a Tab stop, and the rows already scroll by keyboard, as in SplitLayout.
- `Switch`: fits "Follow the video", which acts at once. `Timeline`, `Tabs`, `Progress`, `EmptyState`: do not fit: events by date;
  views of one object; takes no input; with no markers there is simply no list.

## 3. Dimensions
| dimension | values | example |
| --- | --- | --- |
| Shape | wide 16:9, tall 9:16, square, 4:3 | a phone clip is tall |
| Container width | 900px and up, below that, below 480px, 320px (286px inside a Card), full screen | |
| Playback | not started, loading, playing, paused, stalled, ended | |
| Media | ready, no poster, connection lost, cannot be played, being made, removed; a file or an adaptive stream | |
| Length | seconds, minutes, hours, not known yet | "0:06"; "8:46"; "2:03:45" is 49px wide |
| Markers | 0, 1, typical 6, dozens; moments, stretches, overlapping; loading, failed | 40 marks on 286px: one every 7px |
| Marker name | short, long, German | "Reader on"; "Lesegerät einschalten und verbinden" |
| Captions, sound | none, one language, several; sound on, off, none | an iPhone lets no page set the volume |
| Interaction, input | rest, hover, focus-visible, pressed, dragging, disabled (seek bar only); pointer, keyboard, screen reader, touch | no text field, so no 16px rule |
| Mode and theme | light, dark, three tenants, forced colors, reduced motion, right-to-left | |

## 4. States and transitions
| from | event | to |
| --- | --- | --- |
| being made | it is ready / making it fails | not started, focus on the box moves to Play / failed to be made |
| not started | Play, a press on the picture, or a marker | loading, from there; Play becomes Pause and keeps focus |
| not started | the product starts it and the browser refuses | stays not started: hard cell 11 |
| loading, stalled | enough has arrived / Pause | playing / paused, and it does not start later by itself |
| playing | the data runs out | stalled: last frame, "Loading" on the plate after 300ms |
| playing | Pause, k, a press on the picture (decision 24), the system stops it | paused; Play goes on |
| playing, paused | a seek | the same state at the new time; stalled first when it is not there yet |
| playing, paused, ended | a marker | playing from its start (decision 23); stalled first when it is not there yet |
| dragging the seek bar | release / Esc | seeks there / back to where it was; the video does not move while dragging |
| playing | the end | ended; full screen stays |
| ended | Play again / a seek | playing from 0:00 / paused there |
| loading to ended, once it was ready | the connection fails for good | connection lost, at the same time; bar and list stay |
| connection lost | Try again | loading at that time; focus moves to Play |
| not started to ended | the browser cannot use the source, or cannot decode a damaged file later | cannot be played |
| any | the product says it was removed | removed; playback stops |
| cannot be played, removed | on entering | full screen ends; focus that was in the player: to Try again, else the box |
| cannot be played | Try again, or a new source | loading from 0:00 (the same second would fail again); focus moves to Play |
| removed, failed to be made | the product gives the video again | not started |
| list follows | the person scrolls it, or turns the Switch off / keyboard focus enters it | held still / rests until the focus leaves |
| list held still | the Switch "Follow the video" is turned on | follows, scrolled to the playing row; focus stays |
| in the page | full screen button or f | full screen; focus stays where it was |
| full screen | the button, f, Esc, a swipe down on an iPad | in the page, same time; a Dialog should stay until the next Esc (check) |
| full screen | Moments / Moments again, or a moment | panel, focus on the playing row / no panel, focus on the button |
| in the page | Small window in the menu | small window; Bring back or its own close button: in the page |
| any, in a Dialog | the Dialog closes | playback stops; focus returns to what opened it |

## 5. Distinct states
### not started, 900px and up, with markers
```
┌────────────────────────┐ Moments              list 280px, as high
│    (poster)            │ 0:00  Unpacking      as the picture
│▶ 8 min 46 s            │ 1:12  Reader on      MediaThumbnail, plain
└────────────────────────┘ 2:40  Pairing        picture with its plate
 ●───╷─────▬▬▬▬───────╷──                       Slider + marks; ghost
[↶][▶][↷][♪]━━ 0:00 / 8:46   [CC][⚙][⛶]         Buttons, Tooltips
```
### playing, captions on
```
│ ▐Hold the reader flat.▌│ 0:00  Unpacking      the browser draws the caption
└────────────────────────┘ 1:12▶ Reader on      soft fill, bold and ▶: the
 ━━━━╿━●───▬▬▬▬───────╷──  2:40  Pairing        one being played; its mark is
[↶][⏸][↷][♪]━━ 1:40 / 8:46   [CC][⚙][⛶]         taller, `primary`; CC: other icon
```
### seek bar: hover, focus, dragging
```
         [2:40 Pairing]          time and name, plate `fg` / `bg`; it follows
 ━━━━╿━━━━━▬◉▬▬───────╷──        the finger; Slider's own focus ring; 24px high
```
### below 480px, hours long
```
└──────────────────────────┘  the times move to the ends of the bar,
1:12:08 ━━━●─╷▬▬─╷── 2:03:45  about 170px of bar inside a Card
[↶][⏸][↷][♪]     [CC][⚙][⛶]   same buttons, no volume bar
▶ 1:10:00  Lesegerät einschalten  the list goes below;
           und verbinden          names wrap to 2 lines
```
### dozens of markers, the list held still
```
╷╷╷▬▬╷╷╷╷▬▬▬╷╿╷╷╷▬▬╷╷╷  marks may touch; the list carries the names
│ Follow the video (○) │  Switch, only when the list can scroll
│ 1:30  First check  █ │  its own scroll box, 5½ rows (assumed) below the
│ 1:44  Second ch…   ▼ │  video; the ▶ may be out of view; page never moves
```
### tall
```
│░░░░┌──────┐░░░░│ 0:00 Unpacking   whole picture, never cropped, at most
│░░░░│(video)│░░░│ 0:12 Reader on   75% of the window high; `surface-3`
 ━━━●──────╷─────                   beside it; the bar keeps the column
```
### loading, stalled
```
│ (poster, or the last frame)  │  the plate changes its words; Spinner after 300ms,
│◌ Loading                     │  role=status; no length yet: "0:00 / –", seek disabled
```
### connection lost
```
│  ⚠ The connection was lost   │  box `surface-3`, icon `danger`, words `fg`,
│        [Try again]           │  role=status; Button outline; bar, list stay
```
### cannot be played, being made, removed
```
│ ⚠ This video cannot be played [Try again] │  the product may give the reason; no bar; plain list
│ ◷ Still being made                        │  MediaThumbnail's icons and words
│ ⊘ No longer available                     │  no list, never the old picture
```
### settings menu
```
│ Speed      ● Normal    1.5×   │  DropdownMenu radio items, 0.5 to 2× (assumed)
│ Captions   Off  ● English  DE │  only when there are captions
│ Small window                  │  only where the browser has it
```
### full screen, the Moments panel open
```
███████████████┌ Moments ──────┐  black behind the picture (the browser's)
█   (video)    │ 1:12▶ Reader… │  panel: the same list, 280px, `surface`
█ ━━●───╷── [↶][⏸][↷] 1:40 [☰] █  bar: solid `surface`, gone after 3s (assumed)
```
### full screen on an iPhone
```
│ the browser's own player │  no marks, no list; captions, time and speed carry over (assumed, check)
```
### small window
```
│▶ Playing in a small window   │  plate; the box keeps its size
│        [Bring back]          │  Button outline; the bar still works
```
Other combinations:
- paused, ended: same as playing because only the first button changes, to Play or "Play again"; the last frame stays. Captions
  off: same, CC has its other icon and name. The browser refuses to start it: same as not started.
- sound off: same as playing because only the icon (a cross), the name "Turn sound on" and the volume bar (at 0) change. Moving
  that bar turns sound on; the button brings the last volume back; ← → move it by 10% (assumed). No sound track: no button.
- 4:3, a Dialog, 480 to 899px: same as wide because only the box changes, and below 900px the list is below. A square reaches 75%
  of the window's height in most columns: same as tall. In a Lightbox: the same, with its stage as the window.
- one marker: same as playing, a list of one. No markers: same without list and marks. No captions: no CC button, no menu group.
- markers loading: same without marks, with Skeleton rows. Failed: "The moments could not be loaded" and Try again in the list's
  place; the video plays on. No length yet: no marks, as a mark has no place yet; the list works.
- no poster, or a failed one: same as not started (MediaThumbnail's film icon). A few seconds long: only the arrow step changes.
- failed to be made: same as being made because only MediaThumbnail's icon and words change; the product's Retry sits beside.
- touch: same as each state because every button is 32 to 36px, the seek bar 24px high, and hover adds only the bubble.
- full screen on an iPad: same as full screen, but the browser lays its own button over it, and no page can remove it.
- dark, tenants: same as each state because of tokens: every mark is at least 5.1:1 on `surface` in all six themes.
- forced colors: same as each state because none rests on a fill: the played part is solid in an outlined rail, marks are
  `CanvasText`, the playing row has a Highlight bar at its start as in SplitList and its ▶, and plates get an edge.
- reduced motion: same as each state because only fades and smooth scrolling go. Right-to-left: hard cell 12.

## 6. Hard cells
### 1. Our own controls, the browser's, or a player library
Why hard: no design system read has a player, and WAI says "usually it's best to use one of these existing players".
- a. Our controls around a `video`, from existing pieces: `[video][our bar + marks]`. Cost: the most to build, five changes to
  Slider, and testing with screen readers and real phones is ours at every release.
- b. The browser's controls and a marker strip below: `[video + its bar][╷ ▬▬ ╷]`. Cost: two bars, no marks on the real one; look,
  words and keys differ per browser and ignore the tenants.
- c. A player library (Media Chrome, Able Player) with our tokens: `[their player]`. Cost: a dependency and a second way to style.
  It has the keys, and Media Chrome has chapter segments on the bar, but not overlaps or single moments.
- Recommended: a, against WAI's advice, for what c lacks: overlaps and moments on the bar, and the parts, words and tenants of
  the page. If plain chapters are enough, take c. For a quick first version take b: cells 2 to 5, 13 and decisions 14, 16, 24
  go; 6 and 12 stay for the strip, which must run the way the browser's bar does.
### 2. The controls: under the picture or over it
Why hard: over the picture is the habit, but white on our `scrim` over a white picture is only 2.95:1 in light mode.
- a. Under it, always there: `[video] / [bar]`. Cost: about 72px more height (assumed), and it looks less like a film.
- b. Over it, hidden while playing: `[video ▁bar▁]`. Cost: it covers the captions and about 40% of a 180px-high picture at 320px,
  and touch needs one tap to show it and one to use it.
- Recommended: a. Nothing hides, captions stay free, and the existing pieces work on `surface` as they are.
### 3. The controls in full screen
Why hard: there the picture should be alone, but controls that vanish are lost for keyboard and screen reader users.
- a. Over it, gone after 3s without input (assumed) while playing: `[video ▁bar▁]`; any key, move or tap brings it back, and screen
  readers always reach it, as in Able Player. Cost: a timer; captions must move up while it shows (check in each browser).
- b. Under the picture, always: `[video] / [bar]`. Cost: about 72 of 390px on a phone on its side; captions stay free.
- Recommended: a. The timer rests while a menu or the panel is open; both, and Tooltip, must open inside the player, as Dialog can.
### 4. Full screen on an iPhone
Why hard: only the video itself can go full screen there: MDN's data for the page's own way says "not on iPhone".
- a. The button opens the browser's player: `[iPhone player]`. Cost: its look, no marks and no list until people come back.
- b. We fill the page instead: `[address bar][video][bar]`. Cost: the browser's bars stay; not really full screen.
- c. No button there: `[⏸][♪] [CC][⚙]`. Cost: a wide clip stays 390px wide, and people look for the button.
- Recommended: a. Not tried yet: that our button opens it, and that captions, time and speed carry over. Check before building.
### 5. What stays at 320px
Why hard: seven 36px buttons (two jump 10 seconds) need 276px with 4px gaps, "1:12:08 / 2:03:45" 110px; a Card there has 286px.
- a. All stay, the times move to the ends of the bar: `1:12 ━●━ 2:03`. Cost: about 170px of bar, 44 seconds a pixel in that video.
- b. Captions go into the menu: `[↶][⏸][↷][♪] [⚙][⛶]`. Cost: two presses for what the players read put first.
- c. No 10-second buttons at any width, only keys: `[⏸][♪] [CC][⚙][⛶]`. Cost: by touch nobody can go back a few words.
- Recommended: a; Able Player has both 10-second buttons. The volume bar needs 480px and a browser that sets volume; mute stays.
### 6. Marks on the seek bar
Why hard: marks overlap, dozens leave no room for 24px targets, and on a 600px bar a pixel of a 2-hour video is 12 seconds.
- a. A lane above the rail, `╷ ▬▬ ╿`: a 2px tick for a moment, a band for a stretch; the bar is one target, and a bubble names the
  mark under the pointer. Cost: Slider's changes; with dozens, names come from the list; a press lands near a tick, not on it.
- b. Every mark is a button: `(•)(•)`. Cost: under 24px as soon as two are close, and dozens of Tab stops.
- c. The rail is cut into parts, as Media Chrome does with chapters: `━━ ━━ ━`. Cost: cannot show overlaps or moments.
- Recommended: a. WCAG 2.5.8 counts a slider as one target, and the list serves keyboard and touch, in full screen too (cell 13).
  The mark being played is taller, not only `primary`: against the other marks that colour is about 1.1:1.
### 7. The list of markers
Why hard: rows act in place and one is "playing now"; List has neither, and on 2026-12-28 you kept its rows links only.
- a. The player's own button rows, with SplitList's keys and look: `1:12▶ Reader on`. Cost: a third set of rows in the library.
- b. List or SplitList learns button rows: `[1:12▶ Reader on]`. Cost: reopens that decision, or ends SplitList's rule of links.
- c. List with single selection: `1:12 Reader on ✓`. Cost: it says "selected" for a row nobody chose.
- Recommended: a. Time first, two-line names, no arrow and following the video belong to a player and to no other list.
### 8. A tall video, and how high any video gets
Why hard: at 760px wide a 9:16 video is 1351px high, so its controls are off the screen.
- a. Keep the shape, at most 75% of the window high (assumed; in a Lightbox, 75% of its stage), centred, never cropped:
  `│░[▯]░│`. Cost: empty space beside.
- b. MediaThumbnail's 430px limit: `│[▯]  │`. Cost: a tall video is 242px wide on any screen, small for watching.
- Recommended: a. In a phone window of 390 × 700px (assumed) a tall video is 295 × 525px, with the bar in view.
### 9. Who loads the source
Why hard: Safari plays adaptive streams itself; on a computer, Firefox, Edge and Chrome before 142 need a library.
- a. The browser plays what it can, the product attaches its library for the rest: `product → [video]`. Cost: product code.
- b. We bring the streaming library: `[video + library]`. Cost: weight and updates for all, most with plain files.
- Recommended: a. The controls listen only to the `video`, so they do not care who feeds it.
### 10. What went wrong
Why hard: before it plays, the browser gives one error for a failed server, a failed network and an unknown format.
- a. "The connection was lost" when the network fails once it was ready; "This video cannot be played" before that, and for a
  damaged file; both with Try again; the product adds a reason or says removed: `[⚠ words][Try again]`. Cost: vague without it.
- b. One message for everything: `[⚠ Something went wrong]`. Cost: people cannot tell waiting from giving up.
- Recommended: a. No Try again where the product says it cannot help, as with MediaThumbnail.
### 11. Starting by itself
Why hard: a clip opened from its thumbnail should just play, but browsers may refuse sound without a press.
- a. Only right after the press that opened it, with sound; if refused, not started: `[▶]`. Cost: at times one more press.
- b. As a, but when refused it starts without sound: `[Turn sound on]`. Cost: people miss the first words.
- c. Never by itself: `[▶]`. Cost: always a second press in a Dialog.
- Recommended: a, and never on page load (WCAG 1.4.2 and 2.2.2: sound and movement that start alone).
### 12. Right-to-left
Why hard: the library's Slider mirrors, but time in a video is no text; the sources read say nothing about it.
- a. Seek bar, times, play triangle and `[↶][⏸][↷]` stay left to right; the other buttons, menu, list and plate mirror:
  `0:42 ━●── 8:46` over `[⛶][⚙][CC] … [♪][↶][⏸][↷]`. Cost: ← → act differently here than on another Slider.
- b. All of it mirrors: `8:46 ──●━ 0:42`. Cost: the bar runs against the play triangle, which MediaThumbnail does not turn.
- Recommended: a, as BarChart does: its plot stays left to right and ← → follow it. Ask a native reader before release.
### 13. Reaching a moment in full screen
Why hard: 6a leans on the list for names, keyboard and touch, and full screen has only the picture and the bar.
- a. A Moments button there opens the list as a side panel: `[video | list]`. Cost: an eighth button (316px); it covers picture.
- b. Previous and next marker, as two buttons: `[⏮][⏭]`. Cost: one by one through dozens, and the name comes after the jump.
- c. Nothing: `[⏸][♪] 1:40`. Cost: leave full screen, choose, go back in.
- Recommended: a; the marker keys of decision 14 work there too. On an iPhone there is still no list (4a).

## 7. Decisions for the owner
Confirmed by the owner on 2026-12-28: every recommendation and assumption below, as written.

1. Whose controls? Recommended: 1a, our own around a `video`, from existing pieces; the accessibility testing is then ours.
2. Where? Recommended: 2a, under the picture, always there (reply "page" to see 2a and 2b on a picture first).
3. Full screen? Recommended: 3a, over the picture, gone after 3s; DropdownMenu and Tooltip learn to open inside.
4. Full screen on an iPhone? Recommended: 4a, the browser's own player (assumed to open from our button; check on a phone).
5. At 320px? Recommended: 5a, every button stays, 10 seconds back and forward too; times at the ends, no volume bar.
6. Marks? Recommended: 6a, ticks and bands over the rail; one target; names in a bubble; Slider gets the five changes.
7. The list? Recommended: 7a, the player's own button rows; List and SplitList stay links.
8. Tall video? Recommended: 8a, whole, centred, at most 75% of the window high (assumed), or of a Lightbox's stage.
9. Streams? Recommended: 9a, the product brings the library, we own the controls.
10. Errors? Recommended: 10a, two messages with Try again; the product says more.
11. Starting by itself? Recommended: 11a, only after the press that opened it.
12. Right-to-left? Recommended: 12a, time stays left to right, the rest mirrors.
13. A moment in full screen? Recommended: 13a, a Moments button that opens the list as a panel.

Smaller choices, "a" recommended:

14. Keys: a. only while focus is in the player, and not while its menu is open (there a letter finds an item): k, and Space on the
    seek bar, play, m sound, c captions, f full screen, j and l 10s, Ctrl (Option on a Mac) ← → previous and next marker, ← → 5s on
    the seek bar (1s under a minute), Shift 10 times that; b. on the whole page, which breaks typing and WCAG 2.1.4.
15. In a Dialog: a. one new wide size, about 960px (assumed): a 622px picture beside the list, 918px without; b. 560px as now.
16. Speed and captions: a. radio items in one menu, and the DropdownMenu rule allows a setting that acts at once; b. two Selects.
17. Captions: a. drawn by the browser, in its own look; CC turns on the language chosen last, else the page's, else the first;
    b. drawn by us in our type, so an iPhone's full screen has none.
18. The list: a. beside the video from 900px (assumed; a 604px picture), else below; b. from 760px (464px); c. always below.
19. Following: a. the list scrolls along until the person scrolls it; a Switch turns it on again; b. it always does; c. never.
20. Playing row: a. the marker that started last and is not over (a moment lasts until the next marker); b. every one running.
21. Read aloud: a. "Loading" and errors; the playing row is marked but silent; b. each new marker, over the video's sound.
22. Before Play: a. fetch only the length; b. fetch nothing, so the length shows late.
23. A marker while paused or ended: a. plays from there, as it does before the first Play; b. moves there and stays paused.
24. A press on the picture: a. plays or pauses, and focus goes to the player so its keys work; in full screen a tap only shows or
    hides the bar; b. does nothing.
25. A press near a tick: a. lands exactly there; list and keys go to the start; b. jumps to a start within 6px: with 40 marks on
    286px that is every press, and on the 170px bar of a 2-hour video it is 4 minutes to each side.

Assumptions:

26. The product gives poster, title, markers (name, start, maybe end) and captions with their language names. Assumed.
27. Captions, a transcript and a described version (WCAG 1.2.2, 1.2.3, 1.2.5) are the product's to make. Assumed.
28. Left out: seek pictures, the downloaded part, frame steps, remembering or sharing a place, one player pausing another. Assumed.
29. Places, titles, 6 to 40 markers and lengths up to about 3 hours are examples. Assumed.

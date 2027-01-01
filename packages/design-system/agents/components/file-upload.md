# FileUpload

A drop zone with per-file progress rows for uploads.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/file-upload/file-upload.d.ts`.

Exports: `FileItem`, `FileList`, `FileUpload`.

- The drop zone also opens the file browser on click or keyboard.
- Allowed types and size limit are written before the user picks a file (use `hint`).
- Each file shows its own state: uploading with progress, done, or failed with the reason. A failed file never blocks the others.
- Uploading files can be cancelled; finished files can be removed.
- Pass `multiple={false}` for a single file; extra dropped files are rejected with "Only one file".
- Words come in `labels` (browse, onlyOneFile, typeNotAllowed, largerThan); `FileItem` takes its own `labels`.
- Presentational: the product owns the upload and feeds `FileItem` the state.
- In forced colors (Windows contrast themes) the drop zone keeps a focus outline.
- In forced colors (Windows contrast themes) a drop zone with a file over it has a solid 2px border; an invalid one has a dashed 2px border.
- In forced colors (Windows contrast themes) the upload and file icons take the text colour: done and failed are told by their shapes and words, not by hue.
- Accessibility: a real, visually hidden `input[type=file]` inside the `<label>` that is the drop zone, so Tab focuses it and Enter or Space opens the picker (dropping is a pointer extra, the picker is the keyboard path); it is named by the headline, described by `hint` and `aria-describedby`, and marks `aria-invalid` from `invalid` or Field; the upload icon is hidden.
- **FileItem**: Removing the row that holds focus moves it to the next row's button, else the previous one's, else the input of the nearest drop zone on the page, preferring one before the list; the product only unmounts the row.
- **FileItem**: Give each row a stable `key`: a changed key remounts the row and moves focus to another file.
- **FileItem**: A removal confirmed in a dialog happens while the row does not hold focus: the product moves focus after the dialog closes.
- **FileItem**: Words come in `labels` (uploading, cancelUpload, remove, done, failed). A finished or failed file also says so in text for screen readers.
- **FileItem**: Accessibility: an `li` whose cancel or remove button is named for its file ("Cancel upload of x", "Remove x"); an uploading file shows a progress bar named "Uploading x"; a finished or failed file says "Done" or "Failed" in screen-reader text, so state is never colour or icon alone; file and state icons are hidden; removing the row that holds focus passes it to a neighbouring row's button or the drop zone.

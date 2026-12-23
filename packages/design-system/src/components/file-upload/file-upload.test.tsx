import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { FileItem, FileList, FileUpload } from './file-upload.js'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '../sheet/sheet.js'

const file = (name: string, type: string, size = 10) => new File([new Uint8Array(size)], name, { type })

describe('FileUpload', () => {
  it('splits accepted and rejected files by type', async () => {
    const onFiles = vi.fn()
    const user = userEvent.setup({ applyAccept: false })
    render(<FileUpload label="Upload scans" accept=".pdf,image/png" onFiles={onFiles} />)
    const pdf = file('scan.pdf', 'application/pdf')
    const exe = file('run.exe', 'application/x-msdownload')
    await user.upload(screen.getByLabelText('Upload scans browse'), [pdf, exe])
    expect(onFiles).toHaveBeenCalledWith([pdf], [{ file: exe, reason: 'Type not allowed' }])
  })

  it('rejects files larger than maxSize', async () => {
    const onFiles = vi.fn()
    render(<FileUpload label="Upload scans" maxSize={100} onFiles={onFiles} />)
    const small = file('a.pdf', 'application/pdf', 50)
    const big = file('b.pdf', 'application/pdf', 500)
    await userEvent.upload(screen.getByLabelText('Upload scans browse'), [small, big])
    expect(onFiles).toHaveBeenCalledWith([small], [{ file: big, reason: 'Larger than 100 B' }])
  })
})

describe('FileUpload drop, wildcards and multiple', () => {
  const drop = (target: HTMLElement, files: File[]) => fireEvent.drop(target, { dataTransfer: { files } })

  it('handles files dropped on the zone', () => {
    const onFiles = vi.fn()
    render(<FileUpload label="Upload scans" accept=".pdf" onFiles={onFiles} />)
    const pdf = file('a.pdf', 'application/pdf')
    const png = file('b.png', 'image/png')
    drop(screen.getByText('Upload scans').closest('label')!, [pdf, png])
    expect(onFiles).toHaveBeenCalledWith([pdf], [{ file: png, reason: 'Type not allowed' }])
  })

  it('ignores a drop that carries no files, such as selected text', () => {
    const onFiles = vi.fn()
    render(<FileUpload label="Upload scans" onFiles={onFiles} />)
    drop(screen.getByText('Upload scans').closest('label')!, [])
    expect(onFiles).not.toHaveBeenCalled()
  })

  it('matches MIME wildcards and mixed-case extensions', () => {
    const onFiles = vi.fn()
    render(<FileUpload label="Upload scans" accept="image/*,.PDF" onFiles={onFiles} />)
    const photo = file('A.JPG', 'image/jpeg')
    const doc = file('b.pdf', '')
    const text = file('c.txt', 'text/plain')
    drop(screen.getByText('Upload scans').closest('label')!, [photo, doc, text])
    expect(onFiles).toHaveBeenCalledWith([photo, doc], [{ file: text, reason: 'Type not allowed' }])
  })

  it('accepts everything for */*', () => {
    const onFiles = vi.fn()
    render(<FileUpload label="Upload scans" accept="*/*" onFiles={onFiles} />)
    const text = file('c.txt', 'text/plain')
    drop(screen.getByText('Upload scans').closest('label')!, [text])
    expect(onFiles).toHaveBeenCalledWith([text], [])
  })

  it('keeps the first dropped file and rejects the rest when multiple is false', () => {
    const onFiles = vi.fn()
    render(<FileUpload label="Upload scans" multiple={false} onFiles={onFiles} />)
    const a = file('a.pdf', 'application/pdf')
    const b = file('b.pdf', 'application/pdf')
    drop(screen.getByText('Upload scans').closest('label')!, [a, b])
    expect(onFiles).toHaveBeenCalledWith([a], [{ file: b, reason: 'Only one file' }])
    expect(screen.getByLabelText('Upload scans browse')).not.toHaveAttribute('multiple')
  })

  it('is focusable by keyboard and described by the hint', async () => {
    render(<FileUpload label="Upload scans" hint="PDF up to 10 MB" onFiles={() => {}} />)
    await userEvent.tab()
    const input = screen.getByLabelText('Upload scans browse')
    expect(input).toHaveFocus()
    expect(input).toHaveAccessibleDescription('PDF up to 10 MB')
  })

  it.each([['Enter', '{Enter}'], ['Space', ' ']])('opens the picker with %s on the focused input', async (_key, keys) => {
    const user = userEvent.setup()
    render(<FileUpload label="Upload scans" onFiles={() => {}} />)
    const input = screen.getByLabelText('Upload scans browse')
    const opened = vi.fn((event: Event) => event.preventDefault())
    input.addEventListener('click', opened)
    await user.tab()
    await user.keyboard(keys)
    expect(opened).toHaveBeenCalledTimes(1)
  })

  it('marks the drop zone invalid', () => {
    render(<FileUpload label="Upload scans" invalid onFiles={() => {}} />)
    expect(screen.getByLabelText('Upload scans browse')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Upload scans').closest('label')).toHaveClass('border-danger')
  })
})

describe('FileItem', () => {
  it('gives the cancel button a file-specific name while uploading', async () => {
    const onCancel = vi.fn()
    render(<FileList><FileItem name="scan.pdf" state="uploading" progress={30} onCancel={onCancel} /></FileList>)
    await userEvent.click(screen.getByRole('button', { name: 'Cancel upload of scan.pdf' }))
    expect(onCancel).toHaveBeenCalled()
  })

  it('gives the remove button a file-specific name when done', async () => {
    const onRemove = vi.fn()
    render(<FileList><FileItem name="scan.pdf" state="done" onRemove={onRemove} /></FileList>)
    await userEvent.click(screen.getByRole('button', { name: 'Remove scan.pdf' }))
    expect(onRemove).toHaveBeenCalled()
  })

  it('says in text whether a file finished or failed', () => {
    render(
      <FileList>
        <FileItem name="a.pdf" state="done" />
        <FileItem name="b.pdf" state="error" />
        <FileItem name="c.pdf" state="uploading" />
      </FileList>,
    )
    const [done, failed, uploading] = screen.getAllByRole('listitem')
    expect(done).toHaveTextContent('a.pdf Done')
    expect(failed).toHaveTextContent('b.pdf Failed')
    expect(uploading).not.toHaveTextContent(/Done|Failed/)
  })

  it('shows the reason when the upload failed', () => {
    render(<FileList><FileItem name="scan.pdf" state="error" error="Server unavailable" /></FileList>)
    expect(screen.getByText('Server unavailable')).toBeInTheDocument()
  })
})

describe('FileItem labels', () => {
  const labels = {
    uploading: (name: string) => `${name} wird hochgeladen`,
    cancelUpload: (name: string) => `Hochladen von ${name} abbrechen`,
    remove: (name: string) => `${name} entfernen`,
    done: 'Fertig',
    failed: 'Fehlgeschlagen',
  }

  it('says the finished and failed states in the given words', () => {
    render(<FileList><FileItem name="a.pdf" state="done" labels={labels} /><FileItem name="b.pdf" state="error" labels={labels} /></FileList>)
    const [done, failed] = screen.getAllByRole('listitem')
    expect(done).toHaveTextContent('a.pdf Fertig')
    expect(failed).toHaveTextContent('b.pdf Fehlgeschlagen')
  })

  it('names the progress bar and the cancel button from German labels', () => {
    render(<FileList><FileItem name="scan.pdf" state="uploading" progress={40} onCancel={() => {}} labels={labels} /></FileList>)
    expect(screen.getByRole('progressbar', { name: 'scan.pdf wird hochgeladen' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hochladen von scan.pdf abbrechen' })).toBeInTheDocument()
  })

  it('names the remove button from German labels', () => {
    render(<FileList><FileItem name="scan.pdf" state="done" onRemove={() => {}} labels={labels} /></FileList>)
    expect(screen.getByRole('button', { name: 'scan.pdf entfernen' })).toBeInTheDocument()
  })
})

describe('FileUpload labels', () => {
  const german = { browse: 'durchsuchen', onlyOneFile: 'Nur eine Datei', typeNotAllowed: 'Typ nicht erlaubt', largerThan: (size: string) => `Größer als ${size}` }

  it('names the browse prompt from a German label', () => {
    render(<FileUpload label="Scans hochladen" onFiles={() => {}} labels={german} />)
    expect(screen.getByLabelText('Scans hochladen durchsuchen')).toBeInTheDocument()
  })

  it('gives the reject reasons in German', async () => {
    const onFiles = vi.fn()
    render(<FileUpload label="Upload scans" accept="application/pdf" maxSize={100} multiple={false} onFiles={onFiles} labels={german} />)
    const input = screen.getByLabelText('Upload scans durchsuchen')
    const pdf = file('a.pdf', 'application/pdf')
    const exe = file('b.exe', 'application/x-msdownload')
    const big = new File([new Uint8Array(200)], 'c.pdf', { type: 'application/pdf' })
    fireEvent.drop(input.closest('label')!, { dataTransfer: { files: [pdf, exe, big] } })
    expect(onFiles).toHaveBeenCalledWith(
      [pdf],
      [{ file: exe, reason: 'Nur eine Datei' }, { file: big, reason: 'Nur eine Datei' }],
    )
    fireEvent.drop(input.closest('label')!, { dataTransfer: { files: [exe] } })
    expect(onFiles).toHaveBeenLastCalledWith([], [{ file: exe, reason: 'Typ nicht erlaubt' }])
    fireEvent.drop(input.closest('label')!, { dataTransfer: { files: [big] } })
    expect(onFiles).toHaveBeenLastCalledWith([], [{ file: big, reason: 'Größer als 100 B' }])
  })
})

describe('FileItem focus after removal', () => {
  function Files({ names, state = 'done' }: { names: string[]; state?: 'done' | 'uploading' }) {
    const [files, setFiles] = useState(names)
    const drop = (name: string) => () => setFiles((all) => all.filter((item) => item !== name))
    return (
      <>
        <FileUpload label="Upload scans" onFiles={() => {}} />
        {files.length > 0 && (
          <FileList>
            {files.map((name) => <FileItem key={name} name={name} state={state} onRemove={drop(name)} onCancel={drop(name)} />)}
          </FileList>
        )}
      </>
    )
  }

  async function press(name: string) {
    screen.getByRole('button', { name }).focus()
    await userEvent.keyboard('{Enter}')
  }

  it('moves to the next file', async () => {
    render(<Files names={['a.pdf', 'b.pdf', 'c.pdf']} />)
    await press('Remove b.pdf')
    expect(screen.getByRole('button', { name: 'Remove c.pdf' })).toHaveFocus()
  })

  it('moves to the previous file when the last one goes', async () => {
    render(<Files names={['a.pdf', 'b.pdf']} />)
    await press('Remove b.pdf')
    expect(screen.getByRole('button', { name: 'Remove a.pdf' })).toHaveFocus()
  })

  it('moves to the drop zone when no file is left', async () => {
    render(<Files names={['a.pdf']} state="uploading" />)
    await press('Cancel upload of a.pdf')
    expect(screen.getByLabelText('Upload scans browse')).toHaveFocus()
  })

  it('moves to a drop zone that replaces the list', async () => {
    function Single() {
      const [file, setFile] = useState(true)
      return (
        <div>
          {file
            ? <FileList><FileItem name="a.pdf" state="done" onRemove={() => setFile(false)} /></FileList>
            : <FileUpload label="Upload scans" onFiles={() => {}} />}
        </div>
      )
    }
    render(<Single />)
    await press('Remove a.pdf')
    expect(screen.getByLabelText('Upload scans browse')).toHaveFocus()
  })

  it('moves to a drop zone that the removal enables', async () => {
    function Limited() {
      const [files, setFiles] = useState(['a.pdf'])
      return (
        <>
          <FileUpload label="Upload scans" disabled={files.length >= 1} onFiles={() => {}} />
          {files.length > 0 && <FileList><FileItem name="a.pdf" state="done" onRemove={() => setFiles([])} /></FileList>}
        </>
      )
    }
    render(<Limited />)
    await press('Remove a.pdf')
    expect(screen.getByLabelText('Upload scans browse')).toHaveFocus()
  })

  function TwoFields({ wrapped }: { wrapped: boolean }) {
    const [file, setFile] = useState(true)
    const list = <FileList><FileItem name="a.pdf" state="done" onRemove={() => setFile(false)} /></FileList>
    return (
      <div>
        <FileUpload label="Upload photos" onFiles={() => {}} />
        <FileUpload label="Upload scans" onFiles={() => {}} />
        {file && (wrapped ? <section>{list}</section> : list)}
      </div>
    )
  }

  it.each([['on its own', false], ['inside a wrapper that leaves with it', true]])('moves to the drop zone before a list %s', async (_case, wrapped) => {
    render(<TwoFields wrapped={wrapped} />)
    await press('Remove a.pdf')
    expect(screen.getByLabelText('Upload scans browse')).toHaveFocus()
  })

  it('moves to the replacing drop zone, not to another field', async () => {
    function IdCard() {
      const [back, setBack] = useState(true)
      return (
        <>
          <div><FileUpload label="Upload front" onFiles={() => {}} /></div>
          <div>
            {back
              ? <FileList><FileItem name="back.pdf" state="done" onRemove={() => setBack(false)} /></FileList>
              : <FileUpload label="Upload back" onFiles={() => {}} />}
          </div>
        </>
      )
    }
    render(<IdCard />)
    await press('Remove back.pdf')
    expect(screen.getByLabelText('Upload back browse')).toHaveFocus()
  })

  it('leaves focus alone when the removed file did not hold it', () => {
    const view = (names: string[]) => (
      <>
        <FileList>{names.map((name) => <FileItem key={name} name={name} state="done" onRemove={() => {}} />)}</FileList>
      </>
    )
    const { rerender } = render(view(['a.pdf', 'b.pdf']))
    // From the body: React itself restores any other focused element after a commit.
    rerender(view(['b.pdf']))
    expect(document.body).toHaveFocus()
  })
})

describe('FileItem focus after removal inside a focus trap', () => {
  it('moves to the drop zone when the last file leaves a Sheet whose content changes with it', async () => {
    function InSheet() {
      const [files, setFiles] = useState(['a.pdf'])
      return (
        <Sheet open>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Scans</SheetTitle>
              <SheetDescription>Add the scans to send.</SheetDescription>
            </SheetHeader>
            {files.length > 0 && <p>Ready to send</p>}
            <FileUpload label="Upload scans" onFiles={() => {}} />
            {files.length > 0 && (
              <FileList>
                {files.map((name) => <FileItem key={name} name={name} state="done" onRemove={() => setFiles([])} />)}
              </FileList>
            )}
          </SheetContent>
        </Sheet>
      )
    }
    render(<InSheet />)
    screen.getByRole('button', { name: 'Remove a.pdf' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByLabelText('Upload scans browse')).toHaveFocus()
  })
})

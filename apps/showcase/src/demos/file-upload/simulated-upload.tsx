import { FileItem, FileList, FileUpload } from 'design-system'
import { useEffect, useState } from 'react'

interface Row {
  id: number
  name: string
  meta: string
  state: 'uploading' | 'done' | 'error'
  progress: number
  error?: string
}

export default function SimulatedUpload() {
  const [rows, setRows] = useState<Row[]>([])

  useEffect(() => {
    if (!rows.some((row) => row.state === 'uploading')) return
    const timer = setInterval(() => {
      setRows((current) =>
        current.map((row) => {
          if (row.state !== 'uploading') return row
          const progress = Math.min(100, row.progress + 10)
          return progress === 100 ? { ...row, progress, state: 'done' } : { ...row, progress }
        }),
      )
    }, 300)
    return () => clearInterval(timer)
  }, [rows])

  return (
    <div className="grid w-96 gap-3">
      <FileUpload
        label="Drop files here or"
        hint="PDF, JPG or PNG, up to 10 MB each"
        accept=".pdf,.jpg,.jpeg,.png"
        maxSize={10 * 1024 * 1024}
        onFiles={(accepted, rejected) =>
          setRows((current) => [
            ...current,
            ...accepted.map((file, i) => ({
              id: Date.now() + i,
              name: file.name,
              meta: `${Math.max(1, Math.round(file.size / 1024))} KB`,
              state: 'uploading' as const,
              progress: 0,
            })),
            ...rejected.map(({ file, reason }, i) => ({
              id: Date.now() + 1000 + i,
              name: file.name,
              meta: '',
              state: 'error' as const,
              progress: 0,
              error: reason,
            })),
          ])
        }
      />
      <FileList>
        {rows.map((row) => (
          <FileItem
            key={row.id}
            name={row.name}
            meta={row.meta}
            state={row.state}
            progress={row.progress}
            error={row.error}
            onCancel={() => setRows((current) => current.filter((r) => r.id !== row.id))}
            onRemove={() => setRows((current) => current.filter((r) => r.id !== row.id))}
          />
        ))}
      </FileList>
    </div>
  )
}

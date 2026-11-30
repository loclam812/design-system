import { FileItem, FileList } from 'design-system'

export default function Rows() {
  return (
    <div className="w-96">
      <FileList>
        <FileItem name="referral.pdf" state="uploading" progress={45} meta="1.2 MB" onCancel={() => {}} />
        <FileItem name="lab-results.pdf" state="done" meta="840 KB" onRemove={() => {}} />
        <FileItem name="scan.tiff" state="error" error="Type not allowed" meta="3.4 MB" onRemove={() => {}} />
      </FileList>
    </div>
  )
}

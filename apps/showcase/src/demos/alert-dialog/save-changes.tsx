import {
  AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger, Button,
} from 'design-system'

export default function SaveChanges() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild><Button variant="secondary">Leave record</Button></AlertDialogTrigger>
      <AlertDialogContent showClose>
        <AlertDialogHeader>
          <AlertDialogTitle>Save changes to this record?</AlertDialogTitle>
          <AlertDialogDescription>
            You edited <strong>3 fields</strong> in <strong>Anna Weber's record</strong>. Unsaved changes are lost if you discard them.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction variant="outline">Discard</AlertDialogAction>
          <AlertDialogAction autoFocus>Save changes</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

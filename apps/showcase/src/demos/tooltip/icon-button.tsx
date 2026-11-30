import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from 'design-system'
import { Pencil, Trash2 } from 'lucide-react'

export default function IconButton() {
  return (
    <TooltipProvider>
      <div className="flex gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" iconOnly aria-label="Edit"><Pencil aria-hidden /></Button>
          </TooltipTrigger>
          <TooltipContent>Edit</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" iconOnly aria-label="Delete"><Trash2 aria-hidden /></Button>
          </TooltipTrigger>
          <TooltipContent>Delete</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  )
}

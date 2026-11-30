import { Avatar, AvatarFallback } from 'design-system'

export default function SizesAndTones() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Avatar size="sm"><AvatarFallback>Anna Meyer</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>Anna Meyer</AvatarFallback></Avatar>
      <Avatar size="lg"><AvatarFallback>Anna Meyer</AvatarFallback></Avatar>
      <Avatar tone="success"><AvatarFallback>BK</AvatarFallback></Avatar>
      <Avatar tone="warning"><AvatarFallback>CL</AvatarFallback></Avatar>
    </div>
  )
}

import { Avatar, AvatarFallback, AvatarGroup } from 'design-system'

export default function Group() {
  return (
    <AvatarGroup>
      <Avatar><AvatarFallback>AM</AvatarFallback></Avatar>
      <Avatar tone="success"><AvatarFallback>BK</AvatarFallback></Avatar>
      <Avatar tone="warning"><AvatarFallback>CL</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>DN</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>EO</AvatarFallback></Avatar>
    </AvatarGroup>
  )
}

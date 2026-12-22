import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage } from 'baseplate-ui'

export default function Trail() {
  return (
    <Breadcrumb>
      <BreadcrumbItem><BreadcrumbLink href="#home">Home</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbItem><BreadcrumbLink href="#patients">Patients</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbItem><BreadcrumbPage>Anna Meyer</BreadcrumbPage></BreadcrumbItem>
    </Breadcrumb>
  )
}

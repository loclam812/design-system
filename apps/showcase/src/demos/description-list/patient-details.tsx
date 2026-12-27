import { Card, CardContent, DescriptionItem, DescriptionList } from 'baseplate-ui'

export default function PatientDetails() {
  return (
    <div className="grid gap-4 p-4">
      <Card className="max-w-xs">
        <CardContent>
          <DescriptionList columns={2}>
            <DescriptionItem label="Date of birth">12.03.1985</DescriptionItem>
            <DescriptionItem label="Doctor">Dr. Weber</DescriptionItem>
            <DescriptionItem label="Email">ana.weber@example-clinic.example.com</DescriptionItem>
            <DescriptionItem label="Phone"><bdi>+49 30 1234567</bdi></DescriptionItem>
          </DescriptionList>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <DescriptionList columns={4}>
            <DescriptionItem label="Date of birth">12.03.1985</DescriptionItem>
            <DescriptionItem label="Doctor">Dr. Weber</DescriptionItem>
            <DescriptionItem label="Next visit">Mon 02 Dec, 09:30</DescriptionItem>
            <DescriptionItem label="Phone"><bdi>+49 30 1234567</bdi></DescriptionItem>
            <DescriptionItem label="Email">ana.weber@example.com</DescriptionItem>
            <DescriptionItem label="Insurance">TK 1048822</DescriptionItem>
          </DescriptionList>
        </CardContent>
      </Card>
    </div>
  )
}

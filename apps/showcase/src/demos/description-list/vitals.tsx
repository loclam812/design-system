import { Card, CardContent, DescriptionItem, DescriptionList } from 'design-system'

export default function Vitals() {
  return (
    <div className="p-4">
      <Card>
        <CardContent>
          <DescriptionList layout="stacked" columns={4}>
            <DescriptionItem label="Blood pressure" unit="mmHg">128/82</DescriptionItem>
            <DescriptionItem label="Pulse" unit="bpm">72</DescriptionItem>
            <DescriptionItem label="Weight" unit="kg">70.4</DescriptionItem>
            <DescriptionItem label="Temperature" unit="°C">36.7</DescriptionItem>
          </DescriptionList>
        </CardContent>
      </Card>
    </div>
  )
}

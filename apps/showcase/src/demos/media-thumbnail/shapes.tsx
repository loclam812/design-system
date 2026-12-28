import { MediaThumbnail } from 'baseplate-ui'

export default function Shapes() {
  return (
    <div className="grid w-full gap-4 p-4">
      <MediaThumbnail src="/media/bench.svg" play text="26 s" label="Play video: The bench, 26 seconds" href="#wide" />
      <MediaThumbnail shape="1/1" src="/media/hills.svg" label="Open picture: Hills at night" href="#square" />
      <MediaThumbnail shape="4/3" src="/media/bench.svg" text="12 pictures" label="Open the 12 pictures of the bench" href="#album" />
      <MediaThumbnail shape="9/16" src="/media/hills.svg" play text="8 min 46 s" label="Play video: Hills at night, 8 minutes 46 seconds" href="#tall" />
      <MediaThumbnail src="/media/paper.svg" label="A receipt on a white table" />
    </div>
  )
}

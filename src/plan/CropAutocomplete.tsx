import { useLiveQuery } from 'dexie-react-hooks'
import { cropsRepo } from '../db/repos/crops'
import type { Crop } from '../db/zod'

type Props = {
  value: string
  onChange: (value: string) => void
  onPickCrop: (crop: Crop) => void
}

export function CropAutocomplete({ value, onChange, onPickCrop }: Props) {
  const crops = useLiveQuery(() => cropsRepo.list(), [])

  function tryMatch(name: string) {
    const m = (crops ?? []).find((c) => c.name.toLowerCase() === name.trim().toLowerCase())
    if (m) onPickCrop(m)
  }

  return (
    <>
      <input
        list="sfg-crop-names"
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          tryMatch(e.target.value)
        }}
        onBlur={() => tryMatch(value)}
        placeholder="Type or pick a crop"
        className="w-full rounded border border-stone-300 px-2 py-1.5"
      />
      <datalist id="sfg-crop-names">
        {(crops ?? []).map((c) => (
          <option key={c.id} value={c.name}>
            {c.plantsPerSq}/sq · {c.daysToMaturity}d
          </option>
        ))}
      </datalist>
    </>
  )
}

import { useAppData } from '../data/app-data-context'
import type { CatalogCrop } from '../data/zod'

type Props = {
  value: string
  onChange: (value: string) => void
  onPickCrop: (crop: CatalogCrop) => void
}

export function CropAutocomplete({ value, onChange, onPickCrop }: Props) {
  const { catalog } = useAppData()

  function tryMatch(name: string) {
    const match = catalog.find((crop) => crop.name.toLowerCase() === name.trim().toLowerCase())
    if (match) onPickCrop(match)
  }

  return (
    <>
      <input
        list="garden-grid-crop-names"
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          tryMatch(e.target.value)
        }}
        onBlur={() => tryMatch(value)}
        placeholder="Type or pick a crop"
        className="w-full rounded border border-stone-300 px-2 py-1.5"
      />
      <datalist id="garden-grid-crop-names">
        {catalog.map((crop) => (
          <option key={crop.id} value={crop.name}>
            {crop.plantsPerSq}/sq · {crop.daysToMaturity}d
          </option>
        ))}
      </datalist>
    </>
  )
}

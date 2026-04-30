import * as Dialog from '@radix-ui/react-dialog'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Crop } from '../db/zod'
import { cropsRepo } from '../db/repos/crops'
import { newId } from '../lib/id'

type FormValues = {
  name: string
  plantsPerSq: number
  daysToMaturity: number
  harvestWindowDays: number
  wateringIntervalDays: number
  fertilizingIntervalDays: number
  lifecycle: 'annual' | 'perennial'
  notes: string
}

const PLANTS_PER_SQ_OPTIONS = [1, 2, 4, 8, 9, 16, 36] as const

export function CropDialog({
  open,
  onOpenChange,
  initial,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  initial?: Crop
}) {
  const form = useForm<FormValues>({
    resolver: zodResolver(
      Crop.omit({ id: true, source: true, imageUrl: true }) as never
    ),
    defaultValues: initial
      ? {
          name: initial.name,
          plantsPerSq: initial.plantsPerSq,
          daysToMaturity: initial.daysToMaturity,
          harvestWindowDays: initial.harvestWindowDays,
          wateringIntervalDays: initial.wateringIntervalDays,
          fertilizingIntervalDays: initial.fertilizingIntervalDays,
          lifecycle: initial.lifecycle,
          notes: initial.notes,
        }
      : {
          name: '',
          plantsPerSq: 1,
          daysToMaturity: 60,
          harvestWindowDays: 14,
          wateringIntervalDays: 2,
          fertilizingIntervalDays: 0,
          lifecycle: 'annual',
          notes: '',
        },
    values: undefined,
  })

  async function onSubmit(values: FormValues) {
    const next: Crop = Crop.parse({
      ...values,
      id: initial?.id ?? newId(),
      source: initial?.source ?? 'user',
      imageUrl: initial?.imageUrl,
    })
    await cropsRepo.put(next)
    onOpenChange(false)
    form.reset()
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[min(560px,90vw)] -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-5 shadow-xl">
          <Dialog.Title className="text-lg font-semibold text-leaf-800">
            {initial ? `Edit ${initial.name}` : 'Add crop'}
          </Dialog.Title>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="mt-4 grid grid-cols-2 gap-3 text-sm"
          >
            <Field label="Name" className="col-span-2">
              <input
                type="text"
                {...form.register('name')}
                className="w-full rounded border border-stone-300 px-2 py-1.5"
              />
              <FieldError msg={form.formState.errors.name?.message} />
            </Field>

            <Field label="Plants / square">
              <select
                {...form.register('plantsPerSq', { valueAsNumber: true })}
                className="w-full rounded border border-stone-300 px-2 py-1.5"
              >
                {PLANTS_PER_SQ_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Lifecycle">
              <select
                {...form.register('lifecycle')}
                className="w-full rounded border border-stone-300 px-2 py-1.5"
              >
                <option value="annual">annual</option>
                <option value="perennial">perennial</option>
              </select>
            </Field>

            <Field label="Days to maturity">
              <input
                type="number"
                min={1}
                {...form.register('daysToMaturity', { valueAsNumber: true })}
                className="w-full rounded border border-stone-300 px-2 py-1.5"
              />
            </Field>

            <Field label="Harvest window (days)">
              <input
                type="number"
                min={0}
                {...form.register('harvestWindowDays', { valueAsNumber: true })}
                className="w-full rounded border border-stone-300 px-2 py-1.5"
              />
            </Field>

            <Field label="Water every (days)">
              <input
                type="number"
                min={0}
                {...form.register('wateringIntervalDays', { valueAsNumber: true })}
                className="w-full rounded border border-stone-300 px-2 py-1.5"
              />
            </Field>

            <Field label="Fertilize every (days, 0 = never)">
              <input
                type="number"
                min={0}
                {...form.register('fertilizingIntervalDays', { valueAsNumber: true })}
                className="w-full rounded border border-stone-300 px-2 py-1.5"
              />
            </Field>

            <Field label="Notes" className="col-span-2">
              <textarea
                rows={2}
                {...form.register('notes')}
                className="w-full rounded border border-stone-300 px-2 py-1.5"
              />
            </Field>

            <div className="col-span-2 mt-2 flex justify-end gap-2">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="rounded-md border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-50"
                >
                  Cancel
                </button>
              </Dialog.Close>
              <button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="rounded-md bg-leaf-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-leaf-700 disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Field({
  label,
  children,
  className,
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <label className={`flex flex-col gap-1 ${className ?? ''}`}>
      <span className="text-xs uppercase tracking-wide text-stone-500">{label}</span>
      {children}
    </label>
  )
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null
  return <span className="text-xs text-red-600">{msg}</span>
}

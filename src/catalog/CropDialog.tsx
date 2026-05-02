import * as Dialog from '@radix-ui/react-dialog'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAppData } from '../data/app-data-context'
import { UserCropEditable } from '../data/zod'
import type { UserCrop } from '../data/zod'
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

const inputClass = 'w-full rounded-lg border border-soil-200 bg-white px-3 py-2 text-sm text-soil-800 transition-colors focus:border-leaf-400 focus:outline-none'

export function CropDialog({
  open,
  onOpenChange,
  initial,
}: {
  open: boolean
  onOpenChange: (value: boolean) => void
  initial?: UserCrop
}) {
  const { saveUserCrop } = useAppData()
  const form = useForm<FormValues>({
    resolver: zodResolver(UserCropEditable as never),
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
  })

  async function onSubmit(values: FormValues) {
    await saveUserCrop({
      ...values,
      id: initial?.id ?? newId(),
    })
    onOpenChange(false)
    form.reset()
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-soil-900/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[min(560px,90vw)] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-xl shadow-soil-900/20">
          <Dialog.Title className="font-display text-lg font-semibold text-leaf-800">
            {initial ? `Edit ${initial.name}` : 'Add crop'}
          </Dialog.Title>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <Field label="Name" className="col-span-2">
              <input type="text" {...form.register('name')} className={inputClass} />
              <FieldError msg={form.formState.errors.name?.message} />
            </Field>

            <Field label="Plants / square">
              <select
                {...form.register('plantsPerSq', { valueAsNumber: true })}
                className={inputClass}
              >
                {PLANTS_PER_SQ_OPTIONS.map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Lifecycle">
              <select {...form.register('lifecycle')} className={inputClass}>
                <option value="annual">annual</option>
                <option value="perennial">perennial</option>
              </select>
            </Field>

            <Field label="Days to maturity">
              <input
                type="number"
                min={1}
                {...form.register('daysToMaturity', { valueAsNumber: true })}
                className={inputClass}
              />
            </Field>

            <Field label="Harvest window (days)">
              <input
                type="number"
                min={0}
                {...form.register('harvestWindowDays', { valueAsNumber: true })}
                className={inputClass}
              />
            </Field>

            <Field label="Water every (days)">
              <input
                type="number"
                min={0}
                {...form.register('wateringIntervalDays', { valueAsNumber: true })}
                className={inputClass}
              />
            </Field>

            <Field label="Fertilize every (days, 0 = never)">
              <input
                type="number"
                min={0}
                {...form.register('fertilizingIntervalDays', { valueAsNumber: true })}
                className={inputClass}
              />
            </Field>

            <Field label="Notes" className="col-span-2">
              <textarea rows={2} {...form.register('notes')} className={inputClass} />
            </Field>

            <div className="col-span-2 mt-2 flex justify-end gap-2">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="rounded-lg border border-soil-200 px-4 py-2 text-sm text-soil-600 transition-colors hover:bg-soil-50"
                >
                  Cancel
                </button>
              </Dialog.Close>
              <button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="rounded-lg bg-terra-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-terra-600 disabled:opacity-50"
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
    <label className={`flex flex-col gap-1.5 ${className ?? ''}`}>
      <span className="text-xs uppercase tracking-wide text-soil-400">{label}</span>
      {children}
    </label>
  )
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null
  return <span className="text-xs text-red-600">{msg}</span>
}

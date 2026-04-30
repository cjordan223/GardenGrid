import * as ContextMenu from '@radix-ui/react-context-menu'

export function Item({
  children,
  onSelect,
  destructive,
}: {
  children: React.ReactNode
  onSelect: () => void
  destructive?: boolean
}) {
  return (
    <ContextMenu.Item
      onSelect={onSelect}
      className={`flex cursor-default select-none items-center px-3 py-1.5 text-sm outline-none ${
        destructive
          ? 'text-red-600 data-[highlighted]:bg-red-50'
          : 'text-stone-700 data-[highlighted]:bg-leaf-50'
      }`}
    >
      {children}
    </ContextMenu.Item>
  )
}

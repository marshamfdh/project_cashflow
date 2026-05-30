import { useState, useMemo } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { FINANCE_ICONS } from '@/components/ui/finance-icons'

interface IconSelectorProps {
  value: string
  onChange: (val: string) => void
}

export function IconSelector({ value, onChange }: IconSelectorProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')

  const selected = FINANCE_ICONS.find(i => i.name === value)

  // Filter icons by search query
  const filteredIcons = useMemo(() => {
    if (!search) return FINANCE_ICONS
    const q = search.toLowerCase()
    return FINANCE_ICONS.filter(
      i => i.label.toLowerCase().includes(q) || i.name.toLowerCase().includes(q)
    )
  }, [search])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {/* TRIGGER */}
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-between text-xs"
        >
          <div className="flex items-center gap-2">
            {selected ? (
              <>
                <selected.icon className="w-4 h-4 text-muted-foreground" />
                <span>{selected.label}</span>
              </>
            ) : (
              <span className="text-muted-foreground">Pilih icon...</span>
            )}
          </div>
          <ChevronDown className="w-4 h-4 opacity-50" />
        </Button>
      </PopoverTrigger>

      {/* DROPDOWN */}
      <PopoverContent className="p-0 w-72" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Cari icon..."
            className="h-9 text-xs"
            value={search}
            onValueChange={setSearch}
          />

          <CommandList className="max-h-64 overflow-y-auto">
            <CommandEmpty>Icon tidak ditemukan</CommandEmpty>

            <CommandGroup>
              {/* NONE OPTION */}
              <CommandItem
                value="__none__"
                onSelect={() => {
                  onChange('')
                  setOpen(false)
                  setSearch('')
                }}
                className="flex items-center gap-2 text-xs"
              >
                <X className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground italic">Tanpa icon</span>
                <Check
                  className={cn(
                    'ml-auto h-4 w-4',
                    !value ? 'opacity-100' : 'opacity-0'
                  )}
                />
              </CommandItem>

              {/* ICON LIST */}
              {filteredIcons.map(({ name, icon: Icon, label }) => (
                <CommandItem
                  key={name}
                  value={name}
                  onSelect={() => {
                    onChange(name)
                    setOpen(false)
                    setSearch('')
                  }}
                  className="flex items-center gap-2 text-xs"
                >
                  <Icon className="w-4 h-4 text-muted-foreground" />
                  <span>{label}</span>
                  <Check
                    className={cn(
                      'ml-auto h-4 w-4',
                      value === name ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

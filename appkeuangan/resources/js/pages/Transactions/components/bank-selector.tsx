import { useState, useMemo } from 'react';
import { Check, ChevronDown, Landmark, X } from 'lucide-react';

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { BANKS } from '../constants/bank-logos';

interface BankSelectorProps {
  value: string;
  onChange: (val: string) => void;
  className?: string;
}

export function BankSelector({ value, onChange, className }: BankSelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

const selected = BANKS.find(
  (b) => b.id === value?.toLowerCase()
);

  const filteredBanks = useMemo(() => {
    if (!search) return BANKS;
    const q = search.toLowerCase();
    return BANKS.filter(
      (b) => b.name.toLowerCase().includes(q) || b.id.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn('w-full justify-between h-10 rounded-xl px-3', className)}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            {selected ? (
              <>
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-muted/50 p-1 overflow-hidden">
                    <img
                        src={selected.logo}
                        alt={selected.name}
                        className="h-full w-full object-contain"
                        onError={(e) => {
                            // Fallback if image fails to load
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.parentElement?.classList.add('bg-muted');
                        }}
                    />
                </div>
                <span className="truncate text-sm">{selected.name}</span>
              </>
            ) : (
              <>
                <Landmark className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground text-sm font-normal">Pilih Bank / E-Wallet...</span>
              </>
            )}
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="p-0 w-72" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Cari bank atau e-wallet..."
            className="h-10 text-sm"
            value={search}
            onValueChange={setSearch}
          />

          <CommandList className="max-h-72 overflow-y-auto">
            <CommandEmpty>Bank tidak ditemukan.</CommandEmpty>

            <CommandGroup>
              {/* NULL / NONE OPTION */}
              <CommandItem
                value="__none__"
                onSelect={() => {
                  onChange('');
                  setOpen(false);
                  setSearch('');
                }}
                className="flex items-center gap-3 py-2"
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-muted/50">
                    <X className="h-4 w-4 text-muted-foreground" />
                </div>
                <span className="text-muted-foreground italic text-sm">Lainnya / Tanpa Logo</span>
                <Check
                  className={cn(
                    'ml-auto h-4 w-4',
                    !value ? 'opacity-100' : 'opacity-0'
                  )}
                />
              </CommandItem>

              {/* BANK LIST */}
              {filteredBanks.map((bank) => (
                <CommandItem
                  key={bank.id}
                  value={bank.id}
                  onSelect={() => {
                    onChange(bank.id);
                    setOpen(false);
                    setSearch('');
                  }}
                  className="flex items-center gap-3 py-2 cursor-pointer"
                >
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-white p-0.5 border border-border overflow-hidden">
                    <img
                        src={bank.logo}
                        alt={bank.name}
                        className="h-full w-full object-contain"
                    />
                  </div>
                  <span className="text-sm font-medium">{bank.name}</span>
                  <Check
                    className={cn(
                      'ml-auto h-4 w-4',
                      value === bank.id ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

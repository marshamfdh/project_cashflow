import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import InputError from '@/components/input-error'
import { useForm } from '@inertiajs/react'
import { Pencil, CalendarIcon } from 'lucide-react'
import { useMemo, useState, useEffect } from 'react'
import { Budget, FinancialCategory } from '@/types/budget'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

interface EditBudgetModalProps {
  budget: Budget
  categories: FinancialCategory[]
  trigger?: React.ReactNode
}

export function EditBudgetModal({ budget, categories, trigger }: EditBudgetModalProps) {
  const [open, setOpen] = useState(false)
  const { data, setData, put, processing, errors, reset } = useForm({
    financial_category_id: budget.financial_category_id.toString(),
    budget_amount: budget.budget_amount.toString(),
    period_start: budget.period_start,
    period_end: budget.period_end,
  })

  useEffect(() => {
    if (budget) {
      setData({
        financial_category_id: budget.financial_category_id.toString(),
        budget_amount: budget.budget_amount.toString(),
        period_start: budget.period_start,
        period_end: budget.period_end,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [budget])

 const formatRupiah = (value: string | number) => {
  if (!value) return ''

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(Number(value))
}

const unformatRupiah = (value: string) => {
  return value.replace(/[^\d]/g, '')
}

  // Group categories by transaction type (Pemasukan / Pengeluaran)
  const grouped = useMemo(() => {
    const groups: Record<string, { label: string; items: FinancialCategory[] }> = {}

    categories.forEach((cat) => {
      const typeLabel = cat.transaction_type?.label || 'Lainnya'
      const typeId = cat.transaction_type_id?.toString() || 'other'
      if (!groups[typeId]) groups[typeId] = { label: typeLabel, items: [] }
      groups[typeId].items.push(cat)
    })

    return Object.values(groups)
  }, [categories])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    put(route('budgets.update', budget.id), {
      onSuccess: () => {
        setOpen(false)
        reset()
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 hover:bg-muted"
            aria-label="Edit"
          >
            <Pencil className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Anggaran</DialogTitle>
          <DialogDescription>Perbarui detail anggaran ini.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          {/* Kategori */}
          <div className="grid gap-2">
            <Label htmlFor="category">Kategori</Label>

            <Select
              value={data.financial_category_id}
              onValueChange={(value) => setData('financial_category_id', value)}
            >
              <SelectTrigger id="category" className="h-10 rounded-xl">
                <SelectValue placeholder="Pilih Kategori" />
              </SelectTrigger>

              <SelectContent>
                {grouped.map((group) => (
                  <SelectGroup key={group.label}>
                    <SelectLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      {group.label}
                    </SelectLabel>

                    {group.items.map((category) => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.category_name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>

            <InputError message={errors.financial_category_id} />
          </div>

          {/* Jumlah */}
          <div className="grid gap-2">
            <Label htmlFor="amount">Jumlah Anggaran</Label>
            <Input
              id="amount"
              type="text"
              placeholder="Rp 0"
              value={formatRupiah(data.budget_amount)}
              onChange={(e) =>
                setData('budget_amount', unformatRupiah(e.target.value))
              }
              className="h-10 rounded-xl"
            />
            <InputError message={errors.budget_amount} />
          </div>

          {/* Periode */}
          <div className="grid grid-cols-2 gap-4">
            {/* Mulai */}
            <div className="grid gap-2">
              <Label htmlFor="start_date">Mulai</Label>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'h-10 w-full justify-start rounded-xl text-left font-normal',
                      !data.period_start && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {data.period_start ? format(new Date(data.period_start), 'dd/MM/yyyy') : <span>Pilih tanggal</span>}
                  </Button>
                </PopoverTrigger>

                <PopoverContent className="w-auto p-0" align="start" side="bottom" sideOffset={8}>
                  <Calendar
                    mode="single"
                    selected={data.period_start ? new Date(data.period_start) : undefined}
                    onSelect={(date) => setData('period_start', date ? format(date, 'yyyy-MM-dd') : '')}
                    initialFocus
                    captionLayout="dropdown"
                    fromYear={1900}
                    toYear={new Date().getFullYear()}
                    fixedWeeks
                  />
                </PopoverContent>
              </Popover>

              <InputError message={errors.period_start} />
            </div>

            {/* Selesai */}
            <div className="grid gap-2">
              <Label htmlFor="end_date">Selesai</Label>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'h-10 w-full justify-start rounded-xl text-left font-normal',
                      !data.period_end && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {data.period_end ? format(new Date(data.period_end), 'dd/MM/yyyy') : <span>Pilih tanggal</span>}
                  </Button>
                </PopoverTrigger>

                <PopoverContent className="w-auto p-0" align="start" side="bottom" sideOffset={8}>
                  <Calendar
                    mode="single"
                    selected={data.period_end ? new Date(data.period_end) : undefined}
                    onSelect={(date) => setData('period_end', date ? format(date, 'yyyy-MM-dd') : '')}
                    initialFocus
                    captionLayout="dropdown"
                    fromYear={1900}
                    toYear={new Date().getFullYear()}
                    fixedWeeks
                  />
                </PopoverContent>
              </Popover>

              <InputError message={errors.period_end} />
            </div>
          </div>

          <DialogFooter className='mt-4'>
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-md"
              >
                Batal
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={processing}
              className="h-10 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Simpan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
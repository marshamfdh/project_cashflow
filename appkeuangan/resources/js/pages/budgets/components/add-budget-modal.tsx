import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Plus, CalendarIcon } from 'lucide-react'
import { useMemo, useState, ReactNode } from 'react'
import { FinancialCategory } from '@/types/budget'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

interface AddBudgetModalProps {
  categories: FinancialCategory[]
  trigger?: ReactNode
}

export function AddBudgetModal({ categories, trigger }: AddBudgetModalProps) {
  const [open, setOpen] = useState(false)

  const { data, setData, post, processing, errors, reset } = useForm({
    financial_category_id: '',
    budget_amount: '',
    period_start: '',
    period_end: '',
  })

  // Group categories by transaction type
  const grouped = useMemo(() => {
    const groups: Record<string, { label: string; items: FinancialCategory[] }> = {}

    categories.forEach((cat) => {
      const typeLabel = cat.transaction_type?.label || 'Lainnya'
      const typeId = cat.transaction_type_id.toString()

      if (!groups[typeId]) {
        groups[typeId] = { label: typeLabel, items: [] }
      }

      groups[typeId].items.push(cat)
    })

    return Object.values(groups)
  }, [categories])

  const formatRupiah = (value: string | number) => {
    if (!value) return ''
    return new Intl.NumberFormat('id-ID').format(Number(value))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    post(route('budgets.store'), {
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
            className="
            h-10
            w-full sm:w-auto
            rounded-xl
            bg-primary
            px-4
            text-sm
            font-medium
            text-primary-foreground
            hover:bg-primary/90
            shadow-sm
            flex items-center gap-2
          "
          >
            <Plus className="h-4 w-4" />
            Tambah
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Tambah Anggaran Baru</DialogTitle>
          <DialogDescription>
            Buat anggaran baru untuk mengontrol pengeluaran Anda.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4 py-4">

          {/* KATEGORI */}
          <div className="grid gap-2">
            <Label htmlFor="category">Kategori</Label>

            <Select onValueChange={(value) => setData('financial_category_id', value)}>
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
                      <SelectItem
                        key={category.id}
                        value={category.id.toString()}
                      >
                        {category.category_name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>

            <InputError message={errors.financial_category_id} />
          </div>

          {/* JUMLAH */}
          <div className="grid gap-2">
            <Label htmlFor="amount">Jumlah Anggaran</Label>

            <Input
              id="amount"
              type="text"
              placeholder="Rp 0"
              value={formatRupiah(data.budget_amount)}
              onChange={(e) => {
                const raw = e.target.value.replace(/\D/g, '') // hanya angka
                setData('budget_amount', raw)
              }}
              className="h-10 rounded-xl"
            />

            <InputError message={errors.budget_amount} />
          </div>

        {/* PERIODE */}
        <div className="grid grid-cols-2 gap-4">

          {/* MULAI */}
          <div className="grid gap-2">
            <Label htmlFor="start_date">Mulai</Label>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "h-10 w-full justify-start rounded-xl text-left font-normal",
                    !data.period_start && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />

                  {data.period_start
                    ? format(new Date(data.period_start), "dd/MM/yyyy")
                    : <span>Pilih tanggal</span>}
                </Button>
              </PopoverTrigger>

              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={data.period_start ? new Date(data.period_start) : undefined}
                  onSelect={(date) =>
                    setData(
                      'period_start',
                      date ? format(date, 'yyyy-MM-dd') : ''
                    )
                  }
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

          {/* SELESAI */}
          <div className="grid gap-2">
            <Label htmlFor="end_date">Selesai</Label>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "h-10 w-full justify-start rounded-xl text-left font-normal",
                    !data.period_end && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />

                  {data.period_end
                    ? format(new Date(data.period_end), "dd/MM/yyyy")
                    : <span>Pilih tanggal</span>}
                </Button>
              </PopoverTrigger>

              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={data.period_end ? new Date(data.period_end) : undefined}
                  onSelect={(date) =>
                    setData(
                      'period_end',
                      date ? format(date, 'yyyy-MM-dd') : ''
                    )
                  }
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
    </Dialog >
  )
}
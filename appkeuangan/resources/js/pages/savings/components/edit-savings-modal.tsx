import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import InputError from '@/components/input-error'
import { useForm } from '@inertiajs/react'
import { Pencil, CalendarIcon } from 'lucide-react'
import { useState } from 'react'
import { Savings } from '@/types/savings'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

interface EditSavingsModalProps {
  savings: Savings
  trigger?: React.ReactNode
}

export function EditSavingsModal({ savings, trigger }: EditSavingsModalProps) {
  const [open, setOpen] = useState(false)

  const { data, setData, put, processing, errors } = useForm({
    savings_name: savings.savings_name,
    target_amount: savings.target_amount.toString(),
    start_date: savings.start_date,
    end_date: savings.end_date || '',
  })

  const currentYear = new Date().getFullYear()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    put(route('tabungan.update', savings.id), {
      onSuccess: () => setOpen(false),
    })
  }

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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 hover:bg-muted"
          >
            <Pencil className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Tujuan Tabungan</DialogTitle>
          <DialogDescription>
            Perbarui detail tujuan tabungan anda.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          {/* Nama */}
          <div className="grid gap-2">
            <Label>Nama Tabungan</Label>
            <Input
              value={data.savings_name}
              onChange={(e) => setData('savings_name', e.target.value)}
              className="h-10 rounded-xl"
            />
            <InputError message={errors.savings_name} />
          </div>

          {/* Target */}
          <div className="grid gap-2">
            <Label>Target Jumlah</Label>
            <Input
              type="text"
              placeholder="Rp 0"
              value={formatRupiah(data.target_amount)}
              onChange={(e) =>
                setData('target_amount', unformatRupiah(e.target.value))
              }
              className="h-10 rounded-xl"
            />
            <InputError message={errors.target_amount} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* START DATE */}
            <div className="grid gap-2">
              <Label>Mulai</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'h-10 w-full justify-start rounded-xl text-left font-normal',
                      !data.start_date && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {data.start_date
                      ? format(new Date(data.start_date), 'dd/MM/yyyy')
                      : <span>Pilih tanggal</span>}
                  </Button>
                </PopoverTrigger>

                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={data.start_date ? new Date(data.start_date) : undefined}
                    onSelect={(date) =>
                      setData('start_date', date ? format(date, 'yyyy-MM-dd') : '')
                    }
                    captionLayout="dropdown"
                    fromYear={2000}
                    toYear={currentYear + 5}
                    fixedWeeks
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <InputError message={errors.start_date} />
            </div>

            {/* END DATE */}
            <div className="grid gap-2">
              <Label>Target Selesai</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'h-10 w-full justify-start rounded-xl text-left font-normal',
                      !data.end_date && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {data.end_date
                      ? format(new Date(data.end_date), 'dd/MM/yyyy')
                      : <span>Pilih tanggal</span>}
                  </Button>
                </PopoverTrigger>

                <PopoverContent
                  className="w-auto p-0"
                  align="start"
                  style={{ minHeight: '280px' }}
                >
                  <Calendar
                    mode="single"
                    selected={data.end_date ? new Date(data.end_date) : undefined}
                    onSelect={(date) =>
                      setData('end_date', date ? format(date, 'yyyy-MM-dd') : '')
                    }
                    captionLayout="dropdown"
                    fromYear={currentYear}
                    toYear={currentYear + 30}
                    fixedWeeks
                    initialFocus
                    disabled={(date) =>
                      data.start_date
                        ? date < new Date(data.start_date)
                        : false
                    }
                  />
                </PopoverContent>
              </Popover>
              <InputError message={errors.end_date} />
            </div>
          </div>

          <DialogFooter className='mt-4'>
            <Button
                                 type="button"
                                 variant="outline"
                                 onClick={() => setOpen(false)}
                                 className="h-10 rounded-md"
                             >
                                 Batal
                             </Button>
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
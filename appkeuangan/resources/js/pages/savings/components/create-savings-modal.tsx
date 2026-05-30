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
import { useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar as CalendarIcon, Plus } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

export function CreateSavingsModal() {
  const [open, setOpen] = useState(false)

  const { data, setData, post, processing, errors, reset } = useForm({
    savings_name: '',
    target_amount: '',
    start_date: '',
    end_date: '',
  })

  const currentYear = new Date().getFullYear()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    post(route('tabungan.store'), {
      onSuccess: () => {
        setOpen(false)
        reset()
      },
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
        <Button className="h-9 w-full rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 sm:w-auto flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Tambah
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Tambah Tabungan Baru</DialogTitle>
          <DialogDescription>
            Buat tujuan tabungan baru untuk mengelola masa depan Anda.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="savings_name">Nama Tabungan</Label>
            <Input
              id="savings_name"
              placeholder="Contoh: Beli Laptop Baru"
              value={data.savings_name}
              onChange={(e) => setData('savings_name', e.target.value)}
              className="h-10 rounded-xl"
            />
            <InputError message={errors.savings_name} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="target_amount">Target Jumlah</Label>
            <Input
              id="target_amount"
              type="text"
              placeholder="Rp 0"
              value={formatRupiah(data.target_amount)}
              onChange={(e) => setData('target_amount', unformatRupiah(e.target.value))}
              className="h-10 rounded-xl"
            />
            <InputError message={errors.target_amount} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="start_date">Mulai</Label>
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
                    {data.start_date ? (
                      format(new Date(data.start_date), 'dd/MM/yyyy')
                    ) : (
                      <span>Pilih tanggal</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={data.start_date ? new Date(data.start_date) : undefined}
                    onSelect={(date) =>
                      setData('start_date', date ? format(date, 'yyyy-MM-dd') : '')
                    }
                    initialFocus
                    captionLayout="dropdown"
                    fromYear={1900}
                    toYear={currentYear + 30}
                    fixedWeeks
                  />
                </PopoverContent>
              </Popover>
              <InputError message={errors.start_date} />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="end_date">Target Selesai</Label>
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
                    {data.end_date ? (
                      format(new Date(data.end_date), 'dd/MM/yyyy')
                    ) : (
                      <span>Pilih tanggal</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={data.end_date ? new Date(data.end_date) : undefined}
                    onSelect={(date) => setData('end_date', date ? format(date, 'yyyy-MM-dd') : '')}
                    initialFocus
                    captionLayout="dropdown"
                    fromYear={currentYear}
                    toYear={currentYear + 30}
                    fixedWeeks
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

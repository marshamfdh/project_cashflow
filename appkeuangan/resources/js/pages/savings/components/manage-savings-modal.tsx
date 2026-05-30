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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import InputError from '@/components/input-error'
import { useForm } from '@inertiajs/react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Plus } from 'lucide-react'

type SavingsOption = {
  id: number
  savings_name: string
}

type ManageSavingsModalProps = {
  savingsOptions?: SavingsOption[]
  defaultTab?: 'funds' | 'target'
  defaultSavingsId?: number
  trigger?: React.ReactNode
}

export function ManageSavingsModal({
  savingsOptions = [],
  defaultTab = 'funds',
  defaultSavingsId,
  trigger,
}: ManageSavingsModalProps) {
  const [open, setOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'funds' | 'target'>(defaultTab)

  const fundsForm = useForm({
    savings_id: defaultSavingsId ? String(defaultSavingsId) : '',
    amount: '',
  })

  const targetForm = useForm({
    savings_id: defaultSavingsId ? String(defaultSavingsId) : '',
    additional_target: '',
  })

  const resetAll = () => {
    fundsForm.reset()
    targetForm.reset()
    fundsForm.clearErrors()
    targetForm.clearErrors()
  }

  const handleFundsSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fundsForm.data.savings_id) return
    fundsForm.post(route('tabungan.add-funds', fundsForm.data.savings_id), {
      onSuccess: () => {
        setOpen(false)
        resetAll()
      },
    })
  }

  const handleTargetSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!targetForm.data.savings_id) return
    targetForm.post(route('tabungan.adjust-target', targetForm.data.savings_id), {
      onSuccess: () => {
        setOpen(false)
        resetAll()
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
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) resetAll()
      }}
    >
      <DialogTrigger asChild>
        {trigger || (
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-foreground hover:bg-muted"
          >
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {activeTab === 'funds' ? 'Tambah Dana' : 'Perbesar Target'}
          </DialogTitle>
          <DialogDescription>
            {activeTab === 'funds'
              ? 'Tambah dana untuk tabungan Anda.'
              : 'Perbarui target tabungan Anda.'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 rounded-md bg-muted p-1 mb-4">
          <button
            type="button"
            onClick={() => setActiveTab('funds')}
            className={cn(
              'rounded-md px-4 py-2.5 text-sm font-semibold transition-all',
              activeTab === 'funds'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Tambah Dana
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('target')}
            className={cn(
              'rounded-xl px-4 py-2.5 text-sm font-semibold transition-all',
              activeTab === 'target'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Tambah Target
          </button>
        </div>

        {activeTab === 'funds' && (
          <form onSubmit={handleFundsSubmit} className="grid gap-4">
            {!defaultSavingsId && (
              <div className="grid gap-2">
                <Label>Pilih Tabungan</Label>
                <Select
                  value={fundsForm.data.savings_id}
                  onValueChange={(val) => fundsForm.setData('savings_id', val)}
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Pilih tabungan" />
                  </SelectTrigger>
                  <SelectContent>
                    {savingsOptions.map((item) => (
                      <SelectItem key={item.id} value={String(item.id)}>
                        {item.savings_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <InputError message={fundsForm.errors.savings_id} />
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="amount">Jumlah Dana</Label>
              <Input
                id="amount"
                type="text"
                placeholder="Rp 0"
                value={formatRupiah(fundsForm.data.amount)}
                onChange={(e) => fundsForm.setData('amount', unformatRupiah(e.target.value))}
                className="h-10 rounded-xl"
              />
              <InputError message={fundsForm.errors.amount} />
            </div>

            <DialogFooter>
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
                disabled={fundsForm.processing}
                className="h-10 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Simpan
              </Button>
            </DialogFooter>
          </form>
        )}

        {activeTab === 'target' && (
          <form onSubmit={handleTargetSubmit} className="grid gap-4">
            {!defaultSavingsId && (
              <div className="grid gap-2">
                <Label>Pilih Tabungan</Label>
                <Select
                  value={targetForm.data.savings_id}
                  onValueChange={(val) => targetForm.setData('savings_id', val)}
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Pilih tabungan" />
                  </SelectTrigger>
                  <SelectContent>
                    {savingsOptions.map((item) => (
                      <SelectItem key={item.id} value={String(item.id)}>
                        {item.savings_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <InputError message={targetForm.errors.savings_id} />
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="additional_target">Tambahan Target</Label>
              <Input
                id="additional_target"
                type="text"
                placeholder="Rp 0"
                value={formatRupiah(targetForm.data.additional_target)}
                onChange={(e) =>
                  targetForm.setData('additional_target', unformatRupiah(e.target.value))
                }
                className="h-10 rounded-xl"
              />
              <InputError message={targetForm.errors.additional_target} />
            </div>

            <DialogFooter>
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
                disabled={targetForm.processing}
                className="h-10 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Simpan
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import InputError from '@/components/input-error';
import { useForm } from '@inertiajs/react';
import { Pencil, CalendarIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Debt } from '@/types/debts';

interface DebtType {
    id: number;
    label: string;
}

export function EditDebtModal({
    debt,
    debtTypes,
    trigger,
}: {
    debt: Debt;
    debtTypes: DebtType[];
    trigger?: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const { data, setData, put, processing, errors, reset } = useForm({
        debt_name: debt.debt_name,
        debt_type_id: debt.debt_type_id.toString(),
        total_amount: debt.total_amount.toString(),
        start_date: debt.start_date,
        due_date: debt.due_date,
    });

    useEffect(() => {
        if (debt) {
            setData({
                debt_name: debt.debt_name,
                debt_type_id: debt.debt_type_id.toString(),
                total_amount: debt.total_amount.toString(),
                start_date: debt.start_date,
                due_date: debt.due_date,
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debt]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('hutang.update', debt.id), {
            onSuccess: () => {
                setOpen(false);
                reset();
            },
        });
    };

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
                    <Button variant="ghost" size="icon" className="h-9 w-9 hover:bg-muted">
                        <Pencil className="h-4 w-4" />
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="sm:max-w-[470px]">
                <DialogHeader>
                    <DialogTitle>Edit Hutang / Piutang</DialogTitle>
                    <DialogDescription>Perbarui detail hutang atau piutang ini.</DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                    {/* NAMA */}
                    <div className="grid gap-2">
                        <Label htmlFor="debt_name">Nama</Label>
                        <Input
                            id="debt_name"
                            value={data.debt_name}
                            onChange={(e) => setData('debt_name', e.target.value)}
                            className="h-10 rounded-xl"
                        />
                        <InputError message={errors.debt_name} />
                    </div>

                    {/* TIPE */}
                    <div className="grid gap-2">
                        <Label htmlFor="debt_type_id">Tipe</Label>
                        <Select
                            value={data.debt_type_id}
                            onValueChange={(value) => setData('debt_type_id', value)}
                        >
                            <SelectTrigger id="debt_type_id" className="h-10 rounded-xl">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {debtTypes.map((type) => (
                                    <SelectItem key={type.id} value={type.id.toString()}>
                                        {type.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.debt_type_id} />
                    </div>

                    {/* JUMLAH */}
                    <div className="grid gap-2">
                        <Label htmlFor="total_amount">Jumlah Total</Label>

                        <Input
                            id="total_amount"
                            type="text"
                            placeholder="100.000"
                            value={formatRupiah(data.total_amount)}
                            onChange={(e) =>
                                setData('total_amount', unformatRupiah(e.target.value))
                            }
                            className="h-10 rounded-xl"
                        />

                        <InputError message={errors.total_amount} />
                    </div>

                    {/* TANGGAL */}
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
                                            !data.start_date && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {data.start_date
                                            ? format(new Date(data.start_date), "dd/MM/yyyy")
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
                                        initialFocus
                                        captionLayout="dropdown"
                                        fromYear={1900}
                                        toYear={new Date().getFullYear() + 10}
                                        fixedWeeks
                                    />
                                </PopoverContent>
                            </Popover>
                                <InputError message={errors.start_date} />
                        </div>

                        {/* JATUH TEMPO */}
                        <div className="grid gap-2">
                            <Label htmlFor="due_date">Jatuh Tempo</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className={cn(
                                            "h-10 w-full justify-start rounded-xl text-left font-normal",
                                            !data.due_date && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {data.due_date
                                            ? format(new Date(data.due_date), "dd/MM/yyyy")
                                            : <span>Pilih tanggal</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={data.due_date ? new Date(data.due_date) : undefined}
                                        onSelect={(date) =>
                                            setData('due_date', date ? format(date, 'yyyy-MM-dd') : '')
                                        }
                                        initialFocus
                                        captionLayout="dropdown"
                                        fromYear={1900}
                                        toYear={new Date().getFullYear() + 10}
                                        fixedWeeks
                                    />
                                </PopoverContent>
                            </Popover>
                                <InputError message={errors.due_date} />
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
    );
}

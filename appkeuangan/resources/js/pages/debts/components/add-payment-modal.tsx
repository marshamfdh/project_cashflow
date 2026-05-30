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
import { Textarea } from '@/components/ui/textarea';
import { useForm } from '@inertiajs/react';
import { Plus, CalendarIcon } from 'lucide-react';
import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import InputError from '@/components/input-error';

export function AddPaymentModal({
    debtId,
    remainingAmount,
    trigger,
}: {
    debtId: number;
    remainingAmount: number;
    trigger?: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        payment_amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        notes: '',
    });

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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const amount = Number(data.payment_amount);
        if (amount > remainingAmount) {
            alert('Pembayaran tidak boleh melebihi sisa hutang/piutang');
            return;
        }

        post(route('hutang.payments.store', debtId), {
            onSuccess: () => {
                setOpen(false);
                reset();
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger || (
                    <Button variant="ghost" size="icon" className="h-9 w-9 hover:bg-muted">
                        <Plus size={16} />
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="sm:max-w-[470px]">
                <DialogHeader>
                    <DialogTitle>Pembayaran</DialogTitle>
                    <DialogDescription>
                        Catat pembayaran untuk mengurangi sisa hutang atau piutang ini.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                    {/* JUMLAH PEMBAYARAN */}
                    <div className="grid gap-2">
                        <Label htmlFor="payment_amount">Jumlah Pembayaran</Label>
                        <Input
                            id="payment_amount"
                            type="text"
                            placeholder="Rp 0"
                            value={formatRupiah(data.payment_amount)}
                            onChange={(e) =>
                                setData('payment_amount', unformatRupiah(e.target.value))
                            }
                            className="h-10 rounded-xl"
                        />
                        <div className="flex justify-between items-center px-1">
                            <p className="text-xs text-muted-foreground">
                                Sisa: {formatRupiah(remainingAmount)}
                            </p>
                            <InputError message={errors.payment_amount} />
                        </div>
                    </div>

                    {/* TANGGAL PEMBAYARAN */}
                    <div className="grid gap-2">
                        <Label htmlFor="payment_date">Tanggal Pembayaran</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className={cn(
                                        "h-10 w-full justify-start rounded-xl text-left font-normal",
                                        !data.payment_date && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {data.payment_date
                                        ? format(new Date(data.payment_date), "dd/MM/yyyy")
                                        : <span>Pilih tanggal</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={data.payment_date ? new Date(data.payment_date) : undefined}
                                    onSelect={(date) =>
                                        setData('payment_date', date ? format(date, 'yyyy-MM-dd') : '')
                                    }
                                    initialFocus
                                    captionLayout="dropdown"
                                    fromYear={1900}
                                    toYear={new Date().getFullYear() + 10}
                                    fixedWeeks
                                />
                            </PopoverContent>
                        </Popover>
                        <div className="min-h-[20px]">
                            <InputError message={errors.payment_date} />
                        </div>
                    </div>

                    {/* CATATAN */}
                    <div className="grid gap-2">
                        <Label htmlFor="notes">Catatan</Label>
                        <Textarea
                            id="notes"
                            placeholder="Catatan pembayaran (opsional)"
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            className="rounded-xl min-h-[80px]"
                        />
                        <InputError message={errors.notes} />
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
                            disabled={processing || !data.payment_amount || Number(data.payment_amount) <= 0}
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

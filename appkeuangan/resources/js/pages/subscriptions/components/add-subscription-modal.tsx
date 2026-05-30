import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';

interface AddSubscriptionModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    subscription?: any | null;
    accounts: any[];
    categories: any[];
    billingCycles: any[];
}

export default function AddSubscriptionModal({
    open,
    onOpenChange,
    subscription,
    accounts,
    categories,
    billingCycles,
}: AddSubscriptionModalProps) {
    const { data, setData, post, put, processing, reset, errors, clearErrors } = useForm({
        subscription_name: '',
        payment_amount: '',
        billing_cycle_id: '',
        next_billing_date: new Date().toISOString().split('T')[0],
        financial_account_id: '',
        financial_category_id: '',
        is_active: true,
    });

    const formatRupiah = (value: string | number) => {
        if (!value) return '';
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(Number(value));
    };

    const unformatRupiah = (value: string) => {
        return value.replace(/[^\d]/g, '');
    };

    useEffect(() => {
        if (subscription) {
            setData({
                subscription_name: subscription.subscription_name,
                payment_amount: subscription.amount.toString(),
                billing_cycle_id: subscription.billing_cycle_id.toString(),
                next_billing_date: subscription.next_billing_date,
                financial_account_id: subscription.financial_account_id.toString(),
                financial_category_id: subscription.financial_category_id.toString(),
                is_active: !!subscription.is_active,
            });
        } else {
            reset();
        }
    }, [subscription, open]);

    useEffect(() => {
        if (!open) {
            clearErrors();
        }
    }, [open]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (subscription) {
            put(`/langganan/${subscription.id}`, {
                onSuccess: () => {
                    onOpenChange(false);
                    reset();
                },
                onError: (err) => {
                    const errorMsg = Object.values(err)[0] || 'Periksa kembali data yang dimasukkan';
                    toast.error(`Gagal menyimpan: ${errorMsg}`);
                }
            });
        } else {
            post('/langganan', {
                onSuccess: () => {
                    onOpenChange(false);
                    reset();
                },
                onError: (err) => {
                    const errorMsg = Object.values(err)[0] || 'Periksa kembali data yang dimasukkan';
                    toast.error(`Gagal menyimpan: ${errorMsg}`);
                }
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{subscription ? 'Edit Subscription' : 'Tambah Subscription Baru'}</DialogTitle>
                    <DialogDescription>
                        Kelola layanan berlangganan Anda agar tercatat otomatis oleh sistem.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label htmlFor="subscription_name">Nama Layanan</Label>
                        <Input
                            id="subscription_name"
                            placeholder="Netflix, Spotify, Canva, dll."
                            value={data.subscription_name}
                            onChange={e => setData('subscription_name', e.target.value)}
                            required
                            className="h-10 rounded-xl"
                        />
                        <InputError message={errors.subscription_name} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="payment_amount">Jumlah Biaya</Label>
                            <Input
                                id="payment_amount"
                                type="text"
                                placeholder="Rp 0"
                                value={formatRupiah(data.payment_amount)}
                                onChange={e => setData('payment_amount', unformatRupiah(e.target.value))}
                                required
                                className="h-10 rounded-xl"
                            />
                            <InputError message={errors.payment_amount} />
                        </div>
                        <div className="space-y-2">
                            <Label>Siklus Penagihan</Label>
                            <Select
                                value={data.billing_cycle_id}
                                onValueChange={val => setData('billing_cycle_id', val)}
                            >
                                <SelectTrigger className="h-10 rounded-xl">
                                    <SelectValue placeholder="Pilih siklus" />
                                </SelectTrigger>
                                <SelectContent>
                                    {billingCycles.map((cycle) => (
                                        <SelectItem key={cycle.id} value={cycle.id.toString()}>
                                            {cycle.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.billing_cycle_id} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="next_billing_date">Tanggal Penagihan Berikutnya</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className={cn(
                                            "h-10 w-full justify-start rounded-xl text-left font-normal",
                                            !data.next_billing_date && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {data.next_billing_date
                                            ? format(new Date(data.next_billing_date), "dd/MM/yyyy")
                                            : <span>Pilih tanggal</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={data.next_billing_date ? new Date(data.next_billing_date) : undefined}
                                        onSelect={(date) =>
                                            setData('next_billing_date', date ? format(date, 'yyyy-MM-dd') : '')
                                        }
                                        initialFocus
                                        captionLayout="dropdown"
                                        fromYear={new Date().getFullYear()}
                                        toYear={new Date().getFullYear() + 10}
                                        fixedWeeks
                                    />
                                </PopoverContent>
                            </Popover>
                            <InputError message={errors.next_billing_date} />
                        </div>
                        <div className="space-y-2">
                            <Label>Sumber Pembayaran</Label>

                            <Select
                                value={data.financial_account_id}
                                onValueChange={(val) => setData('financial_account_id', val)}
                            >
                                <SelectTrigger className="h-10 rounded-xl">
                                    <SelectValue placeholder="Pilih akun" />
                                </SelectTrigger>

                                <SelectContent>
                                    {accounts.length === 0 ? (
                                        <SelectItem value="__empty" disabled>
                                            Belum ada akun
                                        </SelectItem>
                                    ) : (
                                        accounts.map((acc) => (
                                            <SelectItem key={acc.id} value={acc.id.toString()}>
                                                {acc.account_name}
                                            </SelectItem>
                                        ))
                                    )}
                                </SelectContent>
                            </Select>

                            <InputError message={errors.financial_account_id} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Kategori Pengeluaran</Label>
                        <Select
                            value={data.financial_category_id}
                            onValueChange={val => setData('financial_category_id', val)}
                        >
                            <SelectTrigger className="h-10 rounded-xl">
                                <SelectValue placeholder="Pilih kategori" />
                            </SelectTrigger>
                            <SelectContent>
                                {categories.map((cat) => (
                                    <SelectItem key={cat.id} value={cat.id.toString()}>
                                        {cat.category_name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.financial_category_id} />
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-10 rounded-md">
                            Batal
                        </Button>
                        <Button type="submit" disabled={processing} className="h-10 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">
                            {subscription ? 'Simpan' : 'Tambah'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

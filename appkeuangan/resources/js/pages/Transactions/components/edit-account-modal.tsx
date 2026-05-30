import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Edit3, Wallet2, Wallet, Landmark } from 'lucide-react';
import { toast } from 'sonner';

import { BankSelector } from './bank-selector';
import { getBankLogo } from '../constants/bank-logos';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogClose,
} from '@/components/ui/dialog';
import { X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Account } from '../types';

function getAccountIcon(typeCode?: string) {
    const code = typeCode?.toUpperCase() || '';
    if (code.includes('BANK')) return Landmark;
    if (code.includes('E-WALLET') || code.includes('ELECTRONIC') || code.includes('WALLET')) return Wallet;
    return Wallet2;
}

type AccountType = {
    id: number;
    code: string;
    label: string;
};

type Props = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    accountTypes: AccountType[];
    account: Account | null;
    cardColors: { id: number; value1: string; label: string }[];
};

type FormData = {
    account_name: string;
    account_type_id: string;
    provider: string;
    balance: string;
    color: string;
};

const DEFAULT_FORM: FormData = {
    account_name: '',
    account_type_id: '',
    provider: '',
    balance: '',
    color: 'bg-primary',
};

const formatRupiah = (value: string | number) => {
    if (!value) return '';
    return new Intl.NumberFormat('id-ID').format(Number(value));
};

function ColorPicker({
    value,
    onChange,
    options = [],
}: {
    value: string;
    onChange: (value: string) => void;
    options?: { value: string; label: string }[];
}) {
    return (
        <div className="flex flex-wrap gap-2">
            {options.map((option) => {
                const isActive = value === option.value;
                const isHex = option.value.startsWith('#');

                return (
                    <button
                        key={option.value}
                        type="button"
                        aria-label={`Pilih warna ${option.label}`}
                        title={option.label}
                        onClick={() => onChange(option.value)}
                        className={cn(
                            'h-7 w-7 rounded-full border-2 transition-all',
                            !isHex && option.value,
                            isActive ? 'scale-105 border-primary' : 'border-border'
                        )}
                        style={isHex ? { backgroundColor: option.value } : {}}
                    />
                );
            })}
        </div>
    );
}

export default function EditAccountModal({
    isOpen,
    onOpenChange,
    accountTypes = [],
    account,
    cardColors = [],
}: Props) {
    const {
        data,
        setData,
        put,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm<FormData>(DEFAULT_FORM);

    useEffect(() => {
        if (isOpen && account) {
            setData({
                account_name: account.account_name || account.name || '',
                account_type_id: account.account_type_id ? String(account.account_type_id) : '',
                provider: account.provider || '',
                balance: account.balance !== undefined ? String(account.balance) : '',
                color: account.color || DEFAULT_FORM.color,
            });
            clearErrors();
        } else if (!isOpen) {
            reset();
            clearErrors();
        }
    }, [isOpen, account, clearErrors, reset, setData]);

    const handleSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();

        if (!account) return;

        const normalizedBalance = Number(data.balance);

        if (!data.account_name.trim()) {
            toast.error('Nama akun wajib diisi');
            return;
        }

        if (!data.account_type_id) {
            toast.error('Tipe akun wajib dipilih');
            return;
        }

        if (!Number.isFinite(normalizedBalance) || normalizedBalance < 0) {
            toast.error('Saldo tidak valid');
            return;
        }

        put(route('accounts.update', account.id), {
            preserveScroll: true,
            onSuccess: () => {
                onOpenChange(false);
            },
            onError: (err) => {
                const errorMsg = Object.values(err)[0] || 'Periksa kembali data yang dimasukkan';
                toast.error(`Gagal memperbarui: ${errorMsg}`);
            },
        });
    };

    if (!account) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent showCloseButton={false} className="sm:max-w-[450px] p-0 overflow-hidden gap-0">
                {/* 🔒 STICKY HEADER */}
                <div className="flex items-start justify-between sticky top-0 z-10 bg-background border-b px-6 py-4 shadow-[inset_0_-1px_4px_rgba(0,0,0,0.12)]">
                    <DialogHeader>
                        <DialogTitle>Edit Akun</DialogTitle>
                        <DialogDescription>
                            Ubah detail akun keuangan Anda.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogClose className="rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground mt-1">
                        <X className="h-5 w-5" />
                        <span className="sr-only">Close</span>
                    </DialogClose>
                </div>

                <div className="max-h-[80vh] overflow-y-auto px-6 py-4 scrollbar-hide">
                    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                        <div className="space-y-5">
                            <div className="space-y-2">
                                <label className="ml-1 text-sm font-semibold text-foreground">Nama Akun</label>
                                <Input
                                    value={data.account_name}
                                    onChange={(e) => setData('account_name', e.target.value)}
                                    placeholder="Contoh: Dana, BCA, Cash"
                                    className="h-10 rounded-xl"
                                    maxLength={50}
                                    required
                                />
                                {errors.account_name && (
                                    <p className="ml-1 text-xs text-destructive">{errors.account_name}</p>
                                )}
                            </div>
                            
                            <div className="space-y-2">
                                <label className="ml-1 text-sm font-semibold text-foreground">Bank / E-Wallet (Opsional)</label>
                                <BankSelector
                                    value={data.provider}
                                    onChange={(val) => setData('provider', val)}
                                />
                                <p className="ml-1 text-[10px] text-muted-foreground">Pilih penyedia untuk menampilkan logo pada kartu.</p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="ml-1 text-sm font-semibold text-foreground">Tipe Akun</label>
                                    <Select
                                        value={data.account_type_id}
                                        onValueChange={(value) => setData('account_type_id', value)}
                                    >
                                        <SelectTrigger className="h-10 rounded-xl">
                                            <SelectValue placeholder="Pilih tipe" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {accountTypes.map((option) => (
                                                <SelectItem key={option.id} value={String(option.id)}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.account_type_id && (
                                        <p className="ml-1 text-xs text-destructive">{errors.account_type_id}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="ml-1 text-sm font-semibold text-foreground">
                                        Saldo (Rp)
                                    </label>
                                    <Input
                                        type="text"
                                        inputMode="numeric"
                                        value={data.balance ? `Rp ${formatRupiah(data.balance)}` : ''}
                                        onChange={(e) => {
                                            const raw = e.target.value.replace(/\D/g, '');
                                            setData('balance', raw);
                                        }}
                                        placeholder="Rp 0"
                                        className="h-10 rounded-xl"
                                        required
                                    />
                                    {errors.balance && (
                                        <p className="ml-1 text-xs text-destructive">{errors.balance}</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="ml-1 text-sm font-semibold text-foreground">Warna Kartu</label>
                                <ColorPicker
                                    value={data.color}
                                    onChange={(value) => setData('color', value)}
                                    options={cardColors.map(c => ({ value: c.value1, label: c.label }))}
                                />
                                {errors.color && (
                                    <p className="ml-1 text-xs text-destructive">{errors.color}</p>
                                )}
                            </div>

                            <div className="rounded-2xl border border-border bg-muted/50 p-4">
                                <p className="mb-3 ml-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                    Preview Kartu
                                </p>

                                <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                                    <div 
                                        className={cn('h-1.5 w-full', !data.color?.startsWith('#') && (data.color || 'bg-primary'))} 
                                        style={data.color?.startsWith('#') ? { backgroundColor: data.color } : {}}
                                    />

                                    <div className="border-b border-border/50 p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm overflow-hidden">
                                                {(() => {
                                                    const bankLogo = getBankLogo(data.provider);
                                                    if (bankLogo) {
                                                        return (
                                                            <img 
                                                                src={bankLogo} 
                                                                alt={data.provider} 
                                                                className="h-full w-full object-contain p-1.5" 
                                                            />
                                                        );
                                                    }
                                                    const typeCode = accountTypes.find(
                                                        (t) => String(t.id) === data.account_type_id
                                                    )?.code;
                                                    const Icon = getAccountIcon(typeCode);
                                                    return <Icon className="h-5 w-5" />;
                                                })()}
                                                <div
                                                    className={cn(
                                                        'absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-white',
                                                        !data.color?.startsWith('#') && (data.color || 'bg-primary')
                                                    )}
                                                    style={data.color?.startsWith('#') ? { backgroundColor: data.color } : {}}
                                                />
                                            </div>

                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className={cn(
                                                            'h-2 w-2 rounded-full',
                                                            !data.color?.startsWith('#') && (data.color || 'bg-primary')
                                                        )}
                                                        style={data.color?.startsWith('#') ? { backgroundColor: data.color } : {}}
                                                    />
                                                    <p className="truncate text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                                        {data.account_name || 'Nama Akun'}
                                                    </p>
                                                </div>

                                                <h3 className="mt-0.5 text-lg font-black tracking-tight text-foreground tabular-nums">
                                                    Rp{' '}
                                                    {Number.isFinite(Number(data.balance))
                                                        ? Number(data.balance).toLocaleString('id-ID')
                                                        : '0'}
                                                </h3>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <DialogFooter className="mt-4">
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
                                {processing ? 'Menyimpan...' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}
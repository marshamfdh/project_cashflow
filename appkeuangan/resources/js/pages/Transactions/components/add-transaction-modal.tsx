import React, { FormEventHandler, useEffect, useMemo } from 'react';
import { useForm } from '@inertiajs/react';
import { toast } from 'sonner';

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
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Wallet, Calendar as CalendarIcon, LayoutGrid, X } from 'lucide-react';

import type { Account, Category, TransactionType } from '../types';

const formatRupiah = (value: string | number) => {
    if (!value) return '';
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(Number(value));
};

const unformatRupiah = (value: string) => {
    return value.replace(/[^\d]/g, '');
};

type TransactionMode = 'expense' | 'income' | 'transfer';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    transactionTypeUI: TransactionMode;
    setTransactionTypeUI: (value: TransactionMode) => void;
    accounts: Account[];
    categories: Category[];
    transactionTypes: TransactionType[];
};

type FormData = {
    financial_account_id: string;
    from_financial_account_id: string;
    to_financial_account_id: string;
    financial_category_id: string;
    transaction_type_id: string;
    amount: string;
    description: string;
    transaction_date: string;
};

const DEFAULT_FORM: FormData = {
    financial_account_id: '',
    from_financial_account_id: '',
    to_financial_account_id: '',
    financial_category_id: '',
    transaction_type_id: '',
    amount: '',
    description: '',
    transaction_date: new Date().toISOString().split('T')[0],
};

function getTransactionTypeIdMap(transactionTypes: TransactionType[]) {
    return {
        INCOME: transactionTypes.find((item) => item.code === 'INCOME')?.id,
        EXPENSE: transactionTypes.find((item) => item.code === 'EXPENSE')?.id,
        TRANSFER: transactionTypes.find((item) => item.code === 'TRANSFER')?.id,
    };
}

function getFilteredCategories(
    categories: Category[],
    selectedType: TransactionMode,
    typeIdMap: ReturnType<typeof getTransactionTypeIdMap>,
    selectedAccountId: string
) {
    if (selectedType === 'transfer') return [];

    const targetTypeId =
        selectedType === 'expense' ? typeIdMap.EXPENSE : typeIdMap.INCOME;

    if (!targetTypeId) return [];

    return categories.filter((category) => {
        const matchesType = Number(category.transaction_type_id) === Number(targetTypeId);
        if (!matchesType) return false;

        // If no account selected, show only general categories
        if (!selectedAccountId) return !category.user_account_id;

        // Show general categories OR categories specific to this account
        return !category.user_account_id || Number(category.user_account_id) === Number(selectedAccountId);
    });
}

function getTypeLabel(type: TransactionMode) {
    if (type === 'expense') return 'Keluar';
    if (type === 'income') return 'Masuk';
    return 'Transfer';
}

export default function AddTransactionModal({
    open,
    onOpenChange,
    transactionTypeUI,
    setTransactionTypeUI,
    accounts,
    categories,
    transactionTypes,
}: Props) {
    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm<FormData>(DEFAULT_FORM);

    const typeIdMap = useMemo(
        () => getTransactionTypeIdMap(transactionTypes),
        [transactionTypes]
    );

    const filteredCategories = useMemo(
        () => getFilteredCategories(categories, transactionTypeUI, typeIdMap, data.financial_account_id),
        [categories, transactionTypeUI, typeIdMap, data.financial_account_id]
    );

    const isTransfer = transactionTypeUI === 'transfer';


    useEffect(() => {
        if (open) {
            // Initialize transaction_type_id based on default UI type (expense)
            const initialTypeId = typeIdMap.EXPENSE;
            if (initialTypeId) {
                setData('transaction_type_id', String(initialTypeId));
            }
        } else {
            reset();
            clearErrors();
            setTransactionTypeUI('expense');
        }
    }, [open, typeIdMap]);

    useEffect(() => {
        if (!isTransfer) {
            const selectedCategoryStillExists = filteredCategories.some(
                (category) => String(category.id) === data.financial_category_id
            );

            if (!selectedCategoryStillExists) {
                setData('financial_category_id', '');
            }
        }
    }, [filteredCategories, data.financial_category_id, isTransfer, setData]);

    const handleSubmit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();

        const normalizedAmount = Number(data.amount);

        if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
            toast.error('Nominal transaksi harus lebih dari 0');
            return;
        }

        if (isTransfer) {
            if (!data.from_financial_account_id || !data.to_financial_account_id) {
                toast.error('Pilih akun asal dan akun tujuan');
                return;
            }

            if (data.from_financial_account_id === data.to_financial_account_id) {
                toast.error('Akun asal dan akun tujuan tidak boleh sama');
                return;
            }
        } else {
            if (!data.financial_account_id) {
                toast.error('Pilih akun transaksi');
                return;
            }

            if (!data.financial_category_id) {
                toast.error('Pilih kategori transaksi');
                return;
            }
        }

        const routeName = isTransfer ? 'transaksi.transfer' : 'transaksi.store';

        post(route(routeName), {
            preserveScroll: true,
            onSuccess: () => {
                // toast.success handled globally
                onOpenChange(false);
                reset();
            },
            onError: (err) => {
                const errorMsg = Object.values(err)[0] || 'Periksa kembali data yang dimasukkan';
                toast.error(`Gagal menyimpan: ${errorMsg}`);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent showCloseButton={false} className="sm:max-w-[450px] p-0 overflow-hidden gap-0">
                {/* 🔒 STICKY HEADER */}
                <div className="flex items-start justify-between sticky top-0 z-10 bg-background border-b px-6 py-4 shadow-[inset_0_-1px_4px_rgba(0,0,0,0.12)]">
                    <DialogHeader>
                        <DialogTitle>Tambah Transaksi</DialogTitle>
                        <DialogDescription>
                            Catat transaksi keuangan Anda.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogClose className="rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground mt-1">
                        <X className="h-5 w-5" />
                        <span className="sr-only">Close</span>
                    </DialogClose>
                </div>

                <div className="max-h-[80vh] overflow-y-auto px-6 py-4 scrollbar-hide">
                    <div className="pt-2">
                        <div className="grid grid-cols-3 rounded-xl bg-muted/80 p-1">
                            {(['expense', 'income', 'transfer'] as const).map((type) => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => {
                                        setTransactionTypeUI(type);
                                        clearErrors();

                                        // Reset fields based on type manually
                                        if (type === 'expense' && typeIdMap.EXPENSE) {
                                            setData(prev => ({
                                                ...prev,
                                                transaction_type_id: String(typeIdMap.EXPENSE),
                                                from_financial_account_id: '',
                                                to_financial_account_id: '',
                                            }));
                                        } else if (type === 'income' && typeIdMap.INCOME) {
                                            setData(prev => ({
                                                ...prev,
                                                transaction_type_id: String(typeIdMap.INCOME),
                                                from_financial_account_id: '',
                                                to_financial_account_id: '',
                                            }));
                                        } else if (type === 'transfer' && typeIdMap.TRANSFER) {
                                            setData(prev => ({
                                                ...prev,
                                                transaction_type_id: String(typeIdMap.TRANSFER),
                                                financial_category_id: '',
                                                financial_account_id: '',
                                            }));
                                        }
                                    }}
                                    className={cn(
                                        'rounded-lg py-2 text-xs font-bold transition-all',
                                        transactionTypeUI === type
                                            ? 'bg-card text-black shadow-sm'
                                            : 'text-muted-foreground hover:text-foreground'
                                    )}
                                >
                                    {getTypeLabel(type)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                        <div className="space-y-4">
                            <div
                                className={cn(
                                    'grid gap-4',
                                    isTransfer ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                                )}
                            >
                                <div className="grid gap-2">
                                    <Label htmlFor="date">Tanggal</Label>
                                    <Input
                                        id="date"
                                        type="date"
                                        value={data.transaction_date}
                                        onChange={(e) => setData('transaction_date', e.target.value)}
                                        className="h-10 rounded-xl"
                                        required
                                    />
                                    {errors.transaction_date && (
                                        <p className="text-xs text-destructive">{errors.transaction_date}</p>
                                    )}
                                </div>

                                {!isTransfer && (
                                    <div className="grid gap-2">
                                        <Label htmlFor="category">Kategori</Label>

                                        <Select
                                            value={data.financial_category_id}
                                            onValueChange={(value) => setData('financial_category_id', value)}
                                        >
                                            <SelectTrigger
                                                id="category"
                                                className="h-10 w-full min-w-0 rounded-xl"
                                            >
                                                <div className="flex min-w-0 flex-1 items-center gap-2 text-left">
                                                    <LayoutGrid className="h-4 w-4 shrink-0 text-muted-foreground" />
                                                    <span className="min-w-0 flex-1 truncate">
                                                        <SelectValue placeholder="Pilih kategori" />
                                                    </span>
                                                </div>
                                            </SelectTrigger>

                                            <SelectContent>
                                                {filteredCategories.length > 0 ? (
                                                    filteredCategories.map((category) => (
                                                        <SelectItem key={category.id} value={String(category.id)}>
                                                            {category.category_name}
                                                        </SelectItem>
                                                    ))
                                                ) : (
                                                    <SelectItem value="__empty" disabled>
                                                        Belum ada kategori
                                                    </SelectItem>
                                                )}
                                            </SelectContent>
                                        </Select>

                                        {errors.financial_category_id && (
                                            <p className="text-xs text-destructive">{errors.financial_category_id}</p>
                                        )}
                                    </div>)}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">Deskripsi</Label>
                                <Input
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder={
                                        isTransfer
                                            ? 'Contoh: Pindah saldo ke e-wallet'
                                            : 'Contoh: Beli kopi'
                                    }
                                    className="h-10 rounded-xl"
                                />
                                {errors.description && (
                                    <p className="text-xs text-destructive">{errors.description}</p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="amount">Nominal (Rupiah)</Label>
                                <Input
                                    id="amount"
                                    type="text"
                                    inputMode="numeric"
                                    value={formatRupiah(data.amount)}
                                    onChange={(e) => {
                                        setData("amount", unformatRupiah(e.target.value));
                                    }}
                                    placeholder="Rp 0"
                                    className="h-10 rounded-xl"
                                    required
                                />
                                {errors.amount && <p className="text-xs text-destructive">{errors.amount}</p>}
                            </div>

                            {isTransfer ? (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="from_account">Akun Asal</Label>
                                        <Select
                                            value={data.from_financial_account_id}
                                            onValueChange={(value) => setData('from_financial_account_id', value)}
                                        >
                                            <SelectTrigger id="from_account" className="h-10 w-full rounded-xl">
                                                <div className="flex flex-1 items-center gap-2 min-w-0 text-left">
                                                    <div className="flex-1 truncate">
                                                        <SelectValue placeholder="Pilih akun asal" />
                                                    </div>
                                                </div>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {accounts.length > 0 ? (
                                                    accounts.map((account) => (
                                                        <SelectItem key={account.id} value={String(account.id)}>
                                                            {account.account_name}
                                                        </SelectItem>
                                                    ))
                                                ) : (
                                                    <SelectItem value="__empty" disabled>
                                                        Belum ada akun
                                                    </SelectItem>
                                                )}
                                            </SelectContent>
                                        </Select>
                                        {errors.from_financial_account_id && (
                                            <p className="text-xs text-destructive">
                                                {errors.from_financial_account_id}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="to_account">Akun Tujuan</Label>
                                        <Select
                                            value={data.to_financial_account_id}
                                            onValueChange={(value) => setData('to_financial_account_id', value)}
                                        >
                                            <SelectTrigger id="to_account" className="h-10 w-full rounded-xl">
                                                <div className="flex flex-1 items-center gap-2 min-w-0 text-left">
                                                    <div className="flex-1 truncate">
                                                        <SelectValue placeholder="Pilih akun tujuan" />
                                                    </div>
                                                </div>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {accounts.length > 0 ? (
                                                    accounts.map((account) => (
                                                        <SelectItem
                                                            key={account.id}
                                                            value={String(account.id)}
                                                            disabled={data.from_financial_account_id === String(account.id)}
                                                        >
                                                            {account.account_name}
                                                        </SelectItem>
                                                    ))
                                                ) : (
                                                    <SelectItem value="__empty" disabled>
                                                        Belum ada akun
                                                    </SelectItem>
                                                )}
                                            </SelectContent>
                                        </Select>
                                        {errors.to_financial_account_id && (
                                            <p className="text-xs text-destructive">{errors.to_financial_account_id}</p>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="grid gap-2">
                                    <Label htmlFor="account">Gunakan Akun</Label>
                                    <Select
                                        value={data.financial_account_id}
                                        onValueChange={(value) => setData('financial_account_id', value)}
                                    >
                                        <SelectTrigger id="account" className="h-10 w-full rounded-xl">
                                            <div className="flex flex-1 items-center gap-2 min-w-0 text-left">
                                                <div className="flex-1 truncate">
                                                    <SelectValue placeholder="Pilih akun transaksi" />
                                                </div>
                                            </div>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {accounts.length > 0 ? (
                                                accounts.map((account) => (
                                                    <SelectItem key={account.id} value={String(account.id)}>
                                                        {account.account_name}
                                                    </SelectItem>
                                                ))
                                            ) : (
                                                <SelectItem value="__empty" disabled>
                                                    Belum ada akun
                                                </SelectItem>
                                            )}
                                        </SelectContent>
                                    </Select>
                                    {errors.financial_account_id && (
                                        <p className="text-xs text-destructive">{errors.financial_account_id}</p>
                                    )}
                                </div>
                            )}
                        </div>

                        <DialogFooter className="flex gap-2 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                className="h-10 rounded-md"
                            >
                                Batal
                            </Button>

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
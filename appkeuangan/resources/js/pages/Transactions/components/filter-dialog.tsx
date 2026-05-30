import React from 'react';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Account, Category, RangeFilter, SortOption, TxCode } from '../types';

type FilterDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    range: RangeFilter;
    setRange: (val: RangeFilter) => void;
    typeFilter: 'all' | TxCode;
    setTypeFilter: (val: 'all' | TxCode) => void;
    accountFilter: string;
    setAccountFilter: (val: string) => void;
    categoryFilter: string;
    setCategoryFilter: (val: string) => void;
    sortBy: SortOption;
    setSortBy: (val: SortOption) => void;
    accounts: Account[];
    categories: Category[];
    onReset: () => void;
};

const SORT_OPTIONS: Record<string, SortOption> = {
    newest: { column: 'transaction_date', direction: 'desc' },
    oldest: { column: 'transaction_date', direction: 'asc' },
    amountDesc: { column: 'amount', direction: 'desc' },
    amountAsc: { column: 'amount', direction: 'asc' },
};

const getSortKey = (sortBy: SortOption): string => {
    for (const [key, value] of Object.entries(SORT_OPTIONS)) {
        if (value.column === sortBy.column && value.direction === sortBy.direction) {
            return key;
        }
    }
    return 'newest';
};

export default function FilterDialog({
    open,
    onOpenChange,
    range,
    setRange,
    typeFilter,
    setTypeFilter,
    accountFilter,
    setAccountFilter,
    categoryFilter,
    setCategoryFilter,
    sortBy,
    setSortBy,
    accounts,
    categories,
    onReset,
}: FilterDialogProps) {
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Filter Transaksi</SheetTitle>
                    <SheetDescription>Sesuaikan filter untuk mencari transaksi</SheetDescription>
                </SheetHeader>

                <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <Label>Rentang Waktu</Label>
                        <Select value={range} onValueChange={(v: string) => setRange(v as RangeFilter)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih rentang waktu" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="thisMonth">Bulan Ini</SelectItem>
                                <SelectItem value="7d">7 Hari Terakhir</SelectItem>
                                <SelectItem value="30d">30 Hari Terakhir</SelectItem>
                                <SelectItem value="all">Semua Waktu</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Jenis Transaksi</Label>
                        <Select value={typeFilter} onValueChange={(v: string) => setTypeFilter(v as 'all' | TxCode)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Semua Jenis" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Semua Jenis</SelectItem>
                                <SelectItem value="EXPENSE">Pengeluaran</SelectItem>
                                <SelectItem value="INCOME">Pemasukan</SelectItem>
                                <SelectItem value="TRANSFER">Transfer</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Akun</Label>
                        <Select value={accountFilter} onValueChange={setAccountFilter}>
                            <SelectTrigger>
                                <SelectValue placeholder="Semua Akun" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Semua Akun</SelectItem>
                                {accounts.map((acc) => (
                                    <SelectItem key={acc.id} value={String(acc.id)}>
                                        {acc.account_name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Kategori</Label>
                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                            <SelectTrigger>
                                <SelectValue placeholder="Semua Kategori" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Semua Kategori</SelectItem>
                                {categories.map((cat) => (
                                    <SelectItem key={cat.id} value={String(cat.id)}>
                                        {cat.category_name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Urutkan Berdasarkan</Label>
                        <Select
                            value={getSortKey(sortBy)}
                            onValueChange={(v: string) => setSortBy(SORT_OPTIONS[v] || SORT_OPTIONS.newest)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih urutan" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="newest">Terbaru</SelectItem>
                                <SelectItem value="oldest">Terlama</SelectItem>
                                <SelectItem value="amountDesc">Nominal Tertinggi</SelectItem>
                                <SelectItem value="amountAsc">Nominal Terendah</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <SheetFooter className="mt-4 flex flex-row gap-2">
                    <Button variant="outline" className="w-full" onClick={() => { onReset(); onOpenChange(false); }}>
                        Reset
                    </Button>
                    <Button className="w-full" onClick={() => onOpenChange(false)}>
                        Terapkan
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
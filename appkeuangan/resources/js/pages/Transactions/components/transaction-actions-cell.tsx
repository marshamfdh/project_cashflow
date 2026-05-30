import React from 'react';
import { Filter, Search, CalendarClock, LayoutGrid } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Account, Category, RangeFilter, TxCode } from '../types';

interface TransactionActionsCellProps {
    q: string;
    setQ: (value: string) => void;
    range: RangeFilter;
    setRange: (val: RangeFilter) => void;
    typeFilter: 'all' | TxCode;
    setTypeFilter: (val: 'all' | TxCode) => void;
    accountFilter: string;
    setAccountFilter: (val: string) => void;
    categoryFilter: string;
    setCategoryFilter: (val: string) => void;
    accounts: Account[];
    categories: Category[];
}

export function TransactionActionsCell({
    q,
    setQ,
    range,
    setRange,
    typeFilter,
    setTypeFilter,
    accountFilter,
    setAccountFilter,
    categoryFilter,
    setCategoryFilter,
    accounts,
    categories,
}: TransactionActionsCellProps) {
    return (
        <div className="flex flex-col gap-4">
            <h3 className="text-lg font-semibold text-foreground px-1">Riwayat Transaksi</h3>
            
            <div className="flex flex-wrap items-center gap-3">
                {/* Search */}
                <div className="relative w-full md:w-[280px]">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Cari transaksi dan kategori..."
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        className="h-9 rounded-md pl-10 text-sm border-border bg-card"
                    />
                </div>

                {/* Range */}
                <Select value={range} onValueChange={(v: RangeFilter) => setRange(v)}>
                    <SelectTrigger className="h-9 w-[150px] rounded-md text-sm border-border bg-card">
                        <div className="flex items-center gap-2 min-w-0">
                            <CalendarClock className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div className="truncate">
                                <SelectValue placeholder="Waktu" />
                            </div>
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="thisMonth">Bulan Ini</SelectItem>
                        <SelectItem value="7d">7 Hari Terakhir</SelectItem>
                        <SelectItem value="30d">30 Hari Terakhir</SelectItem>
                        <SelectItem value="all">Semua Waktu</SelectItem>
                    </SelectContent>
                </Select>

                {/* Type */}
                <Select value={typeFilter} onValueChange={(v: 'all' | TxCode) => setTypeFilter(v)}>
                    <SelectTrigger className="h-9 w-[160px] rounded-md text-sm border-border bg-card">
                        <div className="flex items-center gap-2 min-w-0">
                            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div className="truncate">
                                <SelectValue placeholder="Jenis" />
                            </div>
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Semua Jenis</SelectItem>
                        <SelectItem value="EXPENSE">Pengeluaran</SelectItem>
                        <SelectItem value="INCOME">Pemasukan</SelectItem>
                        <SelectItem value="TRANSFER">Transfer</SelectItem>
                    </SelectContent>
                </Select>

                {/* Account */}
                <Select value={accountFilter} onValueChange={setAccountFilter}>
                    <SelectTrigger className="h-9 w-[160px] rounded-md text-sm border-border bg-card">
                        <div className="flex items-center gap-2 min-w-0">
                            <LayoutGrid className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div className="truncate">
                                <SelectValue placeholder="Semua Akun" />
                            </div>
                        </div>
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

                {/* Category */}
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="h-9 w-[190px] rounded-md text-sm border-border bg-card">
                        <div className="flex items-center gap-2 min-w-0">
                            <LayoutGrid className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div className="truncate">
                                <SelectValue placeholder="Semua Kategori" />
                            </div>
                        </div>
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
        </div>
    );
}

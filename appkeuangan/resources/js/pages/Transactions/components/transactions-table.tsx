import React from 'react';
import {
    ChevronLeft,
    ChevronRight,
    Filter,
    Search,
    XCircle,
    ArrowDownCircle,
    ArrowLeftRight,
    ArrowUpCircle,
    ChevronsLeft,
    ChevronsRight,
    MoreHorizontal,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
} from 'lucide-react';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

import type { Account, Category, SortOption, Transaction } from '../types';
import {
    getAccountNameById,
    getCategoryNameById,
    toLabelDate,
    formatTransactionAmount,
    getTransactionAmountClass,
} from '../utils';
import { formatCurrency } from '@/lib/utils';
import TransactionRowActions from './transaction-row-actions';

type Props = {
    pagedTxs: Transaction[];
    tableTxs: Transaction[];
    page: number;
    totalPages: number;
    setPage: React.Dispatch<React.SetStateAction<number>>;
    pageSize: number;
    setPageSize: React.Dispatch<React.SetStateAction<number>>;
    sortBy: SortOption;
    setSortBy: (val: SortOption) => void;
    accounts: Account[];
    categories: Category[];
    onResetFilters: () => void;
    onView: (tx: Transaction) => void;
    onEdit: (tx: Transaction) => void;
    onDelete: (tx: Transaction) => void;
};

function getTransactionVisual(typeCode?: string) {
    if (typeCode === 'EXPENSE') {
        return {
            icon: <ArrowUp className="h-4 w-4" />,
            iconClass: 'bg-destructive/10 text-destructive',
            amountClass: 'text-destructive',
        };
    }

    if (typeCode === 'TRANSFER') {
        return {
            icon: <ArrowLeftRight className="h-4 w-4" />,
            iconClass: 'bg-primary/10 text-primary',
            amountClass: 'text-foreground',
        };
    }

    return {
        icon: <ArrowDown className="h-4 w-4" />,
        iconClass: 'bg-green-500/10 text-green-500',
        amountClass: 'text-green-500',
    };
}


export default function TransactionTable({
    pagedTxs,
    tableTxs,
    page,
    totalPages,
    setPage,
    pageSize,
    setPageSize,
    sortBy,
    setSortBy,
    accounts,
    categories,
    onResetFilters,
    onView,
    onEdit,
    onDelete,
}: Props) {
    const handleSort = (column: SortOption['column']) => {
        if (sortBy.column === column) {
            setSortBy({ column, direction: sortBy.direction === 'asc' ? 'desc' : 'asc' });
        } else {
            setSortBy({ column, direction: 'desc' });
        }
    };

    const getSortIcon = (column: SortOption['column']) => {
        if (sortBy.column !== column) return <ArrowUpDown className="h-4 w-4" />;
        return sortBy.direction === 'asc'
            ? <ArrowUp className="h-4 w-4" />
            : <ArrowDown className="h-4 w-4" />;
    };

    return (
        <div className="space-y-4">
            <div className="overflow-hidden rounded-md border bg-card shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50/70">
                            <TableHead className="w-[60px] h-10 text-sm font-medium text-foreground tracking-wider text-center">
                                No
                            </TableHead>
                            <TableHead className="px-4 text-sm font-medium text-foreground tracking-wider">
                                ID
                            </TableHead>
                            <TableHead className="px-4 text-sm font-medium text-foreground tracking-wider">
                                <button
                                    onClick={() => handleSort('financial_category_id')}
                                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                                >
                                    Transaksi {getSortIcon('financial_category_id')}
                                </button>
                            </TableHead>
                            <TableHead className="px-4 text-sm font-medium text-foreground tracking-wider">
                                <button
                                    onClick={() => handleSort('transaction_date')}
                                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                                >
                                    Tanggal {getSortIcon('transaction_date')}
                                </button>
                            </TableHead>
                            <TableHead className="px-4 text-sm font-medium text-foreground tracking-wider">
                                <button
                                    onClick={() => handleSort('financial_account_id')}
                                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                                >
                                    Akun {getSortIcon('financial_account_id')}
                                </button>
                            </TableHead>
                            <TableHead className="px-4 text-sm font-medium text-foreground tracking-wider">
                                <button
                                    onClick={() => handleSort('amount')}
                                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                                >
                                    Nominal {getSortIcon('amount')}
                                </button>
                            </TableHead>
                            <TableHead className="px-4 text-sm font-medium text-foreground tracking-wider">
                                Referensi
                            </TableHead>
                            <TableHead className="w-[80px] pr-6" />
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {pagedTxs.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="py-12 text-center">
                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                        <XCircle className="h-6 w-6" />
                                        <p className="font-semibold">Tidak ada transaksi</p>
                                        <p className="text-xs">
                                            Coba ubah filter atau tambahkan transaksi baru.
                                        </p>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="mt-2 bg-card"
                                            onClick={onResetFilters}
                                        >
                                            Reset Filter
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            pagedTxs.map((tx, index) => {
                                const txTypeCode = (tx as any).transaction_type?.code || tx.transaction_type_code;
                                const isTransfer = txTypeCode === 'TRANSFER' || !!tx.to_financial_account_id;

                                const accountLabel = isTransfer
                                    ? `${getAccountNameById(
                                        accounts,
                                        tx.financial_account_id
                                    )} → ${getAccountNameById(
                                        accounts,
                                        tx.to_financial_account_id
                                    )}`
                                    : getAccountNameById(accounts, tx.financial_account_id);

                                const categoryLabel = isTransfer
                                    ? 'Transfer'
                                    : getCategoryNameById(categories, tx.financial_category_id);

                                const visual = getTransactionVisual(txTypeCode);

                                return (
                                    <TableRow key={String(tx.id)} className="transition-colors border-b hover:bg-muted/50">
                                        <TableCell className="text-center text-xs font-medium text-foreground px-4">
                                            {(page - 1) * pageSize + index + 1}
                                        </TableCell>

                                        <TableCell className="px-4 text-xs font-medium text-muted-foreground whitespace-nowrap">
                                            {tx.transaction_id || '-'}
                                        </TableCell>

                                        <TableCell className="px-4">
                                            <div className="flex items-center gap-3">
                                                <div className={cn('rounded-md p-2', visual.iconClass)}>
                                                    {visual.icon}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-medium text-foreground">
                                                        {tx.description || (isTransfer ? 'Transfer' : '-')}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        {categoryLabel}
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="px-4 text-sm text-muted-foreground">
                                            {toLabelDate(tx.transaction_date)}
                                        </TableCell>

                                        <TableCell className="px-4 text-sm text-muted-foreground">
                                            {accountLabel}
                                        </TableCell>

                                        <TableCell
                                            className={cn(
                                                'px-4 text-sm font-medium',
                                                getTransactionAmountClass(tx)
                                            )}
                                        >
                                            {formatTransactionAmount(tx)}
                                        </TableCell>

                                        <TableCell className="px-4 text-xs text-muted-foreground whitespace-nowrap">
                                            {tx.reference || '-'}
                                        </TableCell>

                                        <TableCell className="pr-6 text-right">
                                            <TransactionRowActions
                                                onView={() => onView(tx)}
                                                onEdit={() => onEdit(tx)}
                                                onDelete={() => onDelete(tx)}
                                            />
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 mt-2 px-4 border-t bg-card">
                    <div className="text-sm font-medium text-muted-foreground">
                        Showing <span className="text-foreground">{(page - 1) * pageSize + 1}</span> to <span className="text-foreground">{Math.min(page * pageSize, tableTxs.length)}</span> of <span className="text-foreground">{tableTxs.length}</span> entries
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-foreground whitespace-nowrap">Rows per page</span>
                            <Select
                                value={pageSize.toString()}
                                onValueChange={(v) => {
                                    setPageSize(Number(v));
                                    setPage(1);
                                }}
                            >
                                <SelectTrigger className="w-[70px] h-8 rounded-md border-border bg-card text-sm shadow-none focus:ring-0">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {[10, 20, 30, 40, 50].map((size) => (
                                        <SelectItem key={size} value={size.toString()} className="text-sm">
                                            {size}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="text-sm font-medium text-foreground whitespace-nowrap">
                            Page {page} of {totalPages}
                        </div>

                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                                onClick={() => setPage(1)}
                                disabled={page === 1}
                            >
                                <ChevronsLeft className="h-4 w-4 text-muted-foreground" />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                disabled={page === 1}
                            >
                                <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                                disabled={page === totalPages}
                            >
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                                onClick={() => setPage(totalPages)}
                                disabled={page === totalPages}
                            >
                                <ChevronsRight className="h-4 w-4 text-muted-foreground" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
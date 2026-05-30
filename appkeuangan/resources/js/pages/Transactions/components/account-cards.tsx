import React from 'react';
import {
    MoreHorizontal,
    Wallet2,
    Landmark,
    BadgeDollarSign,
    Pencil,
    Trash2,
    Wallet
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import type { Account } from '../types';
import { formatCurrency } from '@/lib/utils';
import { getBankLogo } from '../constants/bank-logos';

type Props = {
    accounts: Account[];
    accountTypes: { id: number; code: string; label: string }[];
    onCreateAccount?: () => void;
    onEditAccount?: (account: Account) => void;
    onDeleteAccount?: (account: Account) => void;
    cardColors: { id: number; value1: string; label: string }[];
};

function getAccountColorClass(color?: string) {
    if (!color || color.trim() === '') return 'bg-muted-foreground/30';

    // Check if it's a hex color
    if (color.startsWith('#')) return null;

    const allowedColorClasses = new Set([
        'bg-chart-1',
        'bg-chart-2',
        'bg-chart-3',
        'bg-chart-4',
        'bg-chart-5',
        'bg-chart-6',
        'bg-chart-7',
        'bg-chart-8',
        'bg-chart-9',
        'bg-chart-10',
        'bg-destructive/100',
        'bg-orange-500',
        'bg-chart-2/100',
        'bg-lime-500',
        'bg-primary/100',
        'bg-teal-500',
        'bg-cyan-500',
        'bg-sky-500',
        'bg-violet-500',
        'bg-fuchsia-500',
        'bg-pink-500',
        'bg-muted/500',
        'bg-gray-500',
        'bg-zinc-500',
        'bg-neutral-500',
        'bg-stone-500',
    ]);

    return allowedColorClasses.has(color) ? color : 'bg-muted-foreground/30';
}

function getBalanceTextClass(balance: number) {
    if (balance > 0) return 'text-foreground';
    if (balance < 0) return 'text-destructive';
    return 'text-muted-foreground';
}

function getStatusLabel(balance: number) {
    if (balance > 0) return 'Saldo tersedia';
    if (balance < 0) return 'Saldo minus';
    return 'Belum ada saldo';
}

function getAccountIcon(typeCode?: string) {
    const code = typeCode?.toUpperCase() || '';
    if (code.includes('BANK')) return Landmark;
    if (code.includes('E-WALLET') || code.includes('ELECTRONIC') || code.includes('WALLET')) return Wallet;
    return Wallet2;
}

export default function AccountCards({
    accounts,
    accountTypes = [],
    onCreateAccount,
    onEditAccount,
    onDeleteAccount,
}: Props) {
    if (!accounts || accounts.length === 0) {
        return (
            <Card className="rounded-3xl border border-dashed border-border bg-gradient-to-br from-white to-slate-50 shadow-sm">
                <CardContent className="flex flex-col items-center justify-center px-6 py-14 text-center sm:px-10">
                    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                        <Wallet2 className="h-7 w-7 text-muted-foreground" />
                    </div>

                    <div className="mt-5 space-y-2">
                        <h3 className="text-lg font-bold text-foreground">Belum ada akun</h3>
                        <p className="max-w-md text-sm leading-6 text-muted-foreground">
                            Tambahkan akun seperti cash, bank, atau e-wallet untuk mulai mencatat transaksi
                            dengan lebih rapi.
                        </p>
                    </div>

                    <Button
                        className="mt-6 rounded-md bg-primary px-5 text-primary-foreground hover:bg-primary/90"
                        onClick={() => {
                            if (onCreateAccount) {
                                onCreateAccount();
                                return;
                            }
                            toast.info('Tambahkan handler create account di parent component');
                        }}
                    >
                        Buat Akun Pertama
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-4">
            {accounts.map((account) => {
                const safeBalance = Number(account.balance) || 0;
                const colorClass = getAccountColorClass(account.color);
                const typeObj = accountTypes.find((t) => t.id === Number(account.account_type_id));
                const accountTypeLabel = typeObj?.label || 'Tipe Akun';
                const AccountIcon = getAccountIcon(typeObj?.code);

                return (
                    <Card
                        key={account.id}
                        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-all duration-200 hover:shadow-md"
                    >
                        <div
                            className={cn(
                                'absolute left-0 right-0 top-0 h-2 rounded-t-2xl',
                                colorClass
                            )}
                            style={!colorClass ? { backgroundColor: account.color } : {}}
                        />

                        <CardContent className="flex h-full flex-col p-4 pt-4 pb-2">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex min-w-0 items-center gap-3">
                                    <div
                                        className={cn(
                                            'relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-border bg-muted/50 text-foreground shadow-sm transition-colors group-hover:bg-primary group-hover:text-primary-foreground overflow-hidden'
                                        )}
                                    >
                                        {(() => {
                                            const bankLogo = getBankLogo(account.provider);
                                            if (bankLogo) {
                                                return (
                                                    <img 
                                                        src={bankLogo} 
                                                        alt={account.provider} 
                                                        className="h-full w-full object-contain p-1.5 transition-all group-hover:brightness-0 group-hover:invert" 
                                                    />
                                                );
                                            }
                                            return <AccountIcon className="h-5 w-5" />;
                                        })()}
                                    </div>

                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <div className="truncate text-base font-bold text-foreground">
                                                {account.account_name}
                                            </div>
                                        </div>
                                        <div className="mt-0.5 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                                            <BadgeDollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                                            {accountTypeLabel}
                                        </div>
                                    </div>
                                </div>

                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 rounded-full text-foreground hover:bg-muted hover:text-foreground"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>

                                    <DropdownMenuContent
                                        align="end"
                                        className="w-36 rounded-2xl border border-border bg-popover p-1.5 shadow-md"
                                    >
                                        <DropdownMenuItem
                                            className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-foreground focus:bg-muted"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (onEditAccount) onEditAccount(account);
                                            }}
                                        >
                                            <Pencil className="h-4 w-4" />
                                            Edit
                                        </DropdownMenuItem>

                                        <DropdownMenuItem
                                            className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium focus:text-destructive focus:bg-destructive/10 text-red-500 focus:bg-red-50 dark:focus:bg-red-950/30"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (onDeleteAccount) onDeleteAccount(account);
                                            }}
                                        >
                                            <Trash2 className="h-4 w-4 text-destructive group-hover:text-destructive transition-colors" />
                                            Hapus
                                        </DropdownMenuItem>

                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>

                            <div className="mt-6 flex flex-grow flex-col">
                                <div className="space-y-1">
                                    <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                        Total Saldo
                                    </div>
                                    <div
                                        className={cn(
                                            'text-lg font-black tabular-nums tracking-tight',
                                            getBalanceTextClass(safeBalance)
                                        )}
                                    >
                                        {formatCurrency(safeBalance)}
                                    </div>
                                </div>

                                <div className="mt-4 mt-auto">
                                    <div
                                        className={cn(
                                            'inline-flex items-center rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider',
                                            safeBalance > 0 &&
                                            'border border-green-500/20 bg-green-500/10 text-green-500',
                                            safeBalance < 0 &&
                                            'border border-destructive/10 bg-destructive/10 text-destructive',
                                            safeBalance === 0 &&
                                            'border border-border bg-muted/50 text-muted-foreground'
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'mr-1.5 h-1.5 w-1.5 rounded-full',
                                                safeBalance > 0 && 'bg-green-500',
                                                safeBalance < 0 && 'bg-destructive',
                                                safeBalance === 0 && 'bg-muted-foreground/50'
                                            )}
                                        />
                                        {getStatusLabel(safeBalance)}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
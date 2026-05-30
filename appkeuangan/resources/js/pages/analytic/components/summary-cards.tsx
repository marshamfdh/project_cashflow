import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowDownRight, ArrowUpRight, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';

interface SummaryData {
    income: number;
    expense: number;
    cashflow: number;
    savings_rate: number;
    income_diff: number;
    expense_diff: number;
}

interface SummaryCardsProps {
    data: SummaryData;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function SummaryCards({ data }: SummaryCardsProps) {
    const stats = [
        {
            title: 'Total Pemasukan',
            value: data.income,
            diff: data.income_diff,
            icon: ArrowUpRight,
            iconColor: 'text-primary',
            bgColor: 'bg-primary/10',
            isPositive: data.income_diff >= 0,
        },
        {
            title: 'Total Pengeluaran',
            value: data.expense,
            diff: data.expense_diff,
            icon: ArrowDownRight,
            iconColor: 'text-destructive',
            bgColor: 'bg-destructive/10',
            isPositive: data.expense_diff <= 0, // Lower expense is positive
        },
        {
            title: 'Cashflow (Sisa)',
            value: data.cashflow,
            icon: Wallet,
            iconColor: 'text-primary',
            bgColor: 'bg-primary/10',
            isNet: true,
        },
        {
            title: 'Tingkat Tabungan',
            value: data.savings_rate,
            icon: TrendingUp,
            iconColor: 'text-primary',
            bgColor: 'bg-primary/10',
            unit: '%',
        },
    ];

    return (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, index) => (
                <Link key={index} href="/transaksi">
                    <Card className="relative h-full overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md group cursor-pointer">
                        <div className={cn("absolute bottom-0 left-0 top-0 w-1.5", stat.bgColor.replace('/10', ''))} />
                        <CardContent className="p-6 pl-8">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{stat.title}</p>
                                <stat.icon className={cn("h-4 w-4 transition-transform group-hover:scale-110", stat.iconColor)} />
                            </div>
                            <div className="mt-3">
                                <h3 className="text-xl font-black tracking-tight text-foreground">
                                    {stat.unit === '%' ? `${stat.value}%` : formatCurrency(stat.value)}
                                </h3>
                                {stat.diff !== undefined ? (
                                    <div className="mt-2 flex items-center gap-1.5">
                                        <span
                                            className={cn(
                                                "rounded-md px-1.5 py-0.5 text-[10px] font-bold",
                                                stat.isPositive
                                                    ? "bg-primary/10 text-primary"
                                                    : "bg-destructive/10 text-destructive"
                                            )}
                                        >
                                            {stat.diff >= 0 ? '+' : ''}
                                            {stat.diff}%
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            vs bulan lalu
                                        </span>
                                    </div>
                                ) : (
                                    <p className="mt-2 text-xs text-muted-foreground italic">
                                        {stat.title === 'Tingkat Tabungan'
                                            ? 'Porsi sisa dari pemasukan'
                                            : (stat.value >= 0 ? 'Surplus bulan ini' : 'Defisit bulan ini')}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            ))}
        </div>
    );
}

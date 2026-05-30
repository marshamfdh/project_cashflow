import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Link } from '@inertiajs/react';

interface HeatmapData {
    date: string;
    amount: number;
}

interface SpendingHeatmapProps {
    month: number;
    year: number;
    transactions: any[];
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function SpendingHeatmap({ month, year, transactions }: SpendingHeatmapProps) {
    // Generate days of the month
    const daysInMonth = new Date(year, month, 0).getDate();
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    // Group transactions by day
    const spendPerDay: Record<number, number> = {};
    if (transactions) {
        transactions.forEach(t => {
            const d = new Date(t.transaction_date).getDate();
            spendPerDay[d] = (spendPerDay[d] || 0) + (t.amount || 0);
        });
    }

    const maxSpend = Math.max(...Object.values(spendPerDay), 1);

    const getIntensity = (amount: number) => {
        if (amount === 0) return 'bg-muted/50';
        const ratio = amount / maxSpend;
        if (ratio < 0.25) return 'bg-primary/20';
        if (ratio < 0.5) return 'bg-primary/20';
        if (ratio < 0.75) return 'bg-primary';
        return 'bg-primary';
    };

    return (
        <Link href="/transaksi" className="block h-full">
            <Card className="rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md cursor-pointer h-full">
                <CardHeader>
                    <CardTitle className="font-bold text-foreground">Heatmap Pengeluaran</CardTitle>
                    <CardDescription className="text-xs font-medium text-muted-foreground">Intensitas pengeluaran harian bulan ini</CardDescription>
                </CardHeader>
                <CardContent>
                    <TooltipProvider>
                        <div className="flex flex-wrap gap-2">
                            {days.map(day => {
                                const amount = spendPerDay[day] || 0;
                                return (
                                    <Tooltip key={day}>
                                        <TooltipTrigger asChild>
                                            <div
                                                className={cn(
                                                    "h-8 w-8 rounded-md transition-all cursor-pointer hover:scale-110",
                                                    getIntensity(amount)
                                                )}
                                            />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p className="text-xs font-bold">Tanggal {day}</p>
                                            <p className="text-xs text-muted-foreground">{formatCurrency(amount)}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                )
                            })}
                        </div>
                    </TooltipProvider>
                    <div className="mt-4 flex items-center justify-end gap-2 text-[10px] text-muted-foreground font-medium">
                        <span>Low</span>
                        <div className="flex gap-1">
                            <div className="h-2 w-2 rounded-sm bg-primary/10" />
                            <div className="h-2 w-2 rounded-sm bg-primary/20" />
                            <div className="h-2 w-2 rounded-sm bg-primary/20" />
                            <div className="h-2 w-2 rounded-sm bg-primary" />
                            <div className="h-2 w-2 rounded-sm bg-primary" />
                        </div>
                        <span>High</span>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}

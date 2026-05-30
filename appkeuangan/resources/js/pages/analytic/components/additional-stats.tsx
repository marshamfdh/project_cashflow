import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Receipt, Calendar, CreditCard, Wallet, TrendingUp } from 'lucide-react';
import { Link } from '@inertiajs/react';

interface AdditionalStatsData {
    transaction_count: number;
    avg_daily_expense: number;
    peak_day: {
        date: string;
        amount: number;
    } | null;
}

interface AdditionalStatsProps {
    data: AdditionalStatsData;
}

interface StatProps {
    count: number;
    average: number;
    peak_day: string;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function AdditionalStats({ count, average, peak_day }: StatProps) {
    return (
        <>
            <Link href="/transaksi" className="block">
                <Card className="rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md cursor-pointer h-full">
                    <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
                        <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Jumlah Transaksi</CardTitle>
                        <Wallet className="h-3.5 w-3.5 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-xl font-black text-foreground">{count}</div>
                        <p className="text-[10px] text-muted-foreground font-bold mt-0.5">Transaksi bulan ini</p>
                    </CardContent>
                </Card>
            </Link>

            <Link href="/transaksi" className="block">
                <Card className="rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md cursor-pointer h-full">
                    <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
                        <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Rata-rata Harian</CardTitle>
                        <TrendingUp className="h-3.5 w-3.5 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-xl font-black text-foreground">{formatCurrency(average)}</div>
                        <p className="text-[10px] text-muted-foreground font-bold mt-0.5">Pengeluaran harian</p>
                    </CardContent>
                </Card>
            </Link>

            <Link href="/transaksi" className="block">
                <Card className="rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md cursor-pointer h-full">
                    <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
                        <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Hari Paling Boros</CardTitle>
                        <Calendar className="h-3.5 w-3.5 text-destructive" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-xl font-black text-foreground">{peak_day}</div>
                        <p className="text-[10px] text-muted-foreground font-bold mt-0.5">Peak spending day</p>
                    </CardContent>
                </Card>
            </Link>
        </>
    );
}

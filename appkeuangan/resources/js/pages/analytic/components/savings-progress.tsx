import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, TrendingUp } from 'lucide-react';
import { Link } from '@inertiajs/react';

interface Saving {
    name: string;
    target: number;
    current: number;
    percent: number;
}

interface SavingsProgressProps {
    savings: Saving[];
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function SavingsProgress({ savings }: SavingsProgressProps) {
    return (
        <Link href="/tabungan" className="block h-full">
            <Card className="rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md cursor-pointer h-full">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 text-foreground">
                    <CardTitle className="font-bold">Target Tabungan</CardTitle>
                    <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-5">
                        {savings && savings.length > 0 ? (
                            savings.slice(0, 5).map((saving, index) => (
                                <div key={index} className="space-y-1.5 group/item">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-bold text-foreground truncate max-w-[150px]">{saving.name}</span>
                                        <span className="font-black text-primary">{saving.percent}%</span>
                                    </div>
                                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full bg-primary transition-all duration-1000"
                                            style={{ width: `${saving.percent}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-[9px] font-bold text-muted-foreground uppercase tracking-tight">
                                        <span>{formatCurrency(saving.current)}</span>
                                        <span>{formatCurrency(saving.target)}</span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8">
                                <p className="text-[11px] text-muted-foreground italic">Belum ada target tabungan.</p>
                            </div>
                        )}

                        {savings && savings.length > 0 && (
                            <div className="rounded-xl bg-primary/10 p-2.5 mt-2">
                                <div className="flex items-center gap-2">
                                    <div className="rounded-full bg-background p-1 shadow-sm">
                                        <TrendingUp className="h-3 w-3 text-primary" />
                                    </div>
                                    <p className="text-[10px] text-primary font-bold">
                                        Lanjutkan! Kamu sudah menabung di {savings.length} target.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}

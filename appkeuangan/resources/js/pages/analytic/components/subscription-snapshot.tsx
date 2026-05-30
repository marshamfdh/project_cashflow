import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CreditCard, ArrowRight } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { cn, formatCurrency } from '@/lib/utils';

interface SubscriptionSnapshotProps {
    subscriptions: {
        list: any[];
        total_monthly: number;
    };
}

export default function SubscriptionSnapshot({ subscriptions }: SubscriptionSnapshotProps) {
    const activeCount = subscriptions.list.length;

    return (
        <Link href="/langganan" className="block h-full">
            <Card className="group rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md cursor-pointer h-full relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 transition-transform group-hover:scale-110 group-hover:opacity-10">
                </div>
                
                <CardHeader className="pb-2">
                    <CardTitle className="font-bold text-foreground flex items-center gap-2">
                        Beban Langganan
                    </CardTitle>
                    <CardDescription className="text-xs font-medium text-muted-foreground">
                        Estimasi pengeluaran rutin
                    </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-4">
                    <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Total Bulanan</p>
                        <div className="text-xl font-black text-destructive">
                            {formatCurrency(subscriptions.total_monthly)}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-xl bg-muted/50 p-3 border border-border">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">Aktif</p>
                            <p className="text-lg font-black text-foreground">{activeCount}</p>
                        </div>
                        <div className="rounded-xl bg-muted/50 p-3 border border-border flex items-center justify-center">
                            <ArrowRight className="h-5 w-5 text-muted-foreground/50 transition-transform group-hover:translate-x-1" />
                        </div>
                    </div>

                    <div className="pt-2">
                        <p className="text-[10px] font-medium text-muted-foreground italic">
                            *Dihitung berdasarkan dampak bulanan dari semua langganan aktif.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}

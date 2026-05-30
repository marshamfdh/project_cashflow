 import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingCart, MoreHorizontal } from 'lucide-react';
import { Link } from '@inertiajs/react';

interface Transaction {
    id: number;
    description: string;
    amount: number;
    category: string;
    date: string;
    type: string;
    icon: string;
}

interface TopTransactionsProps {
    transactions: Transaction[];
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function TopTransactions({ transactions }: TopTransactionsProps) {
    return (
        <Link href="/transaksi" className="block h-full">
            <Card className="rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md cursor-pointer h-full">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 text-foreground">
                    <CardTitle className="font-bold">Top Transaksi Terbesar</CardTitle>
                    <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {transactions && transactions.length > 0 ? (
                            transactions.map((transaction) => (
                                <div key={transaction.id} className="group flex items-center justify-between p-2 rounded-xl transition-colors hover:bg-muted/50">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary shadow-sm ring-1 ring-primary/10">
                                            <ShoppingCart className="h-4 w-4" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-foreground truncate max-w-[150px]">{transaction.description}</p>
                                            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-tight">{transaction.category}</p>
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-xs font-black text-foreground">{formatCurrency(transaction.amount)}</p>
                                        <p className="text-[10px] font-bold text-muted-foreground">{transaction.date}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-6">
                                <p className="text-[11px] text-muted-foreground italic">Belum ada transaksi.</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}

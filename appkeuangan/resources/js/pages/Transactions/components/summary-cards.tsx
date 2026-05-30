import React from 'react';
import { ArrowDownRight, ArrowLeftRight, ArrowUpRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn, formatCurrency } from '@/lib/utils';

type Props = {
  incomeTotal: number;
  expenseTotal: number;
  transferTotal: number;
  transactionCount: number;
};

export default function SummaryCards({
  incomeTotal,
  expenseTotal,
  transferTotal,
  transactionCount,
}: Props) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      
      {/* PEMASUKAN */}
      <Card className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between pb-2 pl-5">
          <CardTitle className="text-xs font-bold uppercase tracking-widest text-green-500">
            Pemasukan
          </CardTitle>
          <ArrowUpRight className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent className="pl-5">
          <div className="text-xl font-black tracking-tight text-card-foreground">
            {formatCurrency(incomeTotal)}
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Total pemasukan periode ini
          </p>
        </CardContent>
      </Card>

      {/* PENGELUARAN */}
      <Card className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between pb-2 pl-5">
          <CardTitle className="text-xs font-bold uppercase tracking-widest text-destructive">
            Pengeluaran
          </CardTitle>
          <ArrowDownRight className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent className="pl-5">
          <div className="text-xl font-black tracking-tight text-card-foreground">
            {formatCurrency(expenseTotal)}
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Total pengeluaran periode ini
          </p>
        </CardContent>
      </Card>

      {/* TRANSFER */}
      <Card className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between pb-2 pl-5">
          <CardTitle className="text-xs font-bold uppercase tracking-widest text-chart-1">
            Transfer
          </CardTitle>
          <ArrowLeftRight className="h-4 w-4 text-chart-1" />
        </CardHeader>
        <CardContent className="pl-5">
          <div className="text-xl font-black tracking-tight text-card-foreground">
            {formatCurrency(transferTotal)}
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {transactionCount} transaksi
          </p>
        </CardContent>
      </Card>

    </div>
  );
}
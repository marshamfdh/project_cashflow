import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn, formatCurrency } from '@/lib/utils';
import { 
    PieChart, 
    Pie, 
    Cell, 
    ResponsiveContainer, 
    Legend,
    Tooltip
} from 'recharts';
import { 
    Scale, 
    ArrowUpCircle, 
    ArrowDownCircle, 
    Calendar,
    AlertCircle,
    CheckCircle2
} from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

interface DebtItem {
    id: number;
    name: string;
    type: 'DEBT' | 'RECEIVABLE';
    total: number;
    remaining: number;
    paid: number;
    percent: number;
    due_date: string;
}

interface DebtDetailedContentProps {
    debts: DebtItem[];
    receivables: DebtItem[];
    summary: {
        total_debt: number;
        total_receivable: number;
    };
}

const COLORS = ['var(--chart-1)', 'var(--chart-5)'];

export default function DebtDetailedContent({ debts, receivables, summary }: DebtDetailedContentProps) {
    const pieData = [
        { name: 'Hutang', value: summary.total_debt, fill: 'var(--chart-5)' },
        { name: 'Piutang', value: summary.total_receivable, fill: 'var(--chart-2)' },
    ];

    return (
        <div className="space-y-6 pb-20">
            {/* RATIO SUMMARY */}
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="rounded-2xl border bg-card shadow-sm p-6 flex flex-col justify-center items-center text-center">
                    <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Total Hutang</p>
                    <p className="text-2xl font-black text-destructive">{formatCurrency(summary.total_debt)}</p>
                    <p className="text-[10px] font-medium text-muted-foreground mt-1 underline underline-offset-4 decoration-destructive/30">Jumlah yang harus dibayar</p>
                </Card>

                <Card className="rounded-2xl border bg-card shadow-sm p-6 flex flex-col justify-center items-center text-center">
                    <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Total Piutang</p>
                    <p className="text-2xl font-black text-green-500">{formatCurrency(summary.total_receivable)}</p>
                    <p className="text-[10px] font-medium text-muted-foreground mt-1 underline underline-offset-4 decoration-green-500/30">Jumlah yang akan diterima</p>
                </Card>

                <Card className="rounded-2xl border bg-card shadow-sm overflow-hidden h-full">
                    <CardHeader className="pb-0 pt-2">
                        <CardTitle className="text-xs font-black uppercase text-center text-muted-foreground">Rasio Kewajiban</CardTitle>
                    </CardHeader>
                    <CardContent className="h-30 p-0">
                        <ChartContainer config={{}} className="h-full w-full pb-2">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        innerRadius={35}
                                        outerRadius={55}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<ChartTooltipContent />} />
                                </PieChart>
                            </ResponsiveContainer>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>

            {/* LISTS */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* DEBT LIST */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Daftar Hutang (Kewajiban)</h3>
                        <div className="h-px flex-1 bg-border/50" />
                    </div>

                    <div className="space-y-3">
                        {debts.length > 0 ? debts.map((debt) => (
                            <Card key={debt.id} className="rounded-xl border bg-card p-4 shadow-sm transition-all hover:bg-muted/30">
                                <div className="space-y-3">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-sm font-bold">{debt.name}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Calendar className="h-3 w-3 text-muted-foreground" />
                                                <span className="text-[10px] font-medium text-muted-foreground">Jatuh Tempo: {debt.due_date}</span>
                                            </div>
                                        </div>
                                        <span className="text-sm font-black text-destructive">{formatCurrency(debt.remaining)}</span>
                                    </div>
                                    
                                    <div className="space-y-1.5">
                                        <div className="flex justify-between text-[10px] font-black">
                                            <span className="text-muted-foreground uppercase">Progres Pelunasan</span>
                                            <span className="text-primary">{debt.percent}%</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                            <div className="h-full bg-primary" style={{ width: `${debt.percent}%` }} />
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        )) : (
                            <p className="text-xs italic text-muted-foreground text-center py-8">Tidak ada hutang aktif.</p>
                        )}
                    </div>
                </div>

                {/* RECEIVABLE LIST */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Daftar Piutang (Tagihan)</h3>
                        <div className="h-px flex-1 bg-border/50" />
                    </div>

                    <div className="space-y-3">
                        {receivables.length > 0 ? receivables.map((rec) => (
                            <Card key={rec.id} className="rounded-xl border bg-card p-4 shadow-sm transition-all hover:bg-muted/30">
                                <div className="space-y-3">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-sm font-bold">{rec.name}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Calendar className="h-3 w-3 text-muted-foreground" />
                                                <span className="text-[10px] font-medium text-muted-foreground">Estimasi: {rec.due_date}</span>
                                            </div>
                                        </div>
                                        <span className="text-sm font-black text-green-500">{formatCurrency(rec.remaining)}</span>
                                    </div>
                                    
                                    <div className="space-y-1.5">
                                        <div className="flex justify-between text-[10px] font-black">
                                            <span className="text-muted-foreground uppercase">Progres Diterima</span>
                                            <span className="text-primary">{rec.percent}%</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                            <div className="h-full bg-primary" style={{ width: `${rec.percent}%` }} />
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        )) : (
                            <p className="text-xs italic text-muted-foreground text-center py-8">Tidak ada piutang aktif.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

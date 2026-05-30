import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn, formatCurrency } from '@/lib/utils';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import {
    PiggyBank,
    TrendingUp,
    Target,
    Calendar,
    ArrowUpRight,
    CircleDollarSign
} from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

interface SavingsGoal {
    id: number;
    name: string;
    target: number;
    current: number;
    percent: number;
    remaining: number;
}

interface HistoricalData {
    month: string;
    amount: number;
}

interface SavingsDetailedContentProps {
    savings: SavingsGoal[];
    historical: HistoricalData[];
    total_target: number;
    total_current: number;
}

export default function SavingsDetailedContent({
    savings,
    historical,
    total_target,
    total_current
}: SavingsDetailedContentProps) {
    const overallPercent = total_target > 0 ? (total_current / total_target) * 100 : 0;

    return (
        <div className="space-y-6 pb-20">
            {/* OVERALL SUMMARY */}
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="md:col-span-2 rounded-2xl border bg-card shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-semibold text-card-foreground">
                            Progres Tabungan Kumulatif
                        </CardTitle>
                        <CardDescription className="text-xs text-muted-foreground">
                            Total akumulasi dari seluruh target tabungan kamu
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <div className="space-y-5">
                            <div className="flex items-end justify-between">
                                <div className="space-y-0.5">
                                    <p className="text-xs font-medium text-muted-foreground">
                                        Terkumpul
                                    </p>
                                    <p className="text-2xl font-semibold text-primary">
                                        {formatCurrency(total_current)}
                                    </p>
                                </div>

                                <div className="space-y-0.5 text-right">
                                    <p className="text-xs font-medium text-muted-foreground">
                                        Target Total
                                    </p>
                                    <p className="text-sm font-semibold text-foreground">
                                        {formatCurrency(total_target)}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex justify-between text-[11px] font-semibold tracking-wide">
                                    <span className="text-muted-foreground">Pencapaian</span>
                                    <span className="text-foreground">
                                        {overallPercent.toFixed(1)}%
                                    </span>
                                </div>

                                <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                                    <div
                                        className="h-full bg-primary transition-all duration-700"
                                        style={{ width: `${Math.min(overallPercent, 100)}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card className="h-28 rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center gap-4 pt-4">
                            <div className="rounded-xl bg-primary/10 p-2.1 text-primary">
                                <CircleDollarSign className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase text-muted-foreground">Sisa Target</p>
                                <p className="text-lg font-black">{formatCurrency(total_target - total_current)}</p>
                            </div>
                        </div>
                    </Card>
                    <Card className="h-28 rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center gap-4 pt-2">
                            <div className="rounded-xl bg-green-500/10 text-green-500">
                                <TrendingUp className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase text-muted-foreground">Rata-rata Menabung</p>
                                <p className="text-lg font-black">{formatCurrency(historical.reduce((acc, curr) => acc + curr.amount, 0) / 6)}</p>
                                <p className="text-[10px] text-muted-foreground italic">Per bulan (6 bln terakhir)</p>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* CONTRIBUTION HISTORY */}
            <Card className="rounded-2xl border bg-card shadow-sm overflow-hidden">
                <CardHeader>
                    <CardTitle className="text-md font-black">Histori Kontribusi Tabungan</CardTitle>
                    <CardDescription>Tren penambahan tabungan selama 6 bulan terakhir</CardDescription>
                </CardHeader>
                <CardContent className="h-[250px] pt-4">
                    <ChartContainer config={{}} className="h-full w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={historical} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fontWeight: 600 }}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fontWeight: 600 }}
                                    tickFormatter={(v) => `Rp${v / 1000000}jt`}
                                />
                                <Tooltip content={<ChartTooltipContent />} />
                                <Area
                                    type="monotone"
                                    dataKey="amount"
                                    stroke="var(--primary)"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorAmount)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                </CardContent>
            </Card>

            {/* GOALS GRID */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Detail Target Individu</h3>
                    <div className="h-px flex-1 bg-border/50" />
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {savings.map((goal) => (
                        <Card key={goal.id} className="rounded-2xl border bg-card shadow-sm transition-all hover:shadow-md">
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-sm font-bold truncate">{goal.name}</CardTitle>
                                    <div className="bg-primary/10 p-1.5 rounded-lg text-primary">
                                        <Target className="h-3.5 w-3.5" />
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1.5">
                                    <div className="flex justify-between text-[11px] font-black">
                                        <span>Progres</span>
                                        <span className="text-primary">{goal.percent}%</span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full bg-primary"
                                            style={{ width: `${Math.min(goal.percent, 100)}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-[10px] font-medium">
                                    <div>
                                        <p className="text-muted-foreground">Terkumpul</p>
                                        <p className="font-bold text-foreground">{formatCurrency(goal.current)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-muted-foreground">Target</p>
                                        <p className="font-bold text-foreground">{formatCurrency(goal.target)}</p>
                                    </div>
                                </div>

                                <div className="pt-2 border-t flex items-center justify-between">
                                    <span className="text-[9px] font-black text-muted-foreground uppercase">Sisa</span>
                                    <span className="text-[10px] font-black text-destructive">{formatCurrency(goal.remaining)}</span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}

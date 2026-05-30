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
    Legend,
    AreaChart,
    Area,
    ReferenceLine
} from 'recharts';
import {
    TrendingDown,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Calendar,
    ArrowUpRight,
    Target
} from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

interface Budget {
    id: number;
    category: string;
    limit: number;
    used: number;
    percent: number;
    status: 'safe' | 'warning' | 'danger';
    is_over_pacing: boolean;
}

interface HistoricalData {
    month: string;
    limit: number;
    used: number;
    percent: number;
}

interface BudgetDetailedContentProps {
    overall: {
        limit: number;
        used: number;
        percent: number;
    };
    time_percent: number;
    budgets: Budget[];
    historical: HistoricalData[];
}

export default function BudgetDetailedContent({
    overall,
    time_percent,
    budgets,
    historical
}: BudgetDetailedContentProps) {
    const isOverPacingGlobal = overall.percent > time_percent;

    return (
        <div className="space-y-6 pb-20">
            {/* OVERALL SUMMARY CARD */}
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="md:col-span-2 rounded-2xl border bg-card shadow-sm overflow-hidden">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-sm font-semibold text-card-foreground">
                                    Ringkasan Pencapaian
                                </CardTitle>
                                <CardDescription className="text-xs text-muted-foreground">
                                    Persentase penggunaan seluruh anggaran periode ini
                                </CardDescription>
                            </div>

                            <div
                                className={cn(
                                    "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                                    overall.percent > 100
                                        ? "bg-destructive/10 text-destructive"
                                        : "bg-primary/10 text-primary"
                                )}
                            >
                                {overall.percent}% Total Terpakai
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="space-y-6">
                            <div className="relative h-6 w-full overflow-hidden rounded-full bg-muted">
                                <div
                                    className={cn(
                                        "h-full transition-all duration-1000 ease-in-out",
                                        overall.percent > 100 ? "bg-destructive" : (overall.percent > 80 ? "bg-amber-500" : "bg-primary")
                                    )}
                                    style={{ width: `${Math.min(overall.percent, 100)}%` }}
                                />
                                {/* Time marker */}
                                <div
                                    className="absolute top-0 h-full w-0.5 bg-foreground/20 z-10"
                                    style={{ left: `${time_percent}%` }}
                                >
                                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1">
                                        <Clock className="h-3 w-3" /> Waktu: {time_percent.toFixed(0)}%
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground">Total Anggaran</p>
                                    <p className="text-lg font-black text-foreground">{formatCurrency(overall.limit)}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground">Total Terpakai</p>
                                    <p className="text-lg font-black text-foreground">{formatCurrency(overall.used)}</p>
                                </div>
                            </div>

                            {isOverPacingGlobal && overall.percent < 100 && (
                                <div className="flex items-start gap-3 rounded-xl bg-amber-500/10 p-3 text-amber-600 dark:bg-amber-500/5">
                                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                                    <p className="text-[11px] font-medium leading-relaxed">
                                        Perhatian: Tingkat pengeluaran kamu ({overall.percent}%) lebih cepat dibandingkan progres waktu bulan ini ({time_percent.toFixed(0)}%). Pertimbangkan untuk lebih berhemat.
                                    </p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* MINI STATS */}
                <div className="space-y-6">
                    <Card className="[height:110px] rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center gap-4 pt-1.5">
                            <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                                <Target className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Efisiensi</p>
                                <p className="text-lg font-black">{Math.max(0, 100 - overall.percent).toFixed(1)}%</p>
                                <p className="text-[10px] font-medium text-muted-foreground italic">Sisa ruang anggaran</p>
                            </div>
                        </div>
                    </Card>
                    <Card className="[height:110px] rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center gap-4 pt-1">
                            <div className={cn(
                                "rounded-xl p-2.5",
                                overall.percent < time_percent ? "bg-green-500/10 text-green-500" : "bg-amber-500/10 text-amber-500"
                            )}>
                                <Calendar className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Status Pacing</p>
                                <p className={cn(
                                    "text-lg font-black",
                                    overall.percent < time_percent ? "text-green-500" : "text-amber-500"
                                )}>
                                    {overall.percent < time_percent ? 'Sangat Aman' : 'Perlu Pantau'}
                                </p>
                                <p className="text-[10px] font-medium text-muted-foreground italic">Dibandingkan progres hari</p>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* HISTORICAL TREND */}
            <Card className="rounded-2xl border bg-card shadow-sm overflow-hidden">
                <CardHeader>
                    <CardTitle className="text-md font-black">Tren Kepatuhan Anggaran</CardTitle>
                    <CardDescription>Pencapaian anggaran selama 6 bulan terakhir</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] pt-4">
                    <ChartContainer config={{}} className="h-full w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={historical} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorUsed" x1="0" y1="0" x2="0" y2="1">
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
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fontWeight: 600 }}
                                    tickFormatter={(v) => `${v}%`}
                                />
                                <Tooltip content={<ChartTooltipContent />} />
                                <Area
                                    type="monotone"
                                    dataKey="percent"
                                    stroke="var(--primary)"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorUsed)"
                                    animationDuration={1500}
                                />
                                {/* Reference line for 100% */}
                                <ReferenceLine
                                    y={100}
                                    stroke="var(--destructive)"
                                    strokeDasharray="5 5"
                                    strokeWidth={1}
                                    opacity={0.5}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                </CardContent>
            </Card>

            {/* CATEGORY GRID */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Detail Capaian per Kategori</h3>
                    <div className="h-px flex-1 bg-border/50" />
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {budgets.map((budget) => (
                        <Card key={budget.id} className="rounded-2xl border bg-card shadow-sm transition-all hover:border-primary/20 hover:shadow-md group">
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-sm font-bold truncate pr-2">{budget.category}</CardTitle>
                                    <div className={cn(
                                        "rounded-lg p-1.5 transition-colors",
                                        budget.status === 'danger' ? "bg-destructive/10 text-destructive" : (budget.status === 'warning' ? "bg-amber-500/10 text-amber-500" : "bg-primary/10 text-primary")
                                    )}>
                                        {budget.status === 'danger' ? (
                                            <TrendingDown className="h-3.5 w-3.5" />
                                        ) : (
                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                        )}
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between text-[11px] font-black underline decoration-primary/30 underline-offset-4">
                                        <span>Penggunaan</span>
                                        <span className={cn(
                                            budget.status === 'danger' ? "text-destructive" : (budget.status === 'warning' ? "text-amber-500" : "text-primary")
                                        )}>
                                            {budget.percent}%
                                        </span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                        <div
                                            className={cn(
                                                "h-full transition-all duration-700",
                                                budget.status === 'danger' ? "bg-destructive" : (budget.status === 'warning' ? "bg-amber-500" : "bg-primary")
                                            )}
                                            style={{ width: `${Math.min(budget.percent, 100)}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center justify-between text-[10px] font-medium">
                                        <span className="text-muted-foreground">Realisasi</span>
                                        <span className="font-black text-foreground">{formatCurrency(budget.used)}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-[10px] font-medium">
                                        <span className="text-muted-foreground">Anggaran</span>
                                        <span className="font-black text-foreground">{formatCurrency(budget.limit)}</span>
                                    </div>
                                </div>

                                {budget.is_over_pacing && budget.percent < 100 && (
                                    <div className="mt-2 flex items-center gap-1.5 border-t pt-3">
                                        <span className="relative flex h-2 w-2">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                                        </span>
                                        <span className="text-[9px] font-black text-amber-600 uppercase">Perlu Pengendalian</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {budgets.length === 0 && (
                    <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-border py-12 text-center">
                        <div className="mb-4 rounded-full bg-primary/5 p-4 text-primary opacity-20">
                            <Target className="h-12 w-12" />
                        </div>
                        <h4 className="text-sm font-bold text-foreground">Tidak Ada Anggaran</h4>
                        <p className="max-w-xs text-xs font-medium text-muted-foreground">Belum ada data anggaran yang ditemukan untuk periode yang dipilih.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn, formatCurrency } from '@/lib/utils';
import { 
    PieChart, 
    Pie, 
    Cell, 
    ResponsiveContainer, 
    Tooltip,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Legend
} from 'recharts';
import { 
    CreditCard, 
    Zap, 
    TrendingUp, 
    Calendar,
    ArrowRight,
    PieChart as PieIcon
} from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

interface Subscription {
    id: number;
    name: string;
    amount: number;
    monthly_impact: number;
    cycle: string;
    category: string;
}

interface SubscriptionsDetailedContentProps {
    subscriptions: Subscription[];
    distribution: any[];
    total_monthly: number;
    total_annual: number;
}

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];

export default function SubscriptionsDetailedContent({ 
    subscriptions, 
    distribution, 
    total_monthly, 
    total_annual 
}: SubscriptionsDetailedContentProps) {
    return (
        <div className="space-y-6 pb-20">
            {/* IMPACT CARDS */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card className="rounded-2xl border bg-card p-6 shadow-sm overflow-hidden relative group">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Total Beban Langganan (Bulanan)</p>
                    <p className="text-2xl font-black text-green-400 mt-2">{formatCurrency(total_monthly)}</p>
                    <div className="mt-4 flex items-center gap-2">
                        <div className="flex -space-x-1.5 overflow-hidden">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="inline-block h-5 w-5 rounded-full bg-primary/20 border-2 border-background" />
                            ))}
                        </div> 
                        <p className="text-[10px] font-medium text-muted-foreground italic">Dari {subscriptions.length} layanan aktif</p>
                    </div>
                </Card>

                <Card className="rounded-2xl border bg-card p-6 shadow-sm overflow-hidden relative group">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 t ransition-opacity">
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Proyeksi Beban Tahunan</p>
                    <p className="text-2xl font-black text-red-500 mt-2">{formatCurrency(total_annual)}</p>
                    <div className="mt-4 flex items-center gap-2 text-amber-500">
                        <TrendingUp className="h-4 w-4" />
                        <p className="text-[10px] font-bold uppercase underline underline-offset-4 decoration-amber-500/30">Dampak Jangka Panjang</p>
                    </div>
                </Card>
            </div>

            {/* DISTRIBUTION & TOP SUBS */}
            <div className="grid gap-6 lg:grid-cols-5">
                {/* CATEGORY PIE */}
                <Card className="lg:col-span-2 rounded-2xl border bg-card shadow-sm flex flex-col">
                    <CardHeader>
                        <CardTitle className="text-md flex items-center gap-2">
                            Distribusi Kategori
                        </CardTitle>
                        <CardDescription>Penyebaran biaya langganan berdasarkan jenis layanan</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 h-[250px]">
                        <ChartContainer config={{}} className="h-full w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={distribution}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {distribution.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<ChartTooltipContent />} />
                                    <Legend 
                                        verticalAlign="bottom" 
                                        align="center"
                                        formatter={(v, entry, index) => (
                                            <span className="text-[10px] font-bold text-muted-foreground uppercase">{v}</span>
                                        )}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </ChartContainer>
                    </CardContent>
                </Card>

                {/* TOP SUBS LIST */}
                <Card className="lg:col-span-3 rounded-2xl border bg-card shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-md">Layanan Paling Signifikan</CardTitle>
                        <CardDescription>Diurutkan berdasarkan dampak biaya bulanan</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {subscriptions.slice(0, 5).map((sub, index) => (
                            <div key={sub.id} className="flex items-center justify-between p-3 rounded-xl border bg-muted/30 group hover:border-primary/20 transition-all">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-background text-xs font-black border shadow-sm group-hover:text-primary transition-colors">
                                        {index + 1}
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold leading-none">{sub.name}</p>
                                        <div className="flex items-center gap-2 mt-1.5">
                                            <span className="text-[9px] font-black uppercase text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md border">{sub.cycle}</span>
                                            <span className="text-[9px] font-medium text-muted-foreground">/ {sub.category}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-black text-black">{formatCurrency(sub.monthly_impact)}</p>
                                    <p className="text-[9px] text-muted-foreground italic">estimasi per bln</p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

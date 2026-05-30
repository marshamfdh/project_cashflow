import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

interface CashflowTrend {
    month: string;
    pemasukan: number;
    pengeluaran: number;
    cashflow: number;
}

interface CashflowChartProps {
    data: CashflowTrend[];
}
const formatCurrency = (amount: number) => {
    if (amount >= 1_000_000_000_000) return `${(amount / 1_000_000_000_000).toFixed(1)}T`;
    if (amount >= 1_000_000_000) return `${(amount / 1_000_000_000).toFixed(1)}M`;
    if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}jt`;
    if (amount >= 1_000) return `${(amount / 1_000).toFixed(0)}rb`;
    if (amount >= 100) return `${amount}`;
    return amount.toString();
};

export default function CashflowChart({ data }: CashflowChartProps) {
    return (
        <Card className="border-none shadow-sm ring-1 ring-border/50 transition-shadow hover:shadow-md">
            <CardHeader>
                <CardTitle className="font-bold text-foreground">Tren Arus Kas</CardTitle>
                <CardDescription className="text-xs font-medium text-muted-foreground">Pemasukan vs Pengeluaran (6 Bulan Terakhir)</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer
                    config={{
                        pemasukan: { label: "Pemasukan", color: "var(--chart-1)" },
                        pengeluaran: { label: "Pengeluaran", color: "var(--chart-2)" }
                    }}
                    className="h-[370px] w-full"
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={data}
                            margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
                        >
                            <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted/50" />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: '#94a3b8', fontSize: 12 }}
                                tickMargin={10}
                            />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: '#94a3b8', fontSize: 11 }}
                                tickFormatter={formatCurrency}
                            />

                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: '#94a3b8', fontSize: 11 }}
                                tickFormatter={formatCurrency}
                                tickCount={6}
                            />
                            <ChartTooltip
                                cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                                content={<ChartTooltipContent indicator="dashed" />}
                            />
                            <Legend
                                verticalAlign="top"
                                align="right"
                                iconType="circle"
                                wrapperStyle={{ paddingBottom: '20px', fontSize: '12px', fontWeight: 500 }}
                            />
                            <Bar
                                dataKey="pemasukan"
                                fill="var(--color-pemasukan)"
                                radius={[4, 4, 0, 0]}
                                barSize={32}
                            />
                            <Bar
                                dataKey="pengeluaran"
                                fill="var(--color-pengeluaran)"
                                radius={[4, 4, 0, 0]}
                                barSize={32}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}

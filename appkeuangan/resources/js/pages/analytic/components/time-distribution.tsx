import React from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Link } from '@inertiajs/react';

interface TimeData {
    name: string;
    value: number;
}

interface TimeDistributionProps {
    data: TimeData[];
}

const COLORS: Record<string, string> = {
    'Pagi': '#38bdf8',
    'Siang': '#fbbf24',
    'Sore': '#f87171',
    'Malam': '#818cf8',
};

export default function TimeDistribution({ data }: TimeDistributionProps) {
    return (
        <Link href="/transaksi" className="block h-full">
            <Card className="rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md cursor-pointer h-full">
                <CardHeader>
                    <CardTitle className="font-bold text-foreground">Aktivitas Berdasarkan Waktu</CardTitle>
                    <CardDescription className="text-xs font-medium text-muted-foreground">Jumlah transaksi berdasarkan waktu dalam sehari</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[200px] w-full">
                        <ChartContainer config={{}} className="h-full w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data}>
                                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }}
                                    />
                                    <ChartTooltip content={<ChartTooltipContent />} />
                                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                        {data.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#6366f1'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartContainer>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}

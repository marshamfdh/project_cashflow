import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Label } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Link } from '@inertiajs/react';

interface CategoryData {
    name: string;
    value: number;
    color: string;
}

interface CategoryDistributionProps {
    data: CategoryData[];
}

export default function CategoryDistribution({ data }: CategoryDistributionProps) {
    const total = data.reduce((acc, curr) => acc + curr.value, 0);

    return (
        <Link href="/categories" className="block h-full">
            <Card className="rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md cursor-pointer h-full">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="font-bold text-foreground">Distribusi Keuangan</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center">
                        <div className="h-[220px] w-full max-w-[320px]">
                            <ChartContainer config={{}} className="h-full w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={data}
                                            innerRadius={70}
                                            outerRadius={100}
                                            paddingAngle={4}
                                            dataKey="value"
                                        >
                                            {data.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                            <Label
                                                content={({ viewBox }) => {
                                                    if (viewBox && typeof viewBox === 'object' && "cx" in viewBox && "cy" in viewBox) {
                                                        const cx = viewBox.cx as number;
                                                        const cy = viewBox.cy as number;
                                                        return (
                                                            <text
                                                                x={cx}
                                                                y={cy}
                                                                textAnchor="middle"
                                                                dominantBaseline="middle"
                                                            >
                                                                <tspan
                                                                    x={cx}
                                                                    y={cy}
                                                                    className="fill-foreground text-lg font-black"
                                                                >
                                                                    {data.length}
                                                                </tspan>
                                                                <tspan
                                                                    x={cx}
                                                                    y={cy + 16}
                                                                    className="fill-muted-foreground text-[10px] font-bold uppercase"
                                                                >
                                                                    Kategori
                                                                </tspan>
                                                            </text>
                                                        )
                                                    }
                                                    return null;
                                                }}
                                            />
                                        </Pie>
                                        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </div>

                        <div className="mt-8 w-full grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4">
                            {data.slice(0, 6).map((category, index) => (
                                <div key={index} className="flex items-center justify-between group/item">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div
                                            className="h-2.5 w-2.5 rounded-full shrink-0"
                                            style={{ backgroundColor: category.color }}
                                        />
                                        <span className="text-[13px] font-bold text-foreground truncate">{category.name}</span>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-[13px] font-black text-foreground">
                                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(category.value)}
                                        </p>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
                                            {total > 0 ? ((category.value / total) * 100).toFixed(1) : 0}%
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}

import React from 'react';
import { Pie, PieChart, Cell, ResponsiveContainer, Label } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Wallet, CreditCard } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';

interface AccountData {
    name: string;
    value: number;
    balance: number;
    fill: string;
}

interface AccountDistributionProps {
    data: AccountData[];
}

export default function AccountDistribution({ data }: AccountDistributionProps) {
    const totalSpending = data.reduce((acc, curr) => acc + curr.value, 0);

    return (
        <Link href="/accounts" className="block h-full">
            <Card className="rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md cursor-pointer h-full">
                <CardHeader className="flex flex-col items-start space-y-0 pb-3">
                    <CardTitle className="font-sm text-card-foreground">
                        Pengeluaran per Akun
                    </CardTitle>
                    <CardDescription className="text-xs font-medium text-muted-foreground">
                        Statistik distribusi pengeluaran berdasarkan akun
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {data.length > 0 ? (
                        <div className="flex flex-col items-center gap-6">
                            {/* PIE CHART - TENGAH ATAS */}
                            <div className="h-[225px] w-full flex justify-center">
                                <div className="w-[2 60px] h-full">
                                    <ChartContainer config={{}} className="h-full w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={data}
                                                    innerRadius={60}
                                                    outerRadius={90}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {data.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                                    ))}
                                                    <Label
                                                        content={({ viewBox }) => {
                                                            if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                                                                return (
                                                                    <text
                                                                        x={viewBox.cx}
                                                                        y={viewBox.cy}
                                                                        textAnchor="middle"
                                                                        dominantBaseline="middle"
                                                                    >
                                                                        <tspan
                                                                            x={viewBox.cx}
                                                                            y={viewBox.cy}
                                                                            className="fill-foreground text-lg font-black"
                                                                        >
                                                                            {data.length}
                                                                        </tspan>
                                                                        <tspan
                                                                            x={viewBox.cx}
                                                                            y={(viewBox.cy || 0) + 16}
                                                                            className="fill-muted-foreground text-[10px] font-bold uppercase"
                                                                        >
                                                                            Akun
                                                                        </tspan>
                                                                    </text>
                                                                );
                                                            }
                                                        }}
                                                    />
                                                </Pie>
                                                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </ChartContainer>
                                </div>
                            </div>

                            {/* KETERANGAN - DI BAWAH PIE CHART */}
                            <div className="w-full space-y-3">
                                {data.map((account, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center justify-between rounded-xl p-2 hover:bg-muted/40 transition"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div
                                                className="h-2.5 w-2.5 rounded-full shrink-0"
                                                style={{ backgroundColor: account.fill }}
                                            />
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold truncate">
                                                    {account.name}
                                                </p>
                                                <p className="text-[10px] font-semibold text-muted-foreground">
                                                    Saldo:{" "}
                                                    {new Intl.NumberFormat("id-ID", {
                                                        style: "currency",
                                                        currency: "IDR",
                                                        minimumFractionDigits: 0,
                                                    }).format(account.balance)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="text-right shrink-0">
                                            <p className="text-xs font-black">
                                                {new Intl.NumberFormat("id-ID", {
                                                    style: "currency",
                                                    currency: "IDR",
                                                    minimumFractionDigits: 0,
                                                }).format(account.value)}
                                            </p>
                                            <p className="text-[10px] font-bold text-muted-foreground">
                                                {((account.value / totalSpending) * 100).toFixed(1)}%
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="flex h-[275px] w-full flex-col items-center justify-center text-center">
                            <div className="mb-3 rounded-full bg-muted p-3">
                                <CreditCard className="h-6 w-6 text-slate-300" />
                            </div>
                            <p className="text-[11px] italic text-muted-foreground">Belum ada pengeluaran berdasarkan akun.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </Link>
    );
}

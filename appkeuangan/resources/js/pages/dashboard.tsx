import { Head, Link, router } from '@inertiajs/react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, Pie, PieChart, Label, Cell } from 'recharts';
import { useState, useEffect } from 'react';
import {
    Wallet,
    ArrowUpRight,
    ArrowDownRight,
    Plus,
    Receipt,
    HandCoins,
    PiggyBank,
    Settings2,
    Eye,
    EyeOff,
    ChevronUp,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    GripVertical,
    ArrowLeftRight,
    Sparkles,
    Flame
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import AppLayout from '@/layouts/app-layout';
import { dashboard, transaksi, tabungan as tabunganRoute } from '@/routes';
import hutang from '@/routes/hutang';
import { type BreadcrumbItem } from '@/types';
import { cn, formatCurrency } from '@/lib/utils';
import SubscriptionSummaryTable from '@/components/subscription-summary-table';
import AccountDistribution from './analytic/components/account-distribution';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

interface DashboardProps {
    user: {
        name: string;
        greeting: string;
    };
    stats: {
        total_balance: number;
        monthly_income: number;
        monthly_expense: number;
        net_cashflow: number;
        income_diff: number;
        expense_diff: number;
        month_name: string;
        selected_sub_month_name: string;
        sub_month: number;
        sub_year: number;
    };
    chart_data: {
        day: string;
        pemasukan: number;
        pengeluaran: number;
    }[];
    budget_pie_data: {
        name: string;
        value: number;
        fill: string;
        percent: number;
    }[];
    budgets: {
        id: number;
        name: string;
        limit: number;
        used: number;
        percent: number;
        fill: string;
    }[];
    insights: string[];
    budget_warnings: {
        name: string;
        percent: number;
        is_danger: boolean;
    }[];
    recent_transactions: {
        id: number;
        title: string;
        date: string;
        amount: number;
        type: string;
        account: string;
        to_account?: string | null;
    }[];
    savings: {
        id: number;
        name: string;
        target: number;
        current: number;
        percent: number;
    }[];
    debts: {
        id: number;
        name: string;
        total: number;
        remaining: number;
        percent: number;
    }[];
    account_distribution: {
        name: string;
        value: number;
        balance: number;
        fill: string;
    }[];
    upcoming_subscriptions: {
        id: number;
        name: string;
        amount: number;
        next_billing_date: string;
        cycle: string;
        account: string;
    }[];
}

interface WidgetItem {
    id: string;
    label: string;
    visible: boolean;
}

interface DashboardSettings {
    mainWidgets: WidgetItem[];
    sidebarWidgets: WidgetItem[];
}


const DEFAULT_SETTINGS: DashboardSettings = {
    mainWidgets: [
        { id: 'alokasi_anggaran', label: 'Alokasi Anggaran', visible: true },
        { id: 'upcoming_subs', label: 'Tagihan Langganan', visible: true },
        { id: 'arus_kas', label: 'Arus Kas', visible: true },
        { id: 'target_tabungan', label: 'Target Tabungan', visible: true },
        { id: 'insights', label: 'Insight Keuangan', visible: true },
    ],
    sidebarWidgets: [
        { id: 'pengeluaran_akun', label: 'Pengeluaran per Akun', visible: true },
        { id: 'transaksi_terakhir', label: 'Transaksi Terakhir', visible: true },
        { id: 'cicilan_hutang', label: 'Cicilan & Hutang', visible: true },
        { id: 'warnings', label: 'Peringatan Anggaran', visible: true },
    ]
};


const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

function formatDate(dateString?: string): string {
    if (!dateString) return '-';

    const [day, month, year] = dateString.split('/');
    const date = new Date(`${year}-${month}-${day}`);

    return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
}
export default function Dashboard({
    user,
    stats,
    chart_data,
    budget_pie_data,
    recent_transactions,
    budgets,
    savings,
    debts,
    insights,
    budget_warnings,
    upcoming_subscriptions,
    account_distribution
}: DashboardProps) {
    const [settings, setSettings] = useState<DashboardSettings>(DEFAULT_SETTINGS);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const savedSettings = localStorage.getItem('dashboard_widget_settings');
        if (savedSettings) {
            try {
                const parsed = JSON.parse(savedSettings);
                // Merge with default to ensure new widgets are included if added in future
                const merged: DashboardSettings = {
                    mainWidgets: DEFAULT_SETTINGS.mainWidgets.map(def => {
                        const saved = parsed.mainWidgets?.find((s: WidgetItem) => s.id === def.id);
                        return saved ? { ...def, ...saved } : def;
                    }),
                    sidebarWidgets: DEFAULT_SETTINGS.sidebarWidgets.map(def => {
                        const saved = parsed.sidebarWidgets?.find((s: WidgetItem) => s.id === def.id);
                        return saved ? { ...def, ...saved } : def;
                    })
                };
                setSettings(merged);
            } catch (e) {
                console.error("Failed to parse settings", e);
            }
        }
        setIsLoaded(true);
    }, []);

    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem('dashboard_widget_settings', JSON.stringify(settings));
        }
    }, [settings, isLoaded]);

    const toggleVisibility = (column: 'mainWidgets' | 'sidebarWidgets', id: string) => {
        setSettings(prev => ({
            ...prev,
            [column]: prev[column].map(w => w.id === id ? { ...w, visible: !w.visible } : w)
        }));
    };

    const moveWidget = (column: 'mainWidgets' | 'sidebarWidgets', id: string, direction: 'up' | 'down') => {
        setSettings(prev => {
            const list = [...prev[column]];
            const index = list.findIndex(w => w.id === id);
            if (index === -1) return prev;

            const newIndex = direction === 'up' ? index - 1 : index + 1;
            if (newIndex < 0 || newIndex >= list.length) return prev;

            [list[index], list[newIndex]] = [list[newIndex], list[index]];
            return { ...prev, [column]: list };
        });
    };

    const hasVisibleMain = settings.mainWidgets.some(w => w.visible);
    const hasVisibleSidebar = settings.sidebarWidgets.some(w => w.visible);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-8 bg-background p-4 sm:p-6 lg:p-8">
                {/* HEADER & QUICK ACTIONS */}
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div className="space-y-1">
                        <h2 className="text-xl font-bold tracking-tight text-foreground">
                            Selamat {user.greeting}, {user.name.split(' ')[0]}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Berikut ringkasan kondisi keuangan kamu di bulan {stats.month_name}.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            variant="outline"
                            className="h-9 gap-2 rounded-md border-border bg-card text-sm font-sm text-card-foreground hover:bg-accent hover:text-accent-foreground"
                            onClick={() => window.location.href = transaksi().url}
                        >
                            <Plus className="h-3 w-3" /> Transaksi
                        </Button>
                        <Button
                            variant="outline"
                            className="h-9 gap-2 rounded-md border-border bg-card text-sm font-sm text-card-foreground hover:bg-accent hover:text-accent-foreground"
                            onClick={() => window.location.href = tabunganRoute().url}
                        >
                            <PiggyBank className="h-3 w-3" /> Tabungan
                        </Button>
                        <Button
                            variant="outline"
                            className="h-9 gap-2 rounded-md border-border bg-card text-sm font-sm text-card-foreground hover:bg-accent hover:text-accent-foreground"
                            onClick={() => window.location.href = hutang.index().url}
                        >
                            <HandCoins className="h-3 w-3" /> Hutang
                        </Button>

                        <Sheet>
                            <SheetTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="group h-9 gap-2 rounded-md border-primary/20 bg-primary/10 text-sm font-black text-primary hover:bg-primary/20 hover:text-primary"
                                >
                                    <Settings2 className="h-3.5 w-3.5 transition-transform group-hover:rotate-90" /> Atur Widget
                                </Button>
                            </SheetTrigger>
                            <SheetContent className="flex flex-col border-l border-border p-0 sm:max-w-md bg-card">
                                <SheetHeader className="border-b border-border bg-muted/50 p-6">
                                    <div className="flex items-center gap-2">
                                        <div className="rounded-xl bg-primary/10 p-2">
                                            <Settings2 className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <SheetTitle className="text-md font-black tracking-tight text-foreground">Kustomisasi Dashboard</SheetTitle>
                                            <SheetDescription className="text-xs font-medium text-muted-foreground">
                                                Atur tampilan kartu dan urutan informasi sesuai keinginanmu.
                                            </SheetDescription>
                                        </div>
                                    </div>
                                </SheetHeader>

                                <div className="flex-1 space-y-8 overflow-y-auto p-4 scrollbar-hide">
                                    {(['mainWidgets', 'sidebarWidgets'] as const).map((column) => (
                                        <div key={column} className="space-y-2">
                                            <div className="flex items-center gap-3">
                                                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                                    {column === 'mainWidgets' ? 'Kolom Utama' : 'Kolom Samping'}
                                                </h3>
                                                <Separator className="flex-1 opacity-50 bg-border" />
                                            </div>

                                            <div className="space-y-3">
                                                {settings[column].map((widget, index) => (
                                                    <div
                                                        key={widget.id}
                                                        className={cn(
                                                            "group flex items-center justify-between gap-4 rounded-2xl border bg-card p-2 transition-all hover:shadow-sm",
                                                            !widget.visible ? "border-border bg-muted/60 opacity-60" : "border-border"
                                                        )}
                                                    >
                                                        <div className="flex items-center gap-2.5">
                                                            <div className="flex flex-col gap-1">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-5 w-5 rounded-md hover:bg-accent text-accent-foreground"
                                                                    disabled={index === 0}
                                                                    onClick={() => moveWidget(column, widget.id, 'up')}
                                                                >
                                                                    <ChevronUp className="h-3 w-3" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-6 w-6 rounded-md hover:bg-accent text-accent-foreground"
                                                                    disabled={index === settings[column].length - 1}
                                                                    onClick={() => moveWidget(column, widget.id, 'down')}
                                                                >
                                                                    <ChevronDown className="h-3 w-3" />
                                                                </Button>
                                                            </div>
                                                            <div className="flex flex-col gap-0.5">
                                                                <span className="text-[13px] font-sm text-foreground">{widget.label}</span>
                                                                {!widget.visible && (
                                                                    <span className="text-[10px] font-black uppercase text-destructive">Disembunyikan</span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <Switch
                                                            checked={widget.visible}
                                                            onCheckedChange={() => toggleVisibility(column, widget.id)}
                                                            className="data-[state=checked]:bg-primary"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="border-t bg-muted/50 p-6 border-border">
                                    <p className="flex items-start gap-2 text-[10px] font-medium leading-relaxed text-muted-foreground">
                                        <GripVertical className="mt-0.5 h-3 w-3" />
                                        <span>Pengaturan disimpan otomatis dan hanya berlaku pada peramban ini. Kartu utama (Saldo, Pemasukan, Pengeluaran) selalu ditampilkan.</span>
                                    </p>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>

                {/* STAT CARDS */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {/* TOTAL SALDO */}
                    <Card className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 pl-5">
                            <CardTitle className="text-xs font-sm uppercase tracking-widest text-chart-1">
                                Total Saldo
                            </CardTitle>
                            <Wallet className="h-4 w-4 text-chart-1" />
                        </CardHeader>
                        <CardContent className="pl-5">
                            <div className="text-xl font-black tracking-tight text-card-foreground">
                                {formatCurrency(stats.total_balance)}
                            </div>
                            <p className="mt-1 text-[11px] text-muted-foreground">
                                Saldo aktif saat ini
                            </p>
                        </CardContent>
                    </Card>

                    {/* PEMASUKAN */}
                    <Card className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 pl-5">
                            <CardTitle className="text-xs font-sm uppercase tracking-widest text-green-500">
                                Pemasukan
                            </CardTitle>
                            <ArrowUpRight className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent className="pl-5">
                            <div className="text-xl font-black tracking-tight text-card-foreground">
                                {formatCurrency(stats.monthly_income)}
                            </div>
                            <div className="mt-1 flex items-center gap-1.5">
                                <span
                                    className={cn(
                                        "rounded-md px-1.5 py-0.5 text-[10px] font-sm",
                                        stats.income_diff >= 0
                                            ? "bg-primary/10 text-green-500"
                                            : "bg-destructive/10 text-destructive"
                                    )}
                                >
                                    {stats.income_diff >= 0 ? '+' : ''}
                                    {stats.income_diff}%
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                    vs bulan lalu
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* PENGELUARAN */}
                    <Card className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 pl-5">
                            <CardTitle className="text-xs font-sm uppercase tracking-widest text-destructive">
                                Pengeluaran
                            </CardTitle>
                            <ArrowDownRight className="h-4 w-4 text-destructive" />
                        </CardHeader>
                        <CardContent className="pl-5">
                            <div className="text-xl font-black tracking-tight text-card-foreground">
                                {formatCurrency(stats.monthly_expense)}
                            </div>
                            <div className="mt-1 flex items-center gap-1.5">
                                <span
                                    className={cn(
                                        "rounded-md px-1.5 py-0.5 text-[10px] font-sm",
                                        stats.expense_diff <= 0
                                            ? "bg-destructive/10 text-destructive"
                                            : "bg-destructive/10 text-destructive"
                                    )}
                                >
                                    {stats.expense_diff >= 0 ? '+' : ''}
                                    {stats.expense_diff}%
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                    vs bulan lalu
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* NET CASHFLOW */}
                    <Card className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
                        <div
                            className={cn(
                                "absolute bottom-0 left-0 top-0",
                                stats.net_cashflow >= 0 ? "bg-primary" : "bg-destructive"
                            )}
                        />
                        <CardHeader className="flex flex-row items-center justify-between pb-2 pl-5">
                            <CardTitle className="text-xs font-sm uppercase tracking-widest text-yellow-500">
                                Net Cashflow
                            </CardTitle>
                            <Receipt className="h-4 w-4 text-yellow-500" />
                        </CardHeader>
                        <CardContent className="pl-5">
                            <div className={cn(
                                "text-xl font-black tracking-tight",
                                stats.net_cashflow >= 0 ? "text" : "text-destructive"
                            )}>
                                {formatCurrency(stats.net_cashflow)}
                            </div>
                            <p className="mt-1 text-[11px] text-muted-foreground">
                                Selisih arus kas bulan ini
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content Layout */}

                <div className={cn(
                    "grid gap-6",
                    hasVisibleMain && hasVisibleSidebar ? "lg:grid-cols-12" : "grid-cols-1"
                )}>
                    {/* LEFT COLUMN */}
                    {hasVisibleMain && (
                        <div className={cn(
                            "space-y-6",
                            hasVisibleSidebar ? "lg:col-span-6" : "lg:col-span-12"
                        )}>
                            {settings.mainWidgets.map((widget) => {
                                if (!widget.visible) return null;

                                switch (widget.id) {
                                    case 'alokasi_anggaran':
                                        return (
                                            <Card key={widget.id} className="rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md py-9 pt-6">
                                                <CardHeader className="flex flex-col items-start space-y-0 pb-3">
                                                    <CardTitle className="font-sm text-card-foreground">
                                                        Alokasi Anggaran
                                                    </CardTitle>
                                                    <CardDescription className="text-xs font-medium text-muted-foreground">
                                                        Statistik distribusi anggaran dalam periode tertentu
                                                    </CardDescription>
                                                </CardHeader>
                                                <CardContent className="pb-6 h-[264px] flex flex-col justify-center">
                                                    {budget_pie_data.length > 0 ? (
                                                        <div className="flex flex-col items-center justify-center">
                                                        <div className="relative h-[240px] w-full">
                                                            <div className="absolute inset-0 flex items-center justify-center">
                                                                <div className="h-[132px] w-[132px] animate-[spin_20s_linear_infinite] rounded-full border-2 border-dotted border-border" />
                                                            </div>
                                                            <ChartContainer config={{}} className="h-full w-full">
                                                                <ResponsiveContainer width="100%" height="100%">
                                                                    <PieChart>
                                                                        <ChartTooltip
                                                                            cursor={false}
                                                                            content={
                                                                                <ChartTooltipContent
                                                                                    hideLabel
                                                                                    formatter={(value, name, item) => (
                                                                                        <div className="flex items-center gap-2 w-full">
                                                                                            <div
                                                                                                className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                                                                                                style={{
                                                                                                    backgroundColor: item.color
                                                                                                }}
                                                                                            />
                                                                                            <div className="flex flex-1 items-center justify-between gap-4">
                                                                                                <span className="text-muted-foreground">{name}</span>
                                                                                                <span className="font-mono font-medium text-foreground">
                                                                                                    {formatCurrency(Number(value))}
                                                                                                </span>
                                                                                            </div>
                                                                                        </div>
                                                                                    )}
                                                                                />
                                                                            }
                                                                        />
                                                                        <Pie
                                                                            data={budget_pie_data}
                                                                            dataKey="value"
                                                                            innerRadius={60}
                                                                            outerRadius={80}
                                                                            paddingAngle={4}
                                                                            stroke="none"
                                                                            labelLine={true}
                                                                            label={({ payload }) => `${Math.round(payload.percent)}%`}
                                                                        >
                                                                            {budget_pie_data.map((entry, index) => (
                                                                                <Cell
                                                                                    key={`cell-${index}`}
                                                                                    fill={entry.fill}
                                                                                    className="cursor-pointer transition-opacity hover:opacity-80"
                                                                                />
                                                                            ))}
                                                                            <Label
                                                                                content={({ viewBox }) => {
                                                                                    if (
                                                                                        viewBox &&
                                                                                        "cx" in viewBox &&
                                                                                        "cy" in viewBox &&
                                                                                        viewBox.cx !== undefined &&
                                                                                        viewBox.cy !== undefined
                                                                                    ) {
                                                                                        return (
                                                                                            <text
                                                                                                x={viewBox.cx}
                                                                                                y={viewBox.cy}
                                                                                                textAnchor="middle"
                                                                                                dominantBaseline="middle"
                                                                                            >
                                                                                                <tspan
                                                                                                    x={viewBox.cx}
                                                                                                    y={viewBox.cy - 10}
                                                                                                    className="fill-muted-foreground text-[10px] font-sm uppercase tracking-widest"
                                                                                                >
                                                                                                    Total
                                                                                                </tspan>
                                                                                                <tspan
                                                                                                    x={viewBox.cx}
                                                                                                    y={viewBox.cy + 15}
                                                                                                    className="fill-foreground text-lg font-black"
                                                                                                >
                                                                                                    {formatCurrency(budget_pie_data.reduce((a, b) => a + b.value, 0))}
                                                                                                </tspan>
                                                                                            </text>
                                                                                        );
                                                                                    }
                                                                                    return null;
                                                                                }}
                                                                            />
                                                                        </Pie>
                                                                    </PieChart>
                                                                </ResponsiveContainer>
                                                            </ChartContainer>
                                                        </div>
                                                        </div>
                                                    ) : (
                                                        <div className="flex h-full flex-col items-center justify-center text-center">
                                                            <div className="mb-3 rounded-full bg-muted p-3">
                                                                <Wallet className="h-6 w-6 text-slate-300" />
                                                            </div>
                                                            <p className="text-[11px] italic text-muted-foreground">Belum ada alokasi anggaran.</p>
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        );
                                    case 'upcoming_subs': {
                                        const nextMonth = () => {
                                            const nextDate = new Date(stats.sub_year, stats.sub_month, 1);
                                            router.get(dashboard().url, {
                                                sub_month: nextDate.getMonth() + 1,
                                                sub_year: nextDate.getFullYear()
                                            }, { preserveScroll: true, only: ['upcoming_subscriptions', 'stats'] });
                                        };

                                        const prevMonth = () => {
                                            const prevDate = new Date(stats.sub_year, stats.sub_month - 2, 1);
                                            router.get(dashboard().url, {
                                                sub_month: prevDate.getMonth() + 1,
                                                sub_year: prevDate.getFullYear()
                                            }, { preserveScroll: true, only: ['upcoming_subscriptions', 'stats'] });
                                        };

                                        return (
                                            <Card key={widget.id} className="rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md h-[400px]">
                                                <CardHeader className="flex flex-row items-center justify-between pb-4">
                                                    <div className="space-y-1">
                                                        <CardTitle className="font-sm text-card-foreground">
                                                            Tagihan Langganan Bulanan
                                                        </CardTitle>
                                                        <CardDescription className="text-xs font-medium text-muted-foreground">
                                                            Daftar tagihan rutin yang perlu kamu bayar bulan ini.
                                                        </CardDescription>
                                                    </div>

                                                    <div className="flex items-center overflow-hidden rounded-xl border border-border bg-muted/30 shadow-sm">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-9 w-9 rounded-none border-r border-border hover:bg-primary/10 hover:text-primary transition-colors"
                                                            onClick={prevMonth}
                                                        >
                                                            <ChevronLeft className="h-4 w-4" />
                                                        </Button>
                                                        <div className="px-4 text-[13px] font-black tracking-tight text-foreground/80">
                                                            {stats.selected_sub_month_name} {stats.sub_year}
                                                        </div>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-9 w-9 rounded-none border-l border-border hover:bg-primary/10 hover:text-primary transition-colors"
                                                            onClick={nextMonth}
                                                        >
                                                            <ChevronRight className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </CardHeader>
                                                <CardContent className="h-[290px] overflow-y-auto scrollbar-hide">
                                                    <SubscriptionSummaryTable
                                                        subscriptions={upcoming_subscriptions}
                                                        title=""
                                                        showAccount={true}
                                                        className="py-1 h-full"
                                                    />
                                                </CardContent>
                                            </Card>
                                        );
                                    }
                                    case 'arus_kas':
                                        return (
                                            <Card key={widget.id} className="rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
                                                <CardHeader className="flex flex-col items-start space-y-0 pb-6">
                                                    <CardTitle className="font-sm text-card-foreground">
                                                        Arus Kas - Mingguan
                                                    </CardTitle>
                                                    <CardDescription className="text-xs font-medium text-muted-foreground">
                                                        Statistik aktivitas keuangan 7 hari terakhir
                                                    </CardDescription>
                                                </CardHeader>
                                                <CardContent>
                                                    {chart_data.some(d => d.pemasukan > 0 || d.pengeluaran > 0) ? (
                                                        <ChartContainer
                                                        config={{
                                                            pemasukan: { label: "Pemasukan", color: "#22c55e" },
                                                            pengeluaran: { label: "Pengeluaran", color: "#ef4444" }
                                                        }}
                                                        className="h-[290px] w-full"
                                                    >
                                                        <ResponsiveContainer width="100%" height="100%">
                                                            <BarChart
                                                                accessibilityLayer
                                                                data={chart_data.length > 0 ? chart_data : [
                                                                    { day: 'Sen', pemasukan: 0, pengeluaran: 0 },
                                                                    { day: 'Sel', pemasukan: 0, pengeluaran: 0 },
                                                                    { day: 'Rab', pemasukan: 0, pengeluaran: 0 },
                                                                    { day: 'Kam', pemasukan: 0, pengeluaran: 0 },
                                                                    { day: 'Jum', pemasukan: 0, pengeluaran: 0 },
                                                                    { day: 'Sab', pemasukan: 0, pengeluaran: 0 },
                                                                    { day: 'Min', pemasukan: 0, pengeluaran: 0 },
                                                                ]}
                                                                margin={{ top: 0, right: 10, left: -10, bottom: 0 }}
                                                            >
                                                                <CartesianGrid
                                                                    vertical={false}
                                                                    strokeDasharray="3 3"
                                                                    className="stroke-border"
                                                                />
                                                                <XAxis
                                                                    dataKey="day"
                                                                    tickLine={false}
                                                                    tickMargin={10}
                                                                    axisLine={false}
                                                                    tick={{ fill: 'var(--muted-foreground)', fontSize: 11, fontWeight: 'sm' }}
                                                                    tickFormatter={(value) => value.slice(0, 3)}
                                                                />
                                                                <ChartTooltip
                                                                    cursor={false}
                                                                    content={
                                                                        <ChartTooltipContent
                                                                            indicator="dashed"
                                                                            formatter={(value, name, item) => (
                                                                                <div className="flex items-center gap-2 w-full">
                                                                                    <div
                                                                                        className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                                                                                        style={{
                                                                                            backgroundColor: item.color
                                                                                        }}
                                                                                    />
                                                                                    <div className="flex flex-1 items-center justify-between gap-4">
                                                                                        <span className="text-muted-foreground">{name}</span>
                                                                                        <span className="font-mono font-medium text-foreground">
                                                                                            {formatCurrency(value as number)}
                                                                                        </span>
                                                                                    </div>
                                                                                </div>
                                                                            )}
                                                                        />
                                                                    }
                                                                />
                                                                <Bar dataKey="pemasukan" fill="var(--color-pemasukan)" radius={4} />
                                                                <Bar dataKey="pengeluaran" fill="var(--color-pengeluaran)" radius={4} />
                                                            </BarChart>
                                                        </ResponsiveContainer>
                                                    </ChartContainer>
                                                    ) : (
                                                        <div className="flex h-[290px] w-full flex-col items-center justify-center text-center">
                                                            <div className="mb-3 rounded-full bg-muted p-3">
                                                                <ArrowLeftRight className="h-6 w-6 text-slate-300" />
                                                            </div>
                                                            <p className="text-[11px] italic text-muted-foreground">Belum ada kelompok arus kas minggu ini.</p>
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        );
                                    case 'target_tabungan':
                                        return (
                                            <Card
                                                key={widget.id}
                                                className="rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md h-[585px]"
                                            >
                                                <CardHeader className="flex flex-col items-start pb-2">
                                                    <CardTitle className="text-medium text-card-foreground">
                                                        Target Tabungan
                                                    </CardTitle>
                                                    <CardDescription className="text-xs font-medium text-muted-foreground">
                                                        Ringkasan pencapaian dan progres tabungan kamu
                                                    </CardDescription>
                                                </CardHeader>
                                                <CardContent className="px-7 pb-7">
                                                    <ScrollArea className="h-[450px] pr-2">
                                                        <div className={cn("py-2", savings.length > 0 ? "space-y-6" : "h-full")}>
                                                            {savings.length > 0 ? (
                                                                savings.map((save) => (
                                                                    <div key={save.id} className="space-y-3">
                                                                        <div className="flex items-center justify-between">
                                                                            <span className="text-xs font-medium text-foreground">{save.name}</span>
                                                                            <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-black text-primary">
                                                                                {save.percent}%
                                                                            </span>
                                                                        </div>
                                                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                                                                            <div
                                                                                className="h-full rounded-full bg-primary transition-all duration-700"
                                                                                style={{ width: `${save.percent}%` }}
                                                                            />
                                                                        </div>
                                                                        <div className="flex justify-between text-[10px] font-medium text-muted-foreground">
                                                                            <span>{formatCurrency(save.current)}</span>
                                                                            <span>Target: {formatCurrency(save.target)}</span>
                                                                        </div>
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <div className="flex h-full flex-col items-center justify-center py-6 text-center">
                                                                    <PiggyBank className="mb-2 h-8 w-8 text-muted-foreground/30" />
                                                                    <p className="text-[11px] italic text-muted-foreground">Belum ada target tabungan.</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </ScrollArea>
                                                </CardContent>
                                            </Card>
                                        );
                                    case 'insights':
                                        return (
                                            <Card key={widget.id} className="h-[290px] flex flex-col rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
                                                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 shrink-0">
                                                    <div className="flex flex-col gap-0.5">
                                                        <CardTitle className="text-sm font-bold text-foreground">
                                                            Insight Keuangan
                                                        </CardTitle>
                                                        <CardDescription className="text-xs font-medium text-muted-foreground">
                                                            Ringkasan analisis dan saran keuangan untuk kamu
                                                        </CardDescription>
                                                    </div>
                                                </CardHeader>
                                                <CardContent className="px-6 pb-3 flex-1 ">
                                                    {insights.length > 0 ? (
                                                        <div className="space-y-3">
                                                            {insights.map((insight, index) => (
                                                                <div
                                                                    key={index}
                                                                    className="rounded-xl border border-border bg-card p-3 hover:shadow-sm transition"
                                                                >
                                                                    <div className="flex items-start gap-3">
                                                                        <div className="mt-1 h-2 w-2 rounded-full bg-primary shrink-0" />
                                                                        <p className="text-xs font-medium leading-relaxed text-muted-foreground">
                                                                            {insight}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center py-6 text-center">
                                                            <p className="text-xs italic text-muted-foreground">
                                                                Belum ada perubahan signifikan dibanding bulan lalu.
                                                            </p>
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        );
                                    default:
                                        return null;
                                }
                            })}
                        </div>
                    )}

                    {/* RIGHT COLUMN */}
                    {hasVisibleSidebar && (
                        <div className={cn(
                            "space-y-6",
                            hasVisibleMain ? "lg:col-span-6" : "lg:col-span-12"
                        )}>
                            {settings.sidebarWidgets.map((widget) => {
                                if (!widget.visible) return null;

                                switch (widget.id) {
                                    case 'pengeluaran_akun':
                                        return (
                                            <div key={widget.id}>
                                                <AccountDistribution data={account_distribution} />
                                            </div>
                                        );
                                    case 'transaksi_terakhir':
                                        return (
                                            <Card
                                                key={widget.id}
                                                className="h-[715px] rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
                                            >
                                                <CardHeader className="flex items-center justify-between">
                                                    <div className="flex flex-col items-start space-y-1">
                                                        <CardTitle className="text-md font-semibold text-card-foreground">
                                                            Transaksi Terakhir
                                                        </CardTitle>
                                                        <CardDescription className="text-xs font-medium text-muted-foreground">
                                                            Daftar aktivitas transaksi terbaru
                                                        </CardDescription>
                                                    </div>

                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 gap-1.5 rounded-lg border border-border bg-muted/50 px-3 text-[11px] font-bold tracking-wider text-muted-foreground transition-all hover:bg-primary/10 hover:text-primary"
                                                        onClick={() => window.location.href = transaksi().url}
                                                    >
                                                        Detail
                                                        <ChevronRight className="h-3 w-3" />
                                                    </Button>
                                                </CardHeader>

                                                <CardContent className="px-6 pb-6">
                                                    {recent_transactions.length > 0 ? (
                                                        [...recent_transactions, ...Array(Math.max(0, 9 - recent_transactions.length)).fill(null)].map((t, idx) => {
                                                        if (!t) {
                                                            return (
                                                                <div
                                                                    key={`empty-tx-${idx}`}
                                                                    className="flex items-center justify-between rounded-2xl border border-transparent p-3 opacity-20"
                                                                >
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                                                                            <Receipt className="h-5 w-5" />
                                                                        </div>
                                                                        <div className="flex flex-col gap-1">
                                                                            <span className="h-4 w-24 rounded bg-muted" />
                                                                            <span className="h-3 w-16 rounded bg-muted" />
                                                                        </div>
                                                                    </div>
                                                                    <span className="h-4 w-16 rounded bg-muted" />
                                                                </div>
                                                            );
                                                        }

                                                        const isIncome = t.type === 'INCOME';
                                                        const isTransfer = t.type === 'TRANSFER';

                                                        return (
                                                            <div
                                                                key={t.id}
                                                                onClick={() => window.location.href = transaksi().url}
                                                                className="group flex cursor-pointer items-center justify-between rounded-2xl border border-transparent p-3 transition-colors hover:border-border hover:bg-accent"
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <div
                                                                        className={cn(
                                                                            "flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-95",
                                                                            isIncome
                                                                                ? "bg-green-500/10 text-green-500"
                                                                                : isTransfer
                                                                                    ? "bg-primary/10 text-primary"
                                                                                    : "bg-destructive/10 text-destructive"
                                                                        )}
                                                                    >
                                                                        {isIncome ? (
                                                                            <ArrowUpRight className="h-5 w-5" />
                                                                        ) : isTransfer ? (
                                                                            <ArrowLeftRight className="h-5 w-5" />
                                                                        ) : (
                                                                            <ArrowDownRight className="h-5 w-5" />
                                                                        )}
                                                                    </div>

                                                                    <div className="flex min-w-0 flex-col">
                                                                        <div className="flex items-center gap-2">
                                                                            <span className="max-w-[160px] truncate text-sm font-medium text-foreground">
                                                                                {t.title}
                                                                            </span>
                                                                            <span className="text-[10px] font-mono text-muted-foreground/60">
                                                                                #{t.transaction_id}
                                                                            </span>
                                                                        </div>
                                                                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                                                                            <span>{formatDate(t.date)}</span>
                                                                            <span className="h-1 w-1 rounded-full bg-border" />
                                                                            <span className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-bold italic shadow-sm">
                                                                                {isTransfer && t.to_account
                                                                                    ? `${t.account} → ${t.to_account}`
                                                                                    : t.account}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div
                                                                    className={cn(
                                                                        "text-sm font-bold tracking-tight",
                                                                        isIncome
                                                                            ? "text-green-500"
                                                                            : isTransfer
                                                                                ? "text-foreground"
                                                                                : "text-destructive"
                                                                    )}
                                                                >
                                                                    {isIncome && formatCurrency(t.amount)}

                                                                    {isTransfer && formatCurrency(t.amount)}

                                                                    {!isIncome && !isTransfer && (
                                                                        <>({formatCurrency(t.amount)})</>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })
                                                    ) : (
                                                        <div className="flex h-[710px] w-full flex-col items-center justify-center text-center">
                                                            <div className="mb-3 rounded-full bg-muted p-3">
                                                                <Receipt className="h-6 w-6 text-slate-300" />
                                                            </div>
                                                            <p className="text-[11px] italic text-muted-foreground">Belum ada transaksi terakhir.</p>
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        );
                                    case 'cicilan_hutang':
                                        return (
                                            <Card
                                                key={widget.id}
                                                className="rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md h-[585px]"
                                            >
                                                <CardHeader className="flex flex-col items-start pb-2">
                                                    <CardTitle className="text-medium text-card-foreground">
                                                        Cicilan & Hutang
                                                    </CardTitle>
                                                    <CardDescription className="text-xs font-medium text-muted-foreground">
                                                        Ringkasan kewajiban pembayaran cicilan dan hutang yang sedang berjalan
                                                    </CardDescription>
                                                </CardHeader>

                                                <CardContent className="px-7 pb-7">
                                                    <ScrollArea className="h-[450px] pr-2">
                                                        <div className={cn("py-2", debts.length > 0 ? "space-y-6" : "h-full")}>
                                                            {debts.length > 0 ? (
                                                                debts.map((debt) => (
                                                                    <div key={debt.id} className="space-y-3">
                                                                        <div className="flex items-center justify-between">
                                                                            <span className="text-xs font-medium text-foreground">
                                                                                {debt.name}
                                                                            </span>
                                                                            <span className="rounded-md bg-destructive/10 px-2 py-0.5 text-[11px] font-black text-destructive">
                                                                                {debt.percent}%
                                                                            </span>
                                                                        </div>

                                                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                                                                            <div
                                                                                className="h-full rounded-full bg-destructive transition-all duration-700"
                                                                                style={{ width: `${debt.percent}%` }}
                                                                            />
                                                                        </div>

                                                                        <div className="flex justify-between text-[10px] font-medium text-muted-foreground">
                                                                            <span>Lunas: {formatCurrency(debt.total - debt.remaining)}</span>
                                                                            <span>Sisa: {formatCurrency(debt.remaining)}</span>
                                                                        </div>
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <div className="flex h-full flex-col justify-center">
                                                                    <div className="space-y-3 opacity-40">
                                                                        <div className="flex items-center justify-between">
                                                                            <span className="text-xs font-medium text-muted-foreground">
                                                                            Belum ada cicilan
                                                                        </span>
                                                                        <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-black text-muted-foreground">
                                                                            0%
                                                                        </span>
                                                                    </div>

                                                                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                                                                        <div className="h-full w-0 bg-border" />
                                                                    </div>

                                                                        <div className="flex justify-between text-[10px] font-medium text-muted-foreground">
                                                                            <span>Lunas: Rp 0</span>
                                                                            <span>Sisa: Rp 0</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </ScrollArea>
                                                </CardContent>
                                            </Card>
                                        );
                                    case 'warnings':
                                        return (
                                            <Card key={widget.id} className="h-[290px] flex flex-col rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
                                                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 shrink-0">
                                                    <div className="flex flex-col gap-0.5">
                                                        <CardTitle className="text-sm font-bold text-foreground">
                                                            Peringatan Anggaran
                                                        </CardTitle>
                                                        <CardDescription className="text-xs font-medium text-muted-foreground">
                                                            Notifikasi saat anggaran mendekati atau melewati batas
                                                        </CardDescription>
                                                    </div>
                                                </CardHeader>
                                                <CardContent className="px-6 pb-3 flex-1 overflow-y-auto">
                                                    {budget_warnings.length > 0 ? (
                                                        <div className="space-y-3">
                                                            {budget_warnings.map((warning, index) => (
                                                                <div
                                                                    key={index}
                                                                    className="rounded-xl border border-border bg-card p-3 hover:shadow-sm transition"
                                                                >
                                                                    <div className="flex items-start gap-3">
                                                                        <div
                                                                            className={cn(
                                                                                "mt-1 h-2 w-2 rounded-full shrink-0",
                                                                                warning.is_danger
                                                                                    ? "bg-destructive"
                                                                                    : "bg-orange-500"
                                                                            )}
                                                                        />
                                                                        <p className="text-xs font-medium leading-relaxed text-muted-foreground">
                                                                            Anggaran{" "}
                                                                            <span className="text-foreground font-semibold">
                                                                                {warning.name}
                                                                            </span>{" "}
                                                                            {warning.is_danger
                                                                                ? "sudah melampaui limit"
                                                                                : "hampir habis"}{" "}
                                                                            ({warning.percent}%).
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center py-6">
                                                            <p className="text-xs italic text-muted-foreground">
                                                                Semua anggaran kamu masih aman.
                                                            </p>
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        );
                                    default:
                                        return null;
                                }
                            })}
                        </div>
                    )}
                </div>


            </div>
        </AppLayout>
    );
}
import React from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import SummaryCards from './components/summary-cards';
import CashflowChart from './components/cashflow-chart';
import CategoryDistribution from './components/category-distribution';
import AccountDistribution from './components/account-distribution';
import TopTransactions from './components/top-transactions';
import AdditionalStats from './components/additional-stats';
import BudgetPerformance from './components/budget-performance';
import TimeDistribution from './components/time-distribution';
import Insights from './components/insights';
import SavingsProgress from './components/savings-progress';
import SpendingHeatmap from './components/spending-heatmap';
import Heading from '@/components/heading';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart3, CreditCard, Settings2, ChevronUp, ChevronDown, GripVertical, Target, PiggyBank, Scale, Printer } from 'lucide-react';
import SubscriptionSummaryTable from '@/components/subscription-summary-table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import SubscriptionSnapshot from './components/subscription-snapshot';
import { useState, useEffect } from 'react';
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
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AnalyticProps {
    filters: {
        month: number;
        year: number;
    };
    summary: {
        income: number;
        expense: number;
        cashflow: number;
        savings_rate: number;
        income_diff: number;
        expense_diff: number;
    };
    cashflow_trend: any[];
    category_distribution: any[];
    account_distribution: {
        name: string;
        value: number;
        balance: number;
        fill: string;
    }[];
    time_distribution: {
        name: string;
        value: number;
    }[];
    savings: {
        name: string;
        target: number;
        current: number;
        percent: number;
    }[];
    top_transactions: any[];
    additional_stats: any;
    budgets: {
        list: any[];
        summary: {
            safe: number;
            warning: number;
            danger: number;
        };
    };
    subscriptions: {
        list: any[];
        total_monthly: number;
    };
    insights: any[];
    debt_summary: {
        total_debt: number;
        total_receivable: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Laporan Keuangan',
        href: '/analytic',
    },
];

const months = [
    { value: 1, label: 'Januari' },
    { value: 2, label: 'Februari' },
    { value: 3, label: 'Maret' },
    { value: 4, label: 'April' },
    { value: 5, label: 'Mei' },
    { value: 6, label: 'Juni' },
    { value: 7, label: 'Juli' },
    { value: 8, label: 'Agustus' },
    { value: 9, label: 'September' },
    { value: 10, label: 'Oktober' },
    { value: 11, label: 'November' },
    { value: 12, label: 'Desember' },
];

const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

interface WidgetItem {
    id: string;
    label: string;
    visible: boolean;
}

const DEFAULT_WIDGETS: WidgetItem[] = [
    { id: 'summary', label: 'Ringkasan Utama', visible: true },
    { id: 'quick_stats', label: 'Hutang & Piutang', visible: true },
    { id: 'charts', label: 'Grafik Tren & Anggaran', visible: true },
    { id: 'distribution', label: 'Distribusi & Aset', visible: true },
    { id: 'patterns', label: 'Pola Waktu & Heatmap', visible: true },
    { id: 'savings_transactions', label: 'Tabungan & Transaksi', visible: true },
    { id: 'subscriptions', label: 'Analisis Langganan', visible: true },
];

export default function AnalyticIndex({
    filters,
    summary,
    cashflow_trend,
    category_distribution,
    account_distribution,
    time_distribution,
    savings,
    top_transactions,
    additional_stats,
    budgets,
    subscriptions,
    insights,
    debt_summary
}: AnalyticProps) {
    const [widgets, setWidgets] = useState<WidgetItem[]>(DEFAULT_WIDGETS);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem('analytic_widgets_v4');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                const validParsed = parsed.filter((p: any) => DEFAULT_WIDGETS.some(d => d.id === p.id));
                const merged = validParsed.map((p: any) => {
                    const def = DEFAULT_WIDGETS.find(d => d.id === p.id);
                    return { ...def, ...p };
                });
                
                DEFAULT_WIDGETS.forEach(def => {
                    if (!merged.some((m: any) => m.id === def.id)) {
                        merged.push(def);
                    }
                });
                
                setWidgets(merged);
            } catch (e) {
                console.error("Failed to load analytic settings", e);
                setWidgets(DEFAULT_WIDGETS);
            }
        } else {
            setWidgets(DEFAULT_WIDGETS);
        }
        setIsLoaded(true);
    }, []);

    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem('analytic_widgets_v4', JSON.stringify(widgets));
        }
    }, [widgets, isLoaded]);

    const handleFilterChange = (key: string, value: string) => {
        router.get('/analytic', {
            ...filters,
            [key]: value
        }, {
            preserveState: true,
            replace: true
        });
    };

    const toggleVisibility = (id: string) => {
        setWidgets(prev => prev.map(w => w.id === id ? { ...w, visible: !w.visible } : w));
    };

    const moveWidget = (id: string, direction: 'up' | 'down') => {
        setWidgets(prev => {
            const list = [...prev];
            const idx = list.findIndex(w => w.id === id);
            const newIdx = direction === 'up' ? idx - 1 : idx + 1;
            if (newIdx < 0 || newIdx >= list.length) return prev;
            [list[idx], list[newIdx]] = [list[newIdx], list[idx]];
            return list;
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Laporan Keuangan" />

            <style>{`
                @media print {
                    .no-print {
                        display: none !important;
                    }
                    .print-only {
                        display: block !important;
                    }
                    body {
                        background: white !important;
                        padding: 0 !important;
                        margin: 0 !important;
                    }
                    .main-content {
                        padding: 0 !important;
                        margin: 0 !important;
                    }
                    .card {
                        border: 1px solid #eee !important;
                        box-shadow: none !important;
                        break-inside: avoid;
                    }
                    .grid {
                        display: block !important;
                    }
                    .grid > div {
                        margin-bottom: 20px !important;
                        width: 100% !important;
                    }
                }
            `}</style>

            <div className="flex flex-col gap-6 bg-background p-4 sm:p-6 lg:p-8 main-content">
                {/* HEADER */}
                <div className="flex flex-col gap-6 no-print">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-0.5">
                            <h2 className="text-xl font-semibold tracking-tight">
                                Laporan Keuangan
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                {months.find(m => m.value === filters.month)?.label} {filters.year} — Ringkasan performa keuangan kamu.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Select
                                value={filters.month.toString()}
                                onValueChange={(v) => handleFilterChange('month', v)}
                            >
                                <SelectTrigger className="w-[130px] bg-card border-none shadow-sm ring-1 ring-border/50">
                                    <SelectValue placeholder="Bulan" />
                                </SelectTrigger>
                                <SelectContent>
                                    {months.map((m) => (
                                        <SelectItem key={m.value} value={m.value.toString()}>
                                            {m.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={filters.year.toString()}
                                onValueChange={(v) => handleFilterChange('year', v)}
                            >
                                <SelectTrigger className="w-[100px] bg-card border-none shadow-sm ring-1 ring-border/50">
                                    <SelectValue placeholder="Tahun" />
                                </SelectTrigger>
                                <SelectContent>
                                    {years.map((y) => (
                                        <SelectItem key={y} value={y.toString()}>
                                            {y}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Button
                                variant="default"
                                onClick={() =>
                                    window.open(
                                        route('analytic.print', { month: filters.month, year: filters.year }),
                                        '_blank'
                                    )
                                }
                                className="h-9 gap-2 rounded-md bg-foreground font-bold text-background shadow-sm hover:bg-foreground/90 transition-all active:scale-95"
                            >
                                <Printer className="h-4 w-4" />
                                Cetak Laporan
                            </Button>

                            <Sheet>
                                <SheetTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="h-9 gap-2 rounded-md border-primary/10 bg-primary/10 font-black text-primary hover:bg-primary/20 transition-all active:scale-95"
                                    >
                                        <Settings2 className="h-4 w-4" />
                                        Atur Widget
                                    </Button>
                                </SheetTrigger>
                                <SheetContent className="flex flex-col border-l border-border p-0 sm:max-w-md">
                                    <SheetHeader className="border-b bg-muted/50 p-6">
                                        <div className="flex items-center gap-2">
                                            <div className="rounded-xl bg-primary/20 p-2">
                                                <Settings2 className="h-5 w-5 text-primary" />
                                            </div>
                                            <div>
                                                <SheetTitle className="text-md font-black tracking-tight text-foreground">Kustomisasi Analitik</SheetTitle>
                                                <SheetDescription className="text-xs font-medium text-muted-foreground">
                                                    Atur tampilan kartu dan urutan informasi sesuai keinginanmu.
                                                </SheetDescription>
                                            </div>
                                        </div>
                                    </SheetHeader>

                                    <div className="flex-1 space-y-4 overflow-y-auto p-4 scrollbar-hide">
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-3">
                                                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Daftar Widget</h3>
                                                <Separator className="flex-1 opacity-50" />
                                            </div>

                                            <div className="space-y-3">
                                                {widgets.map((widget, index) => (
                                                    <div
                                                        key={widget.id}
                                                        className={cn(
                                                            "group flex items-center justify-between gap-4 rounded-2xl border bg-card p-2 transition-all hover:shadow-sm",
                                                            !widget.visible ? "border-border bg-muted/50 opacity-60" : "border-border"
                                                        )}
                                                    >
                                                        <div className="flex items-center gap-2.5">
                                                            <div className="flex flex-col gap-1">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-5 w-5 rounded-md hover:bg-muted"
                                                                    disabled={index === 0}
                                                                    onClick={() => moveWidget(widget.id, 'up')}
                                                                >
                                                                    <ChevronUp className="h-3 w-3" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-5 w-5 rounded-md hover:bg-muted"
                                                                    disabled={index === widgets.length - 1}
                                                                    onClick={() => moveWidget(widget.id, 'down')}
                                                                >
                                                                    <ChevronDown className="h-3 w-3" />
                                                                </Button>
                                                            </div>
                                                            <div className="flex flex-col gap-0.5">
                                                                <span className="text-[13px] font-bold text-foreground">{widget.label}</span>
                                                                {!widget.visible && (
                                                                    <span className="text-[10px] font-black uppercase text-destructive">Disembunyikan</span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <Switch
                                                            checked={widget.visible}
                                                            onCheckedChange={() => toggleVisibility(widget.id)}
                                                            className="data-[state=checked]:bg-primary"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between border-t bg-muted/50 p-6">
                                        <p className="flex items-start gap-2 text-[10px] font-medium leading-relaxed text-muted-foreground max-w-[200px]">
                                            <GripVertical className="mt-0.5 h-3 w-3 shrink-0" />
                                            <span>Pengaturan disimpan otomatis dan hanya berlaku pada peramban ini.</span>
                                        </p>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setWidgets(DEFAULT_WIDGETS)}
                                            className="h-8 text-xs font-bold"
                                        >
                                            Reset Default
                                        </Button>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex bg-muted/80 p-1 h-11 rounded-md w-full sm:w-auto overflow-x-auto">
                            <button
                                onClick={() => router.get('/analytic')}
                                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-all bg-card text-foreground shadow-sm"
                            >
                                Ringkasan
                            </button>
                            <button
                                onClick={() => router.get('/analytic/budget-achievements')}
                                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-all text-muted-foreground hover:text-foreground hover:bg-background/50"
                            >
                                Anggaran
                            </button>
                            <button
                                onClick={() => router.get('/analytic/savings')}
                                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-all text-muted-foreground hover:text-foreground hover:bg-background/50"
                            >
                                Tabungan
                            </button>
                            <button
                                onClick={() => router.get('/analytic/debt')}
                                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-all text-muted-foreground hover:text-foreground hover:bg-background/50"
                            >
                                Hutang
                            </button>
                            <button
                                onClick={() => router.get('/analytic/subscriptions')}
                                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-all text-muted-foreground hover:text-foreground hover:bg-background/50"
                            >
                                Langganan
                            </button>
                        </div>
                    </div>
                </div>

                {/* WIDGETS */}
                {widgets.map((widget: WidgetItem) => {
                    if (!widget.visible) return null;

                    switch (widget.id) {
                        case 'summary':
                            return <SummaryCards key={widget.id} data={summary} />;

                        case 'charts':
                            return (
                                <div key={widget.id} className="grid gap-6 xl:grid-cols-3">
                                    <div className="xl:col-span-2">
                                        <CashflowChart data={cashflow_trend} />
                                    </div>
                                    <div>
                                        <BudgetPerformance budgets={budgets} />
                                    </div>
                                </div>
                            );

                        case 'quick_stats':
                            return (
                                <div key={widget.id} className="grid gap-6 sm:grid-cols-2">
                                    <Card className="rounded-2xl border bg-card shadow-sm ring-1 ring-border/50">
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-sm font-bold flex items-center gap-2">
                                                <Scale className="h-4 w-4 text-destructive" /> Total Hutang
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-black text-destructive">
                                                Rp {new Intl.NumberFormat('id-ID').format(debt_summary.total_debt)}
                                            </div>
                                            <p className="text-[10px] text-muted-foreground mt-1 font-medium italic">Kewajiban yang harus kamu bayar</p>
                                        </CardContent>
                                    </Card>
                                    <Card className="rounded-2xl border bg-card shadow-sm ring-1 ring-border/50">
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-sm font-bold flex items-center gap-2">
                                                <ChevronDown className="h-4 w-4 text-green-500" /> Total Piutang
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-black text-green-500">
                                                Rp {new Intl.NumberFormat('id-ID').format(debt_summary.total_receivable)}
                                            </div>
                                            <p className="text-[10px] text-muted-foreground mt-1 font-medium italic">Uang yang akan kamu terima</p>
                                        </CardContent>
                                    </Card>
                                </div>
                            );

                        case 'distribution':
                            return (
                                <div key={widget.id} className="grid gap-6 lg:grid-cols-5">
                                    <div className="lg:col-span-3">
                                        <CategoryDistribution data={category_distribution} />
                                    </div>
                                    <div className="lg:col-span-2">
                                        <AccountDistribution data={account_distribution} />
                                    </div>
                                </div>
                            );

                        case 'savings_transactions':
                            return (
                                <div key={widget.id} className="grid gap-6 xl:grid-cols-2">
                                    <div className="h-full">
                                        <TopTransactions transactions={top_transactions} />
                                    </div>
                                    <div className="h-full">
                                        <SavingsProgress savings={savings} />
                                    </div>
                                </div>
                            );

                        case 'patterns':
                            return (
                                <div key={widget.id} className="grid gap-6 lg:grid-cols-2">
                                    <SpendingHeatmap
                                        month={filters.month}
                                        year={filters.year}
                                        transactions={additional_stats.daily_spend}
                                    />
                                    <TimeDistribution data={time_distribution} />
                                </div>
                            );



                        case 'subscriptions':
                            return (
                                <div key={widget.id} className="grid gap-6 xl:grid-cols-5">
                                    <div className="xl:col-span-3">
                                        <Card className="rounded-2xl border bg-card shadow-sm ring-1 ring-border/50 transition-shadow hover:shadow-md h-full">
                                            <CardHeader className="pb-4">
                                                <CardTitle className="font-bold text-foreground">Analisis Langganan</CardTitle>
                                                <CardDescription className="text-xs font-medium text-muted-foreground">Daftar beban rutin dan estimasi dampak bulanan</CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <SubscriptionSummaryTable
                                                    subscriptions={subscriptions.list}
                                                    title=""
                                                    showCycle={true}
                                                    showMonthlyImpact={true}
                                                    showAccount={true}
                                                />
                                            </CardContent>
                                        </Card>
                                    </div>
                                    <div className="xl:col-span-2">
                                        <SubscriptionSnapshot subscriptions={subscriptions} />
                                    </div>
                                </div>
                            );

                        default:
                            return null;
                    }
                })}
            </div>
        </AppLayout>
    );
}
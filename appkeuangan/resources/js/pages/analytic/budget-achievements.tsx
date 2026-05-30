import React from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import BudgetDetailedContent from './components/budget-detailed-content';

interface BudgetAchievementsProps {
    filters: {
        month: number;
        year: number;
    };
    time_percent: number;
    overall: {
        limit: number;
        used: number;
        percent: number;
    };
    budgets: any[];
    historical: any[];
}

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

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Analitik Keuangan',
        href: '/analytic',
    },
    {
        title: 'Capaian Anggaran',
        href: '/analytic/budget-achievements',
    },
];

export default function BudgetAchievements({
    filters,
    time_percent,
    overall,
    budgets,
    historical
}: BudgetAchievementsProps) {

    const handleFilterChange = (key: string, value: string) => {
        router.get('/analytic/budget-achievements', {
            ...filters,
            [key]: value
        }, {
            preserveState: true,
            replace: true
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Capaian Anggaran" />

            <div className="flex flex-col gap-6 bg-background p-4 sm:p-6 lg:p-8">
                {/* HEADER */}
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-0.5">
                            <h2 className="text-xl font-semibold tracking-tight">
                                Capaian Anggaran
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Analisis mendalam performa pengeluaran dibanding limit anggaran kamu.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Select
                                value={filters.month.toString()}
                                onValueChange={(v) => handleFilterChange('month', v)}
                            >
                                <SelectTrigger className="w-[150px] bg-card border-none shadow-sm ring-1 ring-border/50">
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
                                <SelectTrigger className="w-[120px] bg-card border-none shadow-sm ring-1 ring-border/50">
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
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex bg-muted/80 p-1 h-11 rounded-md w-full sm:w-auto overflow-x-auto">
                            <button
                                onClick={() => router.get('/analytic')}
                                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-all text-muted-foreground hover:text-foreground hover:bg-background/50"
                            >
                                Ringkasan
                            </button>
                            <button
                                onClick={() => router.get('/analytic/budget-achievements')}
                                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-all bg-card text-foreground shadow-sm"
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

                <div className="mt-2">
                    <BudgetDetailedContent
                        overall={overall}
                        time_percent={time_percent}
                        budgets={budgets}
                        historical={historical}
                    />
                </div>
            </div>
        </AppLayout>
    );
}

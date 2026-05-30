import React from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import DebtDetailedContent from './components/debt-detailed-content';

interface DebtProps {
    debts: any[];
    receivables: any[];
    summary: {
        total_debt: number;
        total_receivable: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Analitik Keuangan',
        href: '/analytic',
    },
    {
        title: 'Analisis Hutang',
        href: '/analytic/debt',
    },
];

export default function DebtAnalytic({
    debts,
    receivables,
    summary
}: DebtProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Analisis Hutang & Piutang" />

            <div className="flex flex-col gap-6 bg-background p-4 sm:p-6 lg:p-8">
                {/* HEADER */}
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-0.5">
                            <h2 className="text-xl font-semibold tracking-tight">
                                Analisis Hutang & Piutang
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Tinjau kewajiban dan tagihan kamu untuk menjaga rasio keuangan tetap sehat.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex bg-muted/80 p-1 h-11 rounded-md w-full sm:w-auto overflow-x-auto ml-1">
                            <button
                                onClick={() => router.get('/analytic')}
                                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-all text-muted-foreground hover:text-foreground hover:bg-background/50"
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
                                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-all bg-card text-foreground shadow-sm"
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

                <DebtDetailedContent
                    debts={debts}
                    receivables={receivables}
                    summary={summary}
                />
            </div>
        </AppLayout>
    );
}

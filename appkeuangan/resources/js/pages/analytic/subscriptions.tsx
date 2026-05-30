import React from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import SubscriptionsDetailedContent from './components/subscriptions-detailed-content';

interface SubscriptionsProps {
    subscriptions: any[];
    distribution: any[];
    total_monthly: number;
    total_annual: number;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Analitik Keuangan',
        href: '/analytic',
    },
    {
        title: 'Analisis Langganan',
        href: '/analytic/subscriptions',
    },
];

export default function SubscriptionsAnalytic({
    subscriptions,
    distribution,
    total_monthly,
    total_annual
}: SubscriptionsProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Analisis Langganan" />

            <div className="flex flex-col gap-6 bg-background p-4 sm:p-6 lg:p-8">
                {/* HEADER */}
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-0.5">
                            <h2 className="text-xl font-semibold tracking-tight">
                                Analisis Langganan
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Pahami beban rutin bulanan kamu dan identifikasi potensi optimasi pengeluaran.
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
                                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-all text-muted-foreground hover:text-foreground hover:bg-background/50"
                            >
                                Hutang
                            </button>
                            <button
                                onClick={() => router.get('/analytic/subscriptions')}
                                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-all bg-card text-foreground shadow-sm"
                            >
                                Langganan
                            </button>
                        </div>
                    </div>
                </div>

                <SubscriptionsDetailedContent
                    subscriptions={subscriptions}
                    distribution={distribution}
                    total_monthly={total_monthly}
                    total_annual={total_annual}
                />
            </div>
        </AppLayout>
    );
}

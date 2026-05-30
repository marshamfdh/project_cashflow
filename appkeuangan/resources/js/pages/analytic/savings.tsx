import React from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import SavingsDetailedContent from './components/savings-detailed-content';

interface SavingsProps {
    savings: any[];
    historical: any[];
    total_target: number;
    total_current: number;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Analitik Keuangan',
        href: '/analytic',
    },
    {
        title: 'Analisis Tabungan',
        href: '/analytic/savings',
    },
];

export default function SavingsAnalytic({
    savings,
    historical,
    total_target,
    total_current
}: SavingsProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Analisis Tabungan" />

            <div className="flex flex-col gap-6 bg-background p-4 sm:p-6 lg:p-8">
                {/* HEADER */}
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-0.5">
                            <h2 className="text-xl font-semibold tracking-tight">
                                Analisis Tabungan
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Pantau progres target tabungan dan histori kontribusi finansial kamu.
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
                                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-all bg-card text-foreground shadow-sm"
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

                <SavingsDetailedContent
                    savings={savings}
                    historical={historical}
                    total_target={total_target}
                    total_current={total_current}
                />
            </div>
        </AppLayout>
    );
}

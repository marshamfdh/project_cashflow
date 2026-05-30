import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { CreditCard, CalendarClock, DollarSign, Activity } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface SummaryCardsProps {
    subscriptions: any[];
}

function StatCard({
    title,
    value,
    icon,
    helper,
}: {
    title: string;
    value: React.ReactNode;
    icon: React.ReactNode;
    helper?: string;
}) {
    return (
        <Card className="border shadow-sm">
            <CardContent className="flex items-center justify-between p-5">
                <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{title}</p>
                    <p className="text-xl font-bold tracking-tight">{value}</p>
                    {helper && (
                        <p className="text-xs text-muted-foreground">{helper}</p>
                    )}
                </div>
                <div className="rounded-2xl bg-muted p-3">{icon}</div>
            </CardContent>
        </Card>
    );
}

export default function SummaryCards({ subscriptions }: SummaryCardsProps) {
    const activeSubscriptions = subscriptions.filter(s => s.is_active);

    const totalMonthlyCost = activeSubscriptions.reduce((acc, sub) => {
        const amount = parseFloat(sub.amount);
        if (sub.billing_cycle?.code === 'YEARLY') {
            return acc + (amount / 12);
        }
        return acc + amount;
    }, 0);

    const upcomingDuesCount = activeSubscriptions.filter(sub => {
        const today = new Date();
        const nextDate = new Date(sub.next_billing_date);
        const diffTime = nextDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays >= 0 && diffDays <= 7;
    }).length;

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
                title="Biaya Bulanan"
                value={formatCurrency(totalMonthlyCost)}
                icon={<DollarSign className="h-5 w-5 text-primary" />}
                helper="Estimasi biaya per bulan"
            />
            <StatCard
                title="Jatuh Tempo"
                value={upcomingDuesCount}
                icon={<CalendarClock className="h-5 w-5 text-chart-2" />}
                helper="Dalam 7 hari ke depan"
            />
            <StatCard
                title="Langganan Aktif"
                value={activeSubscriptions.length}
                icon={<Activity className="h-5 w-5 text-primary" />}
                helper={`Dari total ${subscriptions.length} langganan`}
            />
            <StatCard
                title="Akun Pembayaran"
                value={new Set(subscriptions.map(s => s.financial_account_id)).size}
                icon={<CreditCard className="h-5 w-5 text-chart-1" />}
                helper="Sumber dana terhubung"
            />
        </div>
    );
}

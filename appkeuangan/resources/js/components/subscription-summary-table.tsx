import React from 'react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';
import { Calendar, CreditCard, Clock } from 'lucide-react';

interface Subscription {
    id: number;
    name: string;
    amount: number;
    next_billing_date: string;
    cycle?: string;
    account?: string;
    category?: string;
    monthly_impact?: number;
}

interface SubscriptionSummaryTableProps {
    subscriptions: Subscription[];
    title?: string;
    description?: string;
    showAccount?: boolean;
    showCycle?: boolean;
    showMonthlyImpact?: boolean;
    className?: string;
}

export default function SubscriptionSummaryTable({
    subscriptions,
    title = "Langganan",
    description,
    showAccount = false,
    showCycle = true,
    showMonthlyImpact = false,
    className
}: SubscriptionSummaryTableProps) {
    if (subscriptions.length === 0) {
        return (
            <div className={cn("flex flex-col items-center justify-center py-8 text-center", className)}>
                <div className="rounded-full bg-muted p-3 dark:bg-card mb-3">
                    <Clock className="h-6 w-6 text-slate-300" />
                </div>
                    <p className="text-[11px] italic text-muted-foreground">Tidak ada langganan aktif</p>
            </div>
        );
    }

    return (
        <div className={cn("space-y-4", className)}>
            {title && (
                <div className="flex flex-col">
                    <h3 className="text-sm font-bold text-foreground dark:text-foreground">{title}</h3>
                    {description && <p className="text-[11px] font-medium text-muted-foreground">{description}</p>}
                </div>
            )}
            <div className="space-y-2">
                {subscriptions.map((sub) => (
                    <div
                        key={sub.id}
                        className="group flex items-center justify-between rounded-xl border border-border bg-card p-3 transition-all hover:border-border hover:shadow-sm dark:border-border dark:bg-card"
                    >
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500 dark:bg-indigo-900/30 dark:text-indigo-400 transition-transform group-hover:scale-95">
                                <Calendar className="h-4 w-4" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-foreground dark:text-foreground truncate max-w-[120px] sm:max-w-none">
                                    {sub.name}
                                </span>
                                <div className="flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground">
                                    <span>{sub.next_billing_date}</span>
                                    {showCycle && sub.cycle && (
                                        <>
                                            <span className="h-1 w-1 rounded-full bg-slate-200" />
                                            <span className="text-indigo-400">{sub.cycle}</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-sm font-black text-foreground dark:text-foreground">
                                {formatCurrency(sub.amount)}
                            </span>
                            {showAccount && sub.account && (
                                <div className="flex items-center gap-1 text-[9px] font-bold text-muted-foreground">
                                    <CreditCard className="h-3 w-3" />
                                    <span>{sub.account}</span>
                                </div>
                            )}
                            {showMonthlyImpact && sub.monthly_impact && (
                                <span className="text-[9px] font-bold text-muted-foreground italic">
                                    ~ {formatCurrency(sub.monthly_impact)}/bln
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

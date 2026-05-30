import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';

interface Budget {
    category: string;
    limit: number;
    used: number;
    percent: number;
}

interface BudgetPerformanceProps {
    budgets: {
        list: Budget[];
        summary: {
            safe: number;
            warning: number;
            danger: number;
        };
    };
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function BudgetPerformance({ budgets }: BudgetPerformanceProps) {
    const { list, summary } = budgets;

    return (
        <Link href="/anggaran" className="block h-full">
            <Card className="rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md cursor-pointer h-full">
                <CardHeader>
                    <CardTitle className="font-bold text-foreground">Capaian Anggaran</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-5">
                        {list.length > 0 ? (
                            list.map((budget, index) => (
                                <div key={index} className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-foreground">{budget.category}</span>
                                        <span className={cn(
                                            "font-black",
                                            budget.percent > 100 ? "text-destructive" : (budget.percent > 80 ? "text-chart-2" : "text-primary")
                                        )}>
                                            {budget.percent}%
                                        </span>
                                    </div>
                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                        <div
                                            className={cn(
                                                "h-full transition-all duration-1000",
                                                budget.percent > 100 ? "bg-destructive" : (budget.percent > 80 ? "bg-chart-2" : "bg-primary")
                                            )}
                                            style={{ width: `${Math.min(budget.percent, 100)}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-[10px] font-semibold text-muted-foreground">
                                        <span>{formatCurrency(budget.used)}</span>
                                        <span>{formatCurrency(budget.limit)}</span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-6">
                                <p className="text-[11px] text-muted-foreground italic">Belum ada anggaran periode ini.</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}

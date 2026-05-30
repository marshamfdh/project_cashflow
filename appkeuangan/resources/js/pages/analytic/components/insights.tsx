import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, ArrowRight } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Link } from '@inertiajs/react';

interface Insight {
    type: 'positive' | 'negative' | 'neutral';
    message: string;
}

interface InsightsProps {
    insights: Insight[];
}

export default function Insights({ insights }: InsightsProps) {
    return (
        <Link href="/transaksi" className="block h-full">
            <Card className="rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md cursor-pointer h-full">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <div className="flex items-center gap-2">
                        <div className="rounded-lg bg-primary/10 p-1.5">
                            <Sparkles className="h-3.5 w-3.5 text-primary" />
                        </div>
                        <CardTitle className="text-sm font-bold text-foreground">Insight Keuangan</CardTitle>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/50" />
                </CardHeader>
                <CardContent className="px-3 pb-3">
                    <ScrollArea className="h-[75px] pr-2">
                        {insights.length > 0 ? (
                            <div className="space-y-2">
                                {insights.map((insight, index) => (
                                    <div key={index} className="rounded-xl bg-muted/50 p-2.5 transition-colors group-hover:bg-card border border-transparent group-hover:border-border">
                                        <div className="flex gap-2">
                                            <div className="h-1.5 w-1.5 rounded-full mt-1.5 shrink-0 bg-primary" />
                                            <p className="text-[11px] font-bold leading-relaxed text-muted-foreground">
                                                {insight.message}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex h-full items-center justify-center py-4">
                                <p className="text-[10px] italic text-muted-foreground">Menghitung insight...</p>
                            </div>
                        )}
                    </ScrollArea>
                </CardContent>
            </Card>
        </Link>
    );
}

import { Card, CardContent } from '@/components/ui/card';
import { Debt } from '@/types/debts';

const formatRupiah = (value: number) =>
    `Rp ${Number(value).toLocaleString('id-ID')}`;

export function DebtSummaryCard({ debts }: { debts: Debt[] }) {
    const totalHutang = debts
        .filter((d) => d.debt_type?.label === 'Hutang')
        .reduce((a, b) => a + Number(b.total_amount), 0);

    const totalPiutang = debts
        .filter((d) => d.debt_type?.label === 'Piutang')
        .reduce((a, b) => a + Number(b.total_amount), 0);

    return (
        <Card>
            <CardContent className="grid grid-cols-2 gap-4 p-6">
                <div>
                    <p className="text-sm text-muted-foreground">
                        Total Hutang
                    </p>
                    <p className="text-xl font-bold text-destructive">
                        {formatRupiah(totalHutang)}
                    </p>
                </div>

                <div>
                    <p className="text-sm text-muted-foreground">
                        Total Piutang
                    </p>
                    <p className="text-xl font-bold text-primary">
                        {formatRupiah(totalPiutang)}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}

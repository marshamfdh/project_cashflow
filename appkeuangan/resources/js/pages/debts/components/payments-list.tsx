import { DebtPayment } from '@/types/debts';

const formatRupiah = (value: number) =>
    `Rp ${Number(value).toLocaleString('id-ID')}`;

export function PaymentsList({ payments }: { payments: DebtPayment[] }) {
    return (
        <div className="space-y-2">
            {payments.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    Belum ada pembayaran
                </p>
            ) : (
                payments.map((p) => (
                    <div
                        key={p.id}
                        className="flex items-center justify-between border-b pb-2 text-sm"
                    >
                        <div>
                            <div className="font-medium">
                                {formatRupiah(p.payment_amount)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                                {new Date(p.payment_date).toLocaleDateString(
                                    'id-ID',
                                )}
                            </div>
                            {p.notes && (
                                <div className="mt-1 text-xs text-muted-foreground">
                                    {p.notes}
                                </div>
                            )}
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Account, Category, Transaction } from '../types';
import {
    getAccountNameById,
    getCategoryNameById,
    toLabelDate,
    formatTransactionAmount,
    getTransactionAmountClass,
} from '../utils';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: Transaction | null;
  accounts: Account[];
  categories: Category[];
};

function DetailItem({
  label,
  value,
  fullWidth = false,
}: {
  label: string;
  value: string;
  fullWidth?: boolean;
}) {
  return (
    <div className={fullWidth ? 'col-span-2 space-y-1' : 'space-y-1'}>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-foreground break-words">{value}</p>
    </div>
  );
}

export default function ViewTransactionModal({
  open,
  onOpenChange,
  transaction,
  accounts,
  categories,
}: Props) {
  if (!transaction) return null;

  const txTypeCode =
    (transaction as any).transaction_type?.code || transaction.transaction_type_code;

  const isTransfer =
    txTypeCode === 'TRANSFER' || !!transaction.to_financial_account_id;

  const accountText = isTransfer
    ? `${getAccountNameById(accounts, transaction.financial_account_id)} → ${getAccountNameById(
      accounts,
      transaction.to_financial_account_id
    )}`
    : getAccountNameById(accounts, transaction.financial_account_id);

  const categoryText = isTransfer
    ? 'Transfer'
    : getCategoryNameById(categories, transaction.financial_category_id);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-xl">
        <DialogHeader>
          <DialogTitle>Detail Transaksi</DialogTitle>
          <DialogDescription>
            Lihat informasi lengkap transaksi yang dipilih.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="rounded-xl border border-border bg-muted/50 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Nominal</p>
                <p className="text-xl font-bold text-foreground">
                  {formatTransactionAmount(transaction)}
                </p>
              </div>

              <Badge variant="secondary" className="rounded-full px-3 py-1">
                {transaction.status || 'Completed'}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-xl border border-border p-4">
            <DetailItem label="ID Transaksi" value={transaction.transaction_id || String(transaction.id)} />
            <DetailItem label="Tanggal" value={toLabelDate(transaction.transaction_date)} />
            <DetailItem
              label="Tipe"
              value={(transaction as any).transaction_type?.code || transaction.transaction_type_code || '-'}
            />
            <DetailItem label="Kategori" value={categoryText} />
            <DetailItem label="Akun" value={accountText} fullWidth />
            {transaction.reference && (
              <DetailItem label="Referensi" value={transaction.reference} fullWidth />
            )}
          </div>

          <div className="rounded-xl border border-border p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Deskripsi</p>
            <p className="text-sm text-foreground break-words">
              {transaction.description || '-'}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
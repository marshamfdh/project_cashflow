import { Account, Category, RangeFilter, SortOption, Transaction, TxCode } from './types';
import { formatCurrency } from '@/lib/utils';

export function parseDate(d: string) {
    const dt = new Date(d);
    return Number.isNaN(dt.getTime()) ? new Date() : dt;
}

export function startOfMonth(date: Date) {
    const d = new Date(date);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
}

export function getTransactionTypeCode(transaction: Transaction) {
    return (transaction as any).transaction_type?.code || transaction.transaction_type_code;
}

export function isTransferTransaction(transaction: Transaction) {
    const typeCode = getTransactionTypeCode(transaction);
    return typeCode === 'TRANSFER' || !!transaction.to_financial_account_id;
}

export function isSenderTransfer(transaction: Transaction) {
    if (!isTransferTransaction(transaction)) return false;

    // Untuk data lama yang tidak punya ID/Referensi otomatis atau format baru,
    // kita anggap sebagai 'sender' agar tetap terhitung satu kali di rangkuman.
    if (!transaction.reference || !transaction.transaction_id) return true;

    const trxParts = transaction.transaction_id.split('-');
    if (trxParts.length < 2) return true;

    const currentNumber = Number(trxParts[1]);
    const ref = transaction.reference.replace('TRX ', '').trim();
    const refParts = ref.split('-').map((n) => Number(n.trim()));

    // Jika format referensi tidak sesuai, anggap pengirim agar data tetap tampil
    if (refParts.length < 2 || refParts.some(Number.isNaN)) return true;

    const senderNumber = Math.min(...refParts);

    return currentNumber === senderNumber;
}

export function isReceiverTransfer(transaction: Transaction) {
    return isTransferTransaction(transaction) && !isSenderTransfer(transaction);
}

export function formatTransactionAmount(transaction: Transaction) {
    const amount = Number(transaction.amount) || 0;
    const typeCode = getTransactionTypeCode(transaction);

    if (isTransferTransaction(transaction)) {
        return isSenderTransfer(transaction)
            ? `(${formatCurrency(amount)})`
            : formatCurrency(amount);
    }

    if (typeCode === 'EXPENSE') {
        return `(${formatCurrency(amount)})`;
    }

    return formatCurrency(amount);
}

export function getTransactionAmountClass(transaction: Transaction) {
    const typeCode = getTransactionTypeCode(transaction);

    // TRANSFER → selalu hitam
    if (isTransferTransaction(transaction)) {
        return 'text-foreground'; // atau 'text-black'
    }

    // EXPENSE → merah
    if (typeCode === 'EXPENSE') {
        return 'text-red-600';
    }

    // INCOME → hijau
    if (typeCode === 'INCOME') {
        return 'text-green-600';
    }

    return 'text-foreground';
}

export function sumByType(txs: Transaction[], code: TxCode) {
    return txs
        .filter((t) => {
            const typeCode = getTransactionTypeCode(t);
            if (typeCode !== code) return false;

            // Jika transfer, hanya hitung dari sisi pengirim agar total tidak double di dashboard
            if (typeCode === 'TRANSFER') {
                return isSenderTransfer(t);
            }

            return true;
        })
        .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
}

export function toLabelDate(yyyyMMdd: string) {
    const d = parseDate(yyyyMMdd);
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(d);
}

export function getAccountNameById(accounts: Account[], id?: number | string | null) {
    if (id === null || id === undefined) return '-';
    return accounts.find((a) => a.id == id)?.account_name ?? '-';
}

export function getCategoryNameById(categories: Category[], id?: number | string | null) {
    if (id === null || id === undefined) return '-';
    return categories.find((c) => c.id == id)?.category_name ?? '-';
}

export function filterTransactionsByRange(transactions: Transaction[], range: RangeFilter) {
    if (range === 'all') return transactions;

    const now = new Date();
    if (range === 'thisMonth') {
        const start = startOfMonth(now);
        return transactions.filter((t) => parseDate(t.transaction_date) >= start);
    }

    const start = new Date(now);
    if (range === '7d') start.setDate(now.getDate() - 7);
    if (range === '30d') start.setDate(now.getDate() - 30);
    start.setHours(0, 0, 0, 0);

    return transactions.filter((t) => parseDate(t.transaction_date) >= start);
}

export function sortTransactions(transactions: Transaction[], sortBy: SortOption) {
    const cloned = [...transactions];
    const { column, direction } = sortBy;

    return cloned.sort((a, b) => {
        let valA: any = a[column as keyof Transaction];
        let valB: any = b[column as keyof Transaction];

        if (column === 'transaction_date') {
            valA = parseDate(valA).getTime();
            valB = parseDate(valB).getTime();
        }

        if (column === 'amount') {
            valA = Number(valA) || 0;
            valB = Number(valB) || 0;
        }

        if (valA < valB) return direction === 'asc' ? -1 : 1;
        if (valA > valB) return direction === 'asc' ? 1 : -1;
        return 0;
    });
}

export function getFilteredCategories(
    categories: Category[],
    selectedType: 'expense' | 'income' | 'transfer',
    typeCodeMap: Record<string, number | undefined>
) {
    if (selectedType === 'transfer') return [];

    const targetTypeId = selectedType === 'expense' ? typeCodeMap.EXPENSE : typeCodeMap.INCOME;
    return categories.filter((cat) => cat.transaction_type_id === targetTypeId);
}
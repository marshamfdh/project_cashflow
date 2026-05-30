export type Account = {
    id: number;
    name?: string;
    account_name: string;
    account_type_id?: string | number;
    balance: number;
    color?: string;
    provider?: string;
};

export type Category = {
    id: number;
    category_name: string;
    transaction_type_id: number;
    user_account_id?: number | null;
    parameter_detail_id?: number | null;
    account?: Account;
    transaction_type?: TransactionType;
};

export type TransactionType = {
    id: number;
    code: 'INCOME' | 'EXPENSE' | 'TRANSFER' | string;
    label: string;
};

export type TxCode = 'INCOME' | 'EXPENSE' | 'TRANSFER';

export type TransactionStatus = 'Completed' | 'Pending' | 'Failed' | string;

export type Transaction = {
    id: number | string;
    transaction_type_code: TxCode;
    transaction_type_id?: number;
    amount: number;
    description?: string | null;
    transaction_date: string;
    financial_account_id?: number | null;
    from_financial_account_id?: number | null;
    to_financial_account_id?: number | null;
    financial_category_id?: number | null;
    transaction_id?: string;
    reference?: string;
    status?: TransactionStatus;
    created_at?: string;
    updated_at?: string;
};

export type RangeFilter = '7d' | '30d' | 'thisMonth' | 'all';
export type SortOption = {
    column: 'id' | 'description' | 'financial_category_id' | 'financial_account_id' | 'amount' | 'status' | 'transaction_date';
    direction: 'asc' | 'desc';
};
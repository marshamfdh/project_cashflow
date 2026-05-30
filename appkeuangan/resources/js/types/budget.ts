export interface TransactionType {
    id: number;
    code: string;
    label: string;
}

export interface FinancialCategory {
    id: number;
    user_id: number;
    category_name: string;
    transaction_type_id: number;
    transaction_type: TransactionType | null;
    created_by: number;
    updated_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

export interface Budget {
    id: number;
    user_id: number;
    financial_category_id: number;
    budget_amount: number;
    period_start: string;
    period_end: string;
    created_by: number;
    updated_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    used_amount?: number;
    remaining_amount?: number;
    usage_percentage?: number;
    status?: string;
    category: FinancialCategory;
}

export interface BudgetResponse {
    current_page: number;
    data: Budget[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
}

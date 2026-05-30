export interface Debt {
    id: number;
    user_id: number;
    debt_name: string;
    debt_type_id: number;
    total_amount: number;
    remaining_amount: number;
    start_date: string;
    due_date: string;
    created_at: string;
    updated_at: string | null;
    deleted_at: string | null;
    debt_type?: {
        id: number;
        label: string;
        code: string;
    };
}

export interface DebtType {
    id: number;
    label: string;
}
export interface DebtPayment {
    id: number;
    debt_id: number;
    payment_amount: number;
    payment_date: string;
    notes: string | null;
    created_at: string;
    updated_at: string | null;
    deleted_at: string | null;
}

export interface DebtResponse {
    data: Debt[];
    current_page: number;
    last_page: number;
    total: number;
    from: number;
    to: number;
    next_page_url: string | null;
    prev_page_url: string | null;
}

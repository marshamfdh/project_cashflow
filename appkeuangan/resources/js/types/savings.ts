export interface Savings {
    id: number;
    user_id: number;
    savings_name: string;
    target_amount: number;
    current_collected: number;
    start_date: string;
    end_date: string | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

export interface SavingsResponse {
    data: Savings[];
    current_page: number;
    last_page: number;
    total: number;
    from: number;
    to: number;
    next_page_url: string | null;
    prev_page_url: string | null;
}

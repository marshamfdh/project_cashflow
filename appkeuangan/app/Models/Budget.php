<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Transaction;

class Budget extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'user_id',
        'financial_category_id',
        'budget_amount',
        'period_start',
        'period_end',
        'created_by',
        'updated_by',
    ];

    protected $appends = [
        'used_amount',
        'remaining_amount',
        'usage_percentage',
        'status',
    ];

    /* =========================
     | RELATIONS
     ========================= */

    public function category()
    {
        return $this->belongsTo(FinancialCategory::class, 'financial_category_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Semua transaksi dalam kategori & periode budget
     */
    public function transactions()
    {
        return $this->hasMany(
            Transaction::class,
            'financial_category_id',
            'financial_category_id'
        );
    }

    /* =========================
     | ACCESSORS (AMAN TANPA TRANSAKSI)
     ========================= */

    public function getUsedAmountAttribute(): float
    {
        return $this->transactions()
            ->whereBetween('transaction_date', [$this->period_start, $this->period_end])
            ->whereHas('transactionType', function ($query) {
                $query->where('code', 'EXPENSE');
            })
            ->sum('amount') ?? 0;
    }

    public function getRemainingAmountAttribute(): float
    {
        return max(0, $this->budget_amount - $this->used_amount);
    }

    public function getUsagePercentageAttribute(): int
    {
        if ($this->budget_amount == 0) {
            return 0;
        }

        return min(
            round(($this->used_amount / $this->budget_amount) * 100),
            100
        );
    }

    public function getStatusAttribute(): string
    {
        if ($this->used_amount > $this->budget_amount) {
            return 'over';
        }

        if ($this->usage_percentage >= 80) {
            return 'warning';
        }

        return 'safe';
    }
}
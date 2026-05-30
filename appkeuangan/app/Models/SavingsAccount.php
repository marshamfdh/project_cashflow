<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SavingsAccount extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'savings_accounts';

    protected $fillable = [
        'savings_id',
        'financial_account_id',
    ];

    /**
     * Get the savings goal associated with this account link.
     */
    public function savings(): BelongsTo
    {
        return $this->belongsTo(Savings::class);
    }

    /**
     * Get the financial account linked.
     */
    public function financialAccount(): BelongsTo
    {
        return $this->belongsTo(UserAccount::class, 'financial_account_id');
    }
}

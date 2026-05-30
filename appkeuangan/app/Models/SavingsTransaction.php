<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SavingsTransaction extends Model
{
    protected $fillable = [
        'savings_id',
        'financial_account_id',
        'mutation_amount',
        'transaction_date',
        'notes',
        'created_by',
    ];

    public function savings()
    {
        return $this->belongsTo(Savings::class);
    }

    public function account()
    {
        return $this->belongsTo(UserAccount::class, 'financial_account_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class DebtPayment extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'debt_id',
        'payment_amount',
        'payment_date',
        'notes',
        'created_by',
        'updated_by',
    ];

    public function debt()
    {
        return $this->belongsTo(DebtReceivable::class, 'debt_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
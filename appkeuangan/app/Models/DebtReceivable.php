<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class DebtReceivable extends Model
{
    use SoftDeletes;

    protected $table = 'debts_receivables';

    protected $fillable = [
        'user_id',
        'debt_name',
        'debt_type_id',
        'total_amount',
        'remaining_amount',
        'start_date',
        'due_date',
        'created_by',
        'updated_by',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function debtType()
    {
        return $this->belongsTo(ParameterDetail::class, 'debt_type_id');
    }

    public function payments()
    {
        return $this->hasMany(DebtPayment::class, 'debt_id');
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
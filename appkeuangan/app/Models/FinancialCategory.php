<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class FinancialCategory extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'user_id',
        'user_account_id',
        'category_name',
        'transaction_type_id',
        'parameter_detail_id',
        'created_by',
        'updated_by'
    ];

    public function transactionType()
    {
        return $this->belongsTo(ParameterDetail::class, 'transaction_type_id');
    }

    public function budgets()
    {
        return $this->hasMany(Budget::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function account()
    {
        return $this->belongsTo(UserAccount::class, 'user_account_id');
    }
}

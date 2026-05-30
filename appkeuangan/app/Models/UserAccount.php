<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserAccount extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'users_accounts';

    protected $fillable = [
        'user_id',
        'account_type_id',
        'account_name',
        'provider',
        'account_number',
        'balance',
        'description',
        'color',
        'created_by',
        'updated_by',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

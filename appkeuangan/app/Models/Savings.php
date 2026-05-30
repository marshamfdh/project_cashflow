<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Savings extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'savings';

    protected $fillable = [
        'user_id',
        'savings_name',
        'target_amount',
        'current_collected',
        'start_date',
        'end_date',
    ];

    /**
     * Get the user that owns the savings goal.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the accounts linked to this savings goal.
     */
    public function accounts(): HasMany
    {
        return $this->hasMany(SavingsAccount::class, 'savings_id');
    }

    /**
     * Get the members of this savings goal.
     */
    public function members(): HasMany
    {
        return $this->hasMany(SavingsMember::class, 'savings_id');
    }
}

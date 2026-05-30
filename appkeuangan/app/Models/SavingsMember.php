<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SavingsMember extends Model
{
    use HasFactory;

    protected $table = 'savings_members';

    protected $fillable = [
        'savings_id',
        'user_id',
    ];

    /**
     * Get the savings goal this member belongs to.
     */
    public function savings(): BelongsTo
    {
        return $this->belongsTo(Savings::class);
    }

    /**
     * Get the user member.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

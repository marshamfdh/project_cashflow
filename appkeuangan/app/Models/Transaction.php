<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Transaction extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'user_id',
        'transaction_id',
        'reference',
        'financial_account_id',
        'to_financial_account_id',
        'financial_category_id',
        'transaction_type_id',
        'subscription_id',
        'amount',
        'description',
        'transaction_date',
        'created_by',
        'updated_by',
    ];

    protected static function booted()
    {
        static::creating(function ($transaction) {
            if (!$transaction->transaction_id) {
                $now = $transaction->transaction_date ? \Carbon\Carbon::parse($transaction->transaction_date) : now();
                $prefix = 'TRS ' . $now->format('Y-m') . '-';
                
                $lastTransaction = self::where('user_id', $transaction->user_id)
                    ->where('transaction_id', 'LIKE', $prefix . '%')
                    ->orderBy('transaction_id', 'desc')
                    ->first();

                $lastNumber = 0;
                if ($lastTransaction && $lastTransaction->transaction_id) {
                    $parts = explode('-', $lastTransaction->transaction_id);
                    $lastNumber = (int) end($parts);
                }

                $newNumber = $lastNumber + 1;
                $transaction->transaction_id = $prefix . str_pad($newNumber, 2, '0', STR_PAD_LEFT);
            }
        });

        static::deleting(function ($transaction) {
            if ($transaction->reference) {
                // Compatible with both "TRX XXX-XXX" and "TRS YYYY-MM (NN-NN)" formats
                $ref = $transaction->reference;
                $partnerFullId = null;

                if (str_contains($ref, 'TRX ')) {
                    // Old format: TRX 001-002
                    $refClean = str_replace('TRX ', '', $ref);
                    $parts = explode('-', $refClean);
                    if (count($parts) > 1) {
                        $myIdText = explode('-', $transaction->transaction_id)[1] ?? null;
                        if ($myIdText) {
                            $partnerIdText = $parts[0] == $myIdText ? $parts[1] : $parts[0];
                            $partnerFullId = 'TRX-' . $partnerIdText;
                        }
                    }
                } elseif (str_contains($ref, 'TRS ')) {
                    // New format: TRS 2026-04 (01-02)
                    preg_match('/TRS (\d{4}-\d{2}) \((\d+)-(\d+)\)/', $ref, $matches);
                    if (count($matches) === 4) {
                        $datePart = $matches[1];
                        $num1 = $matches[2];
                        $num2 = $matches[3];
                        
                        $myParts = explode('-', $transaction->transaction_id);
                        $myNum = end($myParts);
                        
                        $partnerNum = ($num1 == $myNum) ? $num2 : $num1;
                        $partnerFullId = "TRS {$datePart}-" . str_pad($partnerNum, 2, '0', STR_PAD_LEFT);
                    }
                }

                if ($partnerFullId) {
                    $partner = self::where('user_id', $transaction->user_id)
                        ->where('transaction_id', $partnerFullId)
                        ->first();

                    if ($partner && !$partner->trashed()) {
                        self::withoutEvents(function () use ($partner) {
                            $partner->delete();
                        });
                    }
                }
            }
        });
    }

    public $is_partner_deleting = false;

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function category()
    {
        return $this->belongsTo(FinancialCategory::class, 'financial_category_id');
    }

    public function account()
    {
        return $this->belongsTo(UserAccount::class, 'financial_account_id');
    }

    public function toAccount()
    {
        return $this->belongsTo(UserAccount::class, 'to_financial_account_id');
    }

    public function transactionType()
    {
        return $this->belongsTo(ParameterDetail::class, 'transaction_type_id');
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
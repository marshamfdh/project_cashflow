<?php

namespace App\Services;

use App\Models\Subscription;
use App\Models\Transaction;
use App\Models\UserAccount;
use App\Models\ParameterDetail;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class SubscriptionPaymentService
{
    /**
     * Process payment for a subscription.
     *
     * @param Subscription $subscription
     * @return bool
     * @throws \Exception
     */
    public function processPayment(Subscription $subscription): bool
    {
        if (!$subscription->is_active) {
            return false;
        }

        // 1. Idempotency Check: Prevent duplicate payment for the same subscription and period
        // Check if a transaction for this subscription already exists for the next_billing_date
        $exists = Transaction::where('subscription_id', $subscription->id)
            ->where('transaction_date', $subscription->next_billing_date)
            ->exists();

        if ($exists) {
            Log::info("Subscription payment for {$subscription->subscription_name} (Date: {$subscription->next_billing_date}) already exists. Skipping.");
            
            // Still update the next_billing_date to move forward if it was overdue but already paid
            if (Carbon::parse($subscription->next_billing_date)->isPast()) {
                $this->advanceBillingDate($subscription);
            }
            
            return false;
        }

        return DB::transaction(function () use ($subscription) {
            // 2. Get Expense Type ID
            $expenseType = ParameterDetail::whereHas('master', function ($query) {
                $query->where('name', 'TRANSACTION_TYPE');
            })->where('code', 'EXPENSE')->first();

            if (!$expenseType) {
                throw new \Exception("Transaction type 'EXPENSE' not found.");
            }

            // 3. Create Transaction
            Transaction::create([
                'user_id' => $subscription->user_id,
                'financial_account_id' => $subscription->financial_account_id,
                'financial_category_id' => $subscription->financial_category_id,
                'transaction_type_id' => $expenseType->id,
                'subscription_id' => $subscription->id,
                'amount' => $subscription->amount,
                'description' => "Pembayaran Langganan - " . $subscription->subscription_name,
                'transaction_date' => $subscription->next_billing_date ?? now()->toDateString(),
                'created_by' => $subscription->user_id,
            ]);

            // 4. Deduct Account Balance
            UserAccount::where('id', $subscription->financial_account_id)
                ->decrement('balance', $subscription->amount);

            // 5. Update Next Billing Date
            $this->advanceBillingDate($subscription);

            return true;
        });
    }

    /**
     * Advance the next billing date based on cycle.
     *
     * @param Subscription $subscription
     * @return void
     */
    protected function advanceBillingDate(Subscription $subscription)
    {
        $nextDate = Carbon::parse($subscription->next_billing_date);
        $cycleCode = $subscription->billingCycle->code;

        if ($cycleCode === 'MONTHLY') {
            $nextDate->addMonth();
        } elseif ($cycleCode === 'YEARLY') {
            $nextDate->addYear();
        }

        $subscription->update([
            'next_billing_date' => $nextDate->toDateString(),
            'updated_by' => $subscription->user_id,
        ]);
    }
}

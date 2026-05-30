<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class ProcessSubscriptions extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:process-subscriptions';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Process due subscriptions and create transactions';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $today = now()->format('Y-m-d');
        
        $subscriptions = \App\Models\Subscription::where('is_active', true)
            ->where('next_billing_date', '<=', $today)
            ->get();

        if ($subscriptions->isEmpty()) {
            $this->info('No due subscriptions to process.');
            return;
        }

        $expenseType = \App\Models\ParameterDetail::whereHas('master', function ($q) {
            $q->where('name', 'TRANSACTION_TYPE');
        })->where('code', 'EXPENSE')->first();

        if (!$expenseType) {
            $this->error('Expense transaction type not found in master data.');
            return;
        }

        foreach ($subscriptions as $subscription) {
            $this->info("Processing subscription: {$subscription->subscription_name}");

            \Illuminate\Support\Facades\DB::transaction(function () use ($subscription, $expenseType) {
                // Create Transaction
                \App\Models\Transaction::create([
                    'user_id' => $subscription->user_id,
                    'financial_account_id' => $subscription->financial_account_id,
                    'financial_category_id' => $subscription->financial_category_id,
                    'transaction_type_id' => $expenseType->id,
                    'amount' => $subscription->amount,
                    'description' => "Recurring subscription: {$subscription->subscription_name}",
                    'transaction_date' => $subscription->next_billing_date,
                    'created_by' => $subscription->user_id,
                ]);

                // Deduct from Account
                $account = $subscription->account;
                if ($account) {
                    $account->decrement('balance', $subscription->amount);
                }

                // Update Next Billing Date
                $nextDate = \Carbon\Carbon::parse($subscription->next_billing_date);
                $cycle = $subscription->billingCycle;

                if ($cycle->code === 'MONTHLY') {
                    $nextDate->addMonth();
                } elseif ($cycle->code === 'YEARLY') {
                    $nextDate->addYear();
                }

                $subscription->update([
                    'next_billing_date' => $nextDate->format('Y-m-d'),
                    'updated_by' => null, // Processed by system
                ]);
            });

            $this->info("Successfully processed {$subscription->subscription_name}");
        }

        $this->info('Finished processing all due subscriptions.');
    }
}

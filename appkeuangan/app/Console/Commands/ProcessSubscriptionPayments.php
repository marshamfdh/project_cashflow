<?php

namespace App\Console\Commands;

use App\Models\Subscription;
use App\Services\SubscriptionPaymentService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class ProcessSubscriptionPayments extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:process-subscription-payments';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Proses pembayaran langganan yang jatuh tempo hari ini atau terlewat.';

    protected $paymentService;

    public function __construct(SubscriptionPaymentService $paymentService)
    {
        parent::__construct();
        $this->paymentService = $paymentService;
    }

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info("Memulai pemrosesan pembayaran langganan...");

        // Ambil semua langganan aktif yang jatuh tempo hari ini atau sebelumnya
        $subscriptions = Subscription::where('is_active', 1)
            ->where('next_billing_date', '<=', today())
            ->get();

        if ($subscriptions->isEmpty()) {
            $this->info("Tidak ada langganan yang perlu diproses.");
            return;
        }

        $count = 0;
        foreach ($subscriptions as $subscription) {
            try {
                $this->paymentService->processPayment($subscription);
                $this->info("Berhasil memproses: {$subscription->subscription_name}");
                $count++;
            } catch (\Exception $e) {
                $this->error("Gagal memproses {$subscription->subscription_name}: " . $e->getMessage());
                Log::error("Subscription Payment Failed for {$subscription->id}: " . $e->getMessage());
            }
        }

        $this->info("Selesai. Total diproses: {$count}");
    }
}

<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\User;
use App\Models\UserAccount;
use App\Models\Transaction;
use App\Models\ParameterDetail;
use App\Mail\DailyReportMail;
use Illuminate\Support\Facades\Mail;
use Carbon\Carbon;

class SendDailyReport extends Command
{
    protected $signature = 'app:send-daily-report';
    protected $description = 'Kirim laporan keuangan harian ke email pengguna aktif';

    public function handle()
    {
        $this->info('Starting daily report dispatch...');

        $dateStr = "Kemarin, " . Carbon::yesterday()->translatedFormat('d F Y');
        $yesterday = Carbon::yesterday();
        $startDate = (clone $yesterday)->subDays(6);

        $incomeType = ParameterDetail::whereHas('master', fn($q) =>
            $q->where('name', 'TRANSACTION_TYPE')
        )->where('code', 'INCOME')->first();

        $expenseType = ParameterDetail::whereHas('master', fn($q) =>
            $q->where('name', 'TRANSACTION_TYPE')
        )->where('code', 'EXPENSE')->first();

        // Ambil SEMUA user yang aktif
        $users = User::where('status', 1)->get();

        foreach ($users as $user) {
            if (empty($user->email)) {
                continue;
            }

            $totalBalance = UserAccount::where('user_id', $user->id)->sum('balance');

            // Data Hari Ini (Kemarin)
            $income = Transaction::where('user_id', $user->id)
                ->where('transaction_type_id', $incomeType?->id)
                ->whereDate('transaction_date', $yesterday)
                ->sum('amount');

            $expense = Transaction::where('user_id', $user->id)
                ->where('transaction_type_id', $expenseType?->id)
                ->whereDate('transaction_date', $yesterday)
                ->sum('amount');

            // Data 7 Hari (Arus Kas Mingguan)
            $weeklyTransactions = Transaction::where('user_id', $user->id)
                ->whereIn('transaction_type_id', [$incomeType?->id, $expenseType?->id])
                ->whereBetween('transaction_date', [$startDate->format('Y-m-d 00:00:00'), $yesterday->format('Y-m-d 23:59:59')])
                ->get();

            $chartLabels = [];
            $chartIncome = [];
            $chartExpense = [];

            for ($i = 0; $i < 7; $i++) {
                $date = (clone $startDate)->addDays($i);
                $dateString = $date->format('Y-m-d');
                $dayName = substr($date->translatedFormat('D'), 0, 3); // Sen, Sel, Rab dst.

                $dailyIncome = $weeklyTransactions->filter(function($t) use ($dateString, $incomeType) {
                    return Carbon::parse($t->transaction_date)->format('Y-m-d') === $dateString && $t->transaction_type_id === $incomeType?->id;
                })->sum('amount');
                
                $dailyExpense = $weeklyTransactions->filter(function($t) use ($dateString, $expenseType) {
                    return Carbon::parse($t->transaction_date)->format('Y-m-d') === $dateString && $t->transaction_type_id === $expenseType?->id;
                })->sum('amount');

                $chartLabels[] = $dayName;
                $chartIncome[] = (float) $dailyIncome;
                $chartExpense[] = (float) $dailyExpense;
            }

            try {
                sleep(1); 
                
                Mail::to($user->email)->send(new DailyReportMail(
                    $user,
                    $dateStr,
                    (float) $totalBalance,
                    (float) $income,
                    (float) $expense,
                    $chartLabels,
                    $chartIncome,
                    $chartExpense
                ));

                $this->info("✅ Report berhasil dikirim ke {$user->email}");
            } catch (\Exception $e) {
                $this->error("❌ Gagal kirim email ke {$user->email}: " . $e->getMessage());
            }
        }

        $this->info('Daily report dispatch completed.');
    }
}
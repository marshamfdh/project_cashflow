<?php

namespace App\Http\Controllers;

use App\Models\Budget;
use App\Models\ParameterDetail;
use App\Models\Savings;
use App\Models\Transaction;
use App\Models\Subscription;
use App\Models\UserAccount;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $user_id = auth()->id();
        $palette = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', 'var(--chart-6)', 'var(--chart-7)', 'var(--chart-8)', 'var(--chart-9)', 'var(--chart-10)'];

        // 1. Total Balance
        $totalBalance = UserAccount::where('user_id', $user_id)->sum('balance');

        // 2. Transaction Types
        $incomeType = ParameterDetail::whereHas('master', fn($q) => $q->where('name', 'TRANSACTION_TYPE'))
            ->where('code', 'INCOME')
            ->first();
        
        $expenseType = ParameterDetail::whereHas('master', fn($q) => $q->where('name', 'TRANSACTION_TYPE'))
            ->where('code', 'EXPENSE')
            ->first();

        $incomeTypeId = $incomeType?->id;
        $expenseTypeId = $expenseType?->id;

        // 3. Monthly Stats & Comparisons (Same Period Last Month)
        $now = Carbon::now();
        $startOfMonth = $now->copy()->startOfMonth();
        $today = $now->copy();
        
        $startOfLastMonth = $now->copy()->subMonth()->startOfMonth();
        $lastMonthSameDay = $now->copy()->subMonth();

        // Current Month (Up to today)
        $monthlyIncome = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $incomeTypeId)
            ->whereBetween('transaction_date', [$startOfMonth, $today])
            ->sum('amount');

        $monthlyExpense = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $expenseTypeId)
            ->whereBetween('transaction_date', [$startOfMonth, $today])
            ->sum('amount');

        // Last Month (Same period: 1st to same day)
        $lastMonthIncome = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $incomeTypeId)
            ->whereBetween('transaction_date', [$startOfLastMonth, $lastMonthSameDay])
            ->sum('amount');

        $lastMonthExpense = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $expenseTypeId)
            ->whereBetween('transaction_date', [$startOfLastMonth, $lastMonthSameDay])
            ->sum('amount');

        $incomeDiff = $lastMonthIncome > 0 ? round((($monthlyIncome - $lastMonthIncome) / $lastMonthIncome) * 100) : 0;
        $expenseDiff = $lastMonthExpense > 0 ? round((($monthlyExpense - $lastMonthExpense) / $lastMonthExpense) * 100) : 0;

        $incomeDiff = max(-100, min(100, $incomeDiff));
        $expenseDiff = max(-100, min(100, $expenseDiff));

        // 4. Chart Data (Last 7 Days)
        $chartData = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::now()->subDays($i);
            $dayLabel = $date->translatedFormat('D');

            $dayIncome = Transaction::where('user_id', $user_id)
                ->where('transaction_type_id', $incomeTypeId)
                ->whereDate('transaction_date', $date->toDateString())
                ->sum('amount');

            $dayExpense = Transaction::where('user_id', $user_id)
                ->where('transaction_type_id', $expenseTypeId)
                ->whereDate('transaction_date', $date->toDateString())
                ->sum('amount');

            $chartData[] = [
                'day' => $dayLabel,
                'pemasukan' => (float) $dayIncome,
                'pengeluaran' => (float) $dayExpense,
            ];
        }

        // 5. Recent Transactions
        $recentTransactions = Transaction::with(['category', 'transactionType', 'account'])
            ->where('user_id', $user_id)
            ->latest('transaction_date')
            ->latest('id')
            ->get()
            // Filter agar transaksi transfer hanya muncul satu kali (sisi pengirim) di dashboard
            ->filter(function ($t) {
                if ($t->transactionType?->code === 'TRANSFER') {
                    if (!$t->transaction_id || !$t->reference) return true;
                    
                    $trxId = $t->transaction_id;
                    $ref = $t->reference;
                    
                    if (str_contains($trxId, 'TRS ')) {
                        preg_match('/TRS (\d{4}-\d{2}) \((\d+)-(\d+)\)/', $ref, $matches);
                        if (count($matches) === 4) {
                            $num1 = (int) $matches[2];
                            $num2 = (int) $matches[3];
                            $parts = explode('-', $trxId);
                            $myNum = (int) end($parts);
                            return $myNum === min($num1, $num2);
                        }
                    } else {
                        $numIdx = (int) str_replace('TRX-', '', $trxId);
                        $refClean = str_replace('TRX ', '', $ref);
                        $refs = array_map('intval', explode('-', $refClean));
                        if (count($refs) >= 2) {
                            return $numIdx === min($refs);
                        }
                    }
                }
                return true;
            })
            ->values()
            ->take(9)
            ->map(function ($t) {
                $typeCode = $t->transactionType?->code;
                $isTransfer = $typeCode === 'TRANSFER';
                
                return [
                    'id' => $t->id,
                    'transaction_id' => $t->transaction_id,
                    'title' => $t->description ?: ($isTransfer ? 'Transfer Saldo' : ($t->category?->category_name ?: 'Transaksi')),
                    'date' => Carbon::parse($t->transaction_date)->format('d/m/Y'),
                    'amount' => (float) $t->amount,
                    'type' => $typeCode,
                    'account' => $t->account?->account_name ?: '-',
                    'to_account' => $t->to_financial_account_id ? (\App\Models\UserAccount::find($t->to_financial_account_id)?->account_name) : null,
                ];
            });

        // 6. Budget Summary & Warnings
        $allBudgets = Budget::with('category')
            ->where('user_id', $user_id)
            ->where('period_start', '<=', Carbon::now())
            ->where('period_end', '>=', Carbon::now())
            ->get();

        $budgetWarnings = [];
        $allBudgetsMapped = $allBudgets->map(function ($b, $index) use ($palette, &$budgetWarnings) {
            $percent = $b->usage_percentage;
            if ($percent >= 80) {
                $budgetWarnings[] = [
                    'name' => $b->category?->category_name ?: 'General',
                    'percent' => $percent,
                    'is_danger' => $percent >= 100
                ];
            }
            return [
                'id' => $b->id,
                'name' => $b->category?->category_name ?: 'General',
                'limit' => (float) $b->budget_amount,
                'used' => (float) $b->used_amount,
                'value' => (float) $b->used_amount,
                'percent' => $percent,
                'fill' => $b->category?->color ?: $palette[$index % count($palette)],
            ];
        });

        $budgets = $allBudgetsMapped;
        $budgetPieData = $allBudgetsMapped->filter(fn($item) => $item['used'] > 0)->values();

        // 8. Dynamic Insights
        $insights = [];
        if ($incomeDiff > 0) $insights[] = "Pemasukan kamu naik {$incomeDiff}% dibanding bulan lalu.";
        if ($expenseDiff > 0) $insights[] = "Pengeluaran naik {$expenseDiff}% dari periode yang sama bulan lalu.";
        if ($monthlyIncome > $monthlyExpense) $insights[] = "Cashflow bulan ini masih positif.";

        // 9. Savings & Debts
        $savings = Savings::where('user_id', $user_id)->latest()->get()->map(fn($s)  => [
            'id' => $s->id,
            'name' => $s->savings_name,
            'target' => (float) $s->target_amount,
            'current' => (float) $s->current_collected,
            'percent' => $s->target_amount > 0 ? (int) min(round(($s->current_collected / $s->target_amount) * 100), 100) : 0,
        ]);

        $debts = \App\Models\DebtReceivable::where('user_id', $user_id)->latest()->take(5)->get()->map(fn($d) => [
            'id' => $d->id,
            'name' => $d->debt_name,
            'total' => (float) $d->total_amount,
            'remaining' => (float) $d->remaining_amount,
            'percent' => $d->total_amount > 0 ? (int) min(round((($d->total_amount - $d->remaining_amount) / $d->total_amount) * 100), 100) : 0,
        ]);

        // 10. Account Distribution (Spending per Account)
        $accountDistribution = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $expenseTypeId)
            ->whereBetween('transaction_date', [$startOfMonth, $today])
            ->with(['account' => fn($q) => $q->where('user_id', $user_id)])
            ->select('financial_account_id', DB::raw('SUM(amount) as total'))
            ->groupBy('financial_account_id')
            ->get()
            ->map(fn($t, $index) => [
                'name' => $t->account?->account_name ?? 'Lainnya',
                'balance' => (float) ($t->account?->balance ?? 0),
                'value' => (float) $t->total,
                'fill' => $palette[$index % count($palette)],
            ])
            ->sortByDesc('value')
            ->values();

        // 11. Subscriptions (Filterable by Month)
        $subMonth = (int) request('sub_month', $now->month);
        $subYear = (int) request('sub_year', $now->year);
        $subDate = Carbon::createFromDate($subYear, $subMonth, 1);

        $upcomingSubscriptions = Subscription::with(['billingCycle', 'account'])
            ->where('user_id', $user_id)
            ->where('is_active', 1)
            ->whereDate('next_billing_date', '>=', $subDate->copy()->startOfMonth())
            ->whereDate('next_billing_date', '<=', $subDate->copy()->endOfMonth())
            ->orderBy('next_billing_date')
            ->get()
            ->map(fn($s) => [
                'id' => $s->id,
                'name' => $s->subscription_name,
                'amount' => (float) $s->amount,
                'next_billing_date' => Carbon::parse($s->next_billing_date)->format('d M Y'),
                'raw_date' => $s->next_billing_date,
                'cycle' => $s->billingCycle?->label,
                'account' => $s->account?->account_name,
            ]);

        return Inertia::render('dashboard', [
            'user' => [
                'name' => auth()->user()->name,
                'greeting' => $now->hour < 11 ? 'Pagi' : ($now->hour < 15 ? 'Siang' : ($now->hour < 18 ? 'Sore' : 'Malam')),
            ],
            'stats' => [
                'total_balance' => (float) $totalBalance,
                'monthly_income' => (float) $monthlyIncome,
                'monthly_expense' => (float) $monthlyExpense,
                'net_cashflow' => (float) ($monthlyIncome - $monthlyExpense),
                'income_diff' => (int) $incomeDiff,
                'expense_diff' => (int) $expenseDiff,
                'month_name' => $now->translatedFormat('F'),
                'selected_sub_month_name' => $subDate->translatedFormat('F'),
                'sub_month' => $subMonth,
                'sub_year' => $subYear,
            ],
            'chart_data' => $chartData,
            'budget_pie_data' => $budgetPieData,
            'recent_transactions' => $recentTransactions,
            'budgets' => $budgets,
            'insights' => $insights,
            'budget_warnings' => $budgetWarnings,
            'savings' => $savings,
            'debts' => $debts,
            'upcoming_subscriptions' => $upcomingSubscriptions,
            'account_distribution' => $accountDistribution,
        ]);
    }
}

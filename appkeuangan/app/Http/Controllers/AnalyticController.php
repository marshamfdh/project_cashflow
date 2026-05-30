<?php

namespace App\Http\Controllers;

use App\Models\Budget;
use App\Models\FinancialCategory;
use App\Models\ParameterDetail;
use App\Models\Savings;
use App\Models\Transaction;
use App\Models\Subscription;
use App\Models\UserAccount;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class AnalyticController extends Controller
{
    public function index(Request $request)
    {
        $user_id = auth()->id();
        $month = $request->input('month', Carbon::now()->month);
        $year = $request->input('year', Carbon::now()->year);

        $startDate = Carbon::createFromDate($year, $month, 1)->startOfMonth();
        $endDate = $startDate->copy()->endOfMonth();

        $lastMonthStart = $startDate->copy()->subMonth();
        $lastMonthEnd = $lastMonthStart->copy()->endOfMonth();

        // Transaction Types
        $incomeType = ParameterDetail::whereHas('master', fn($q) => $q->where('name', 'TRANSACTION_TYPE'))
            ->where('code', 'INCOME')
            ->first();
        $expenseType = ParameterDetail::whereHas('master', fn($q) => $q->where('name', 'TRANSACTION_TYPE'))
            ->where('code', 'EXPENSE')
            ->first();

        $incomeTypeId = $incomeType?->id;
        $expenseTypeId = $expenseType?->id;

        // 1. Summary Stats
        $currentIncome = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $incomeTypeId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->sum('amount');

        $currentExpense = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $expenseTypeId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->sum('amount');

        $lastMonthIncome = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $incomeTypeId)
            ->whereBetween('transaction_date', [$lastMonthStart, $lastMonthEnd])
            ->sum('amount');

        $lastMonthExpense = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $expenseTypeId)
            ->whereBetween('transaction_date', [$lastMonthStart, $lastMonthEnd])
            ->sum('amount');

        $incomeDiff = $lastMonthIncome > 0 ? (($currentIncome - $lastMonthIncome) / $lastMonthIncome) * 100 : 0;
        $expenseDiff = $lastMonthExpense > 0 ? (($currentExpense - $lastMonthExpense) / $lastMonthExpense) * 100 : 0;

        $incomeDiff = max(-100, min(100, $incomeDiff));
        $expenseDiff = max(-100, min(100, $expenseDiff));

        // 2. Cashflow Trend (Last 6 Months)
        $cashflowTrend = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $m = $date->month;
            $y = $date->year;
            $label = $date->translatedFormat('M Y');

            $mIncome = Transaction::where('user_id', $user_id)
                ->where('transaction_type_id', $incomeTypeId)
                ->whereMonth('transaction_date', $m)
                ->whereYear('transaction_date', $y)
                ->sum('amount');

            $mExpense = Transaction::where('user_id', $user_id)
                ->where('transaction_type_id', $expenseTypeId)
                ->whereMonth('transaction_date', $m)
                ->whereYear('transaction_date', $y)
                ->sum('amount');

            $cashflowTrend[] = [
                'month' => $label,
                'pemasukan' => (float) $mIncome,
                'pengeluaran' => (float) $mExpense,
                'cashflow' => (float) ($mIncome - $mExpense),
            ];
        }

        // 3. Expense by Category & Trends
        $palette = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];
        $categoryDistribution = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $expenseTypeId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->with('category')
            ->select('financial_category_id', DB::raw('SUM(amount) as total'))
            ->groupBy('financial_category_id')
            ->get()
            ->map(function($t, $index) use ($user_id, $expenseTypeId, $lastMonthStart, $lastMonthEnd, $palette) {
                $lastTotal = Transaction::where('user_id', $user_id)
                    ->where('transaction_type_id', $expenseTypeId)
                    ->where('financial_category_id', $t->financial_category_id)
                    ->whereBetween('transaction_date', [$lastMonthStart, $lastMonthEnd])
                    ->sum('amount');

                $diff = $lastTotal > 0 ? (($t->total - $lastTotal) / $lastTotal) * 100 : 0;

                $color = ($t->category?->color && $t->category->color !== '#000000') 
                    ? $t->category->color 
                    : $palette[$index % count($palette)];

                return [
                    'name' => $t->category?->category_name ?? 'Lainnya',
                    'value' => (float) $t->total,
                    'color' => $color,
                    'diff' => round($diff, 1),
                ];
            })
            ->sortByDesc('value')
            ->values();

        // 4. Expense by Account
        $accountDistribution = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $expenseTypeId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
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

        // 5. Time Distribution
        $timeData = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $expenseTypeId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->get()
            ->groupBy(function($t) {
                $hour = Carbon::parse($t->transaction_date)->hour;
                if ($hour >= 5 && $hour < 11) return 'Pagi';
                if ($hour >= 11 && $hour < 15) return 'Siang';
                if ($hour >= 15 && $hour < 19) return 'Sore';
                return 'Malam';
            });

        $timeDistribution = [
            ['name' => 'Pagi', 'value' => isset($timeData['Pagi']) ? count($timeData['Pagi']) : 0],
            ['name' => 'Siang', 'value' => isset($timeData['Siang']) ? count($timeData['Siang']) : 0],
            ['name' => 'Sore', 'value' => isset($timeData['Sore']) ? count($timeData['Sore']) : 0],
            ['name' => 'Malam', 'value' => isset($timeData['Malam']) ? count($timeData['Malam']) : 0],
        ];

        // 6. Savings Progress (Limit to top 5)
        $savings = Savings::where('user_id', $user_id)
            ->get()
            ->sortBy('percent') // Focused on lowest progress first
            ->take(5)
            ->map(fn($s) => [
                'name' => $s->savings_name,
                'target' => (float) $s->target_amount,
                'current' => (float) $s->current_collected,
                'percent' => $s->target_amount > 0 ? min(round(($s->current_collected / $s->target_amount) * 100, 1), 100) : 0,
            ])
            ->values();

        // 7. Top Spending Transactions
        $topTransactions = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $expenseTypeId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->with(['category', 'account'])
            ->orderByDesc('amount')
            ->take(5)
            ->get()
            ->map(fn($t) => [
                'id' => $t->id,
                'description' => $t->description ?: $t->category?->category_name,
                'category' => $t->category?->category_name,
                'account' => $t->account?->account_name,
                'amount' => (float) $t->amount,
                'date' => Carbon::parse($t->transaction_date)->format('d M Y'),
            ]);

        // 8. Insights
        $insights = [];
        if ($expenseDiff > 0) {
            $insights[] = [
                'type' => 'warning',
                'text' => "Pengeluaran total naik " . round($expenseDiff, 1) . "% dibanding bulan lalu."
            ];
        } else if ($expenseDiff < 0) {
            $insights[] = [
                'type' => 'success',
                'text' => "Bagus! Pengeluaran turun " . abs(round($expenseDiff, 1)) . "% dibanding bulan lalu."
            ];
        }

        $highestCategory = $categoryDistribution->first();
        if ($highestCategory && $highestCategory['diff'] > 20) {
            $insights[] = [
                'type' => 'info',
                'text' => "Pengeluaran untuk {$highestCategory['name']} melonjak {$highestCategory['diff']}%."
            ];
        }

        $mostActiveTime = collect($timeDistribution)->sortByDesc('value')->first();
        if ($mostActiveTime && $mostActiveTime['value'] > 0) {
            $insights[] = [
                'type' => 'info',
                'text' => "Kamu paling aktif bertransaksi di waktu {$mostActiveTime['name']}."
            ];
        }

        // 9. Additional Stats
        $transactionCount = Transaction::where('user_id', $user_id)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->count();

        $daysInPeriod = Carbon::now()->month == $month && Carbon::now()->year == $year 
            ? Carbon::now()->day 
            : $startDate->daysInMonth;

        $avgDailyExpense = $daysInPeriod > 0 ? $currentExpense / $daysInPeriod : 0;

        $mostExpensiveDay = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $expenseTypeId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->select(DB::raw('DATE(transaction_date) as date'), DB::raw('SUM(amount) as total'))
            ->groupBy('date')
            ->orderByDesc('total')
            ->first();

        $dailySpend = Transaction::where('user_id', $user_id)
            ->where('transaction_type_id', $expenseTypeId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->select(DB::raw('DATE(transaction_date) as date'), DB::raw('SUM(amount) as total'))
            ->groupBy('date')
            ->get()
            ->map(fn($t) => [
                'date' => $t->date,
                'amount' => (float) $t->total
            ]);

        // 10. Budget Progress
        $rawBudgets = Budget::with('category')
            ->where('user_id', $user_id)
            ->where(function($q) use ($startDate, $endDate) {
                $q->whereBetween('period_start', [$startDate, $endDate])
                  ->orWhereBetween('period_end', [$startDate, $endDate]);
            })
            ->get();

        $budgetSummary = [
            'safe' => $rawBudgets->filter(fn($b) => $b->budget_amount > 0 && ($b->used_amount / $b->budget_amount) <= 0.7)->count(),
            'warning' => $rawBudgets->filter(fn($b) => $b->budget_amount > 0 && ($b->used_amount / $b->budget_amount) > 0.7 && ($b->used_amount / $b->budget_amount) <= 1)->count(),
            'danger' => $rawBudgets->filter(fn($b) => $b->budget_amount > 0 && ($b->used_amount / $b->budget_amount) > 1)->count(),
        ];

        $budgets = $rawBudgets
            ->sortByDesc(fn($b) => $b->budget_amount > 0 ? $b->used_amount / $b->budget_amount : 0)
            ->take(5)
            ->map(fn($b) => [
                'category' => $b->category?->category_name,
                'limit' => (float) $b->budget_amount,
                'used' => (float) $b->used_amount,
                'percent' => $b->budget_amount > 0 ? round(($b->used_amount / $b->budget_amount) * 100, 1) : 0,
            ])
            ->values();

        $subscriptionList = Subscription::with(['billingCycle', 'account', 'category'])
            ->where('user_id', $user_id)
            ->where('is_active', 1)
            ->get()
            ->map(fn($s) => [
                'id' => $s->id,
                'name' => $s->subscription_name,
                'amount' => (float) $s->amount,
                'cycle' => $s->billingCycle?->label,
                'category' => $s->category?->category_name,
                'account' => $s->account?->account_name,
                'next_billing_date' => Carbon::parse($s->next_billing_date)->format('d M Y'),
                'monthly_impact' => $s->billingCycle?->code === 'YEARLY' ? (float) ($s->amount / 12) : (float) $s->amount,
            ])
            ->sortByDesc('monthly_impact')
            ->values();

        $totalMonthlySubscriptionCost = $subscriptionList->sum('monthly_impact');

        $savingsRate = $currentIncome > 0 ? (max(0, $currentIncome - $currentExpense) / $currentIncome) * 100 : 0;

        // 11. Debt Summary
        $debtReceivables = \App\Models\DebtReceivable::where('user_id', $user_id)->get();
        $debtTypeDebtId = ParameterDetail::whereHas('master', fn($q) => $q->where('name', 'DEBT_TYPE'))
            ->where('code', 'DEBT')
            ->first()?->id;
        $debtTypeReceivableId = ParameterDetail::whereHas('master', fn($q) => $q->where('name', 'DEBT_TYPE'))
            ->where('code', 'RECEIVABLE')
            ->first()?->id;

        $debtSummary = [
            'total_debt' => (float) $debtReceivables->where('debt_type_id', $debtTypeDebtId)->sum('remaining_amount'),
            'total_receivable' => (float) $debtReceivables->where('debt_type_id', $debtTypeReceivableId)->sum('remaining_amount'),
        ];

        return Inertia::render('analytic/index', [
            'filters' => [
                'month' => (int) $month,
                'year' => (int) $year,
            ],
            'summary' => [
                'income' => (float) $currentIncome,
                'expense' => (float) $currentExpense,
                'cashflow' => (float) ($currentIncome - $currentExpense),
                'savings_rate' => round($savingsRate, 1),
                'income_diff' => round($incomeDiff, 1),
                'expense_diff' => round($expenseDiff, 1),
            ],
            'cashflow_trend' => $cashflowTrend,
            'category_distribution' => $categoryDistribution,
            'account_distribution' => $accountDistribution,
            'time_distribution' => $timeDistribution,
            'savings' => $savings,
            'top_transactions' => $topTransactions,
            'additional_stats' => [
                'transaction_count' => $transactionCount,
                'avg_daily_expense' => (float) $avgDailyExpense,
                'peak_day' => $mostExpensiveDay ? [
                    'date' => Carbon::parse($mostExpensiveDay->date)->translatedFormat('l, d M'),
                    'amount' => (float) $mostExpensiveDay->total,
                ] : null,
                'daily_spend' => $dailySpend,
            ],
            'budgets' => [
                'list' => $budgets->take(4)->values(),
                'summary' => $budgetSummary,
            ],
            'subscriptions' => [
                'list' => $subscriptionList,
                'total_monthly' => round($totalMonthlySubscriptionCost, 2),
            ],
            'insights' => $insights,
            'debt_summary' => $debtSummary,
        ]);
    }

    public function budgetDetailed(Request $request)
    {
        $user_id = auth()->id();
        $month = $request->input('month', Carbon::now()->month);
        $year = $request->input('year', Carbon::now()->year);

        $startDate = Carbon::createFromDate($year, $month, 1)->startOfMonth();
        $endDate = $startDate->copy()->endOfMonth();

        // 1. Current Budgets with calculation of burn rate vs time percent
        $now = Carbon::now();
        if ($now->month == $month && $now->year == $year) {
            $daysPassed = $now->day;
            $daysInMonth = $now->daysInMonth;
        } else {
            $daysPassed = $startDate->daysInMonth;
            $daysInMonth = $startDate->daysInMonth;
        }
        $timePercent = ($daysPassed / $daysInMonth) * 100;

        $rawBudgets = Budget::with('category')
            ->where('user_id', $user_id)
            ->where(function ($q) use ($startDate, $endDate) {
                $q->whereBetween('period_start', [$startDate, $endDate])
                    ->orWhereBetween('period_end', [$startDate, $endDate]);
            })
            ->get();

        $budgets = $rawBudgets->map(function ($b) use ($timePercent) {
            $usedPercent = $b->budget_amount > 0 ? ($b->used_amount / $b->budget_amount) * 100 : 0;
            return [
                'id' => $b->id,
                'category' => $b->category?->category_name ?: 'General',
                'limit' => (float) $b->budget_amount,
                'used' => (float) $b->used_amount,
                'percent' => round($usedPercent, 1),
                'status' => $usedPercent > 100 ? 'danger' : ($usedPercent > 80 ? 'warning' : 'safe'),
                'is_over_pacing' => $usedPercent > $timePercent,
            ];
        })->sortByDesc('percent')->values();

        // 2. Summary
        $totalLimit = $rawBudgets->sum('budget_amount');
        $totalUsed = $rawBudgets->sum('used_amount');
        $overallPercent = $totalLimit > 0 ? ($totalUsed / $totalLimit) * 100 : 0;

        // 3. Historical Data (Last 6 Months)
        $historical = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $m = $date->month;
            $y = $date->year;
            $label = $date->translatedFormat('M Y');

            $mBudgets = Budget::where('user_id', $user_id)
                ->whereMonth('period_start', $m)
                ->whereYear('period_start', $y)
                ->get();

            $limit = $mBudgets->sum('budget_amount');
            $used = $mBudgets->sum('used_amount');

            $historical[] = [
                'month' => $label,
                'limit' => (float) $limit,
                'used' => (float) $used,
                'percent' => $limit > 0 ? round(($used / $limit) * 100, 1) : 0,
            ];
        }

        return Inertia::render('analytic/budget-achievements', [
            'filters' => [
                'month' => (int) $month,
                'year' => (int) $year,
            ],
            'time_percent' => round($timePercent, 1),
            'overall' => [
                'limit' => (float) $totalLimit,
                'used' => (float) $totalUsed,
                'percent' => round($overallPercent, 1),
            ],
            'budgets' => $budgets,
            'historical' => $historical,
        ]);
    }

    public function savingsDetailed(Request $request)
    {
        $user_id = auth()->id();
        $savings = Savings::where('user_id', $user_id)->get()->map(function ($s) {
            $collected = (float) $s->current_collected;
            $target = (float) $s->target_amount;
            $percent = $target > 0 ? ($collected / $target) * 100 : 0;
            
            return [
                'id' => $s->id,
                'name' => $s->savings_name,
                'target' => $target,
                'current' => $collected,
                'percent' => round($percent, 1),
                'remaining' => max(0, $target - $collected),
            ];
        });

        // Historical contributions (last 6 months)
        $historical = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $label = $date->translatedFormat('M Y');
            
            // Simulating contribution by looking at transactions that increase savings
            // In a real app, you'd look for specific savings-type transactions
            $amount = Transaction::where('user_id', $user_id)
                ->whereMonth('transaction_date', $date->month)
                ->whereYear('transaction_date', $date->year)
                ->whereIn('transaction_type_id', function($q) {
                    $q->select('id')->from('parameter_details')
                      ->where('code', 'INCOME'); // Or a specific SAVINGS type if it exists
                })
                ->sum('amount') * 0.1; // Placeholder: assuming 10% of income goes to savings for demo

            $historical[] = [
                'month' => $label,
                'amount' => (float) $amount,
            ];
        }

        return Inertia::render('analytic/savings', [
            'savings' => $savings,
            'historical' => $historical,
            'total_target' => $savings->sum('target'),
            'total_current' => $savings->sum('current'),
        ]);
    }

    public function debtDetailed(Request $request)
    {
        $user_id = auth()->id();
        $debts = \App\Models\DebtReceivable::with('debtType')
            ->where('user_id', $user_id)
            ->get()
            ->map(function ($d) {
                $total = (float) $d->total_amount;
                $remaining = (float) $d->remaining_amount;
                $percent = $total > 0 ? (($total - $remaining) / $total) * 100 : 0;
                
                return [
                    'id' => $d->id,
                    'name' => $d->debt_name,
                    'type' => $d->debtType?->code ?? 'DEBT', // DEBT or RECEIVABLE
                    'total' => $total,
                    'remaining' => $remaining,
                    'paid' => $total - $remaining,
                    'percent' => round($percent, 1),
                    'due_date' => $d->due_date ? Carbon::parse($d->due_date)->format('d M Y') : 'N/A',
                ];
            });

        return Inertia::render('analytic/debt', [
            'debts' => $debts->where('type', 'DEBT')->values(),
            'receivables' => $debts->where('type', 'RECEIVABLE')->values(),
            'summary' => [
                'total_debt' => (float) $debts->where('type', 'DEBT')->sum('remaining'),
                'total_receivable' => (float) $debts->where('type', 'RECEIVABLE')->sum('remaining'),
            ]
        ]);
    }

    public function subscriptionsDetailed(Request $request)
    {
        // ... (existing code stays)
        $user_id = auth()->id();
        $subscriptions = Subscription::with(['billingCycle', 'category'])
            ->where('user_id', $user_id)
            ->where('is_active', 1)
            ->get()
            ->map(function ($s) {
                $monthly = $s->billingCycle?->code === 'YEARLY' ? $s->amount / 12 : $s->amount;
                return [
                    'id' => $s->id,
                    'name' => $s->subscription_name,
                    'amount' => (float) $s->amount,
                    'monthly_impact' => (float) $monthly,
                    'cycle' => $s->billingCycle?->label,
                    'category' => $s->category?->category_name,
                ];
            });

        $catDistribution = $subscriptions->groupBy('category')->map(fn($group) => [
            'name' => $group->first()['category'] ?: 'Lainnya',
            'value' => $group->sum('monthly_impact'),
        ])->values();

        return Inertia::render('analytic/subscriptions', [
            'subscriptions' => $subscriptions->sortByDesc('monthly_impact')->values(),
            'distribution' => $catDistribution,
            'total_monthly' => $subscriptions->sum('monthly_impact'),
            'total_annual' => $subscriptions->sum('monthly_impact') * 12,
        ]);
    }

    public function printReport(Request $request)
    {
        $user_id = auth()->id();
        $month = $request->input('month', Carbon::now()->month);
        $year = $request->input('year', Carbon::now()->year);

        $startDate = Carbon::createFromDate($year, $month, 1)->startOfMonth();
        $endDate = $startDate->copy()->endOfMonth();

        // 1. Summary
        $incomeType = ParameterDetail::whereHas('master', fn($q) => $q->where('name', 'TRANSACTION_TYPE'))->where('code', 'INCOME')->first();
        $expenseType = ParameterDetail::whereHas('master', fn($q) => $q->where('name', 'TRANSACTION_TYPE'))->where('code', 'EXPENSE')->first();

        $income = Transaction::where('user_id', $user_id)->where('transaction_type_id', $incomeType?->id)->whereBetween('transaction_date', [$startDate, $endDate])->sum('amount');
        $expense = Transaction::where('user_id', $user_id)->where('transaction_type_id', $expenseType?->id)->whereBetween('transaction_date', [$startDate, $endDate])->sum('amount');

        // 2. All Transactions
        $transactions = Transaction::with(['category', 'account', 'transactionType'])
            ->where('user_id', $user_id)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->orderBy('transaction_date')
            ->get()
            ->map(fn($t) => [
                'date' => Carbon::parse($t->transaction_date)->format('d/m/Y'),
                'description' => $t->description,
                'category' => $t->category?->category_name,
                'account' => $t->account?->account_name,
                'type' => $t->transactionType?->code,
                'amount' => (float) $t->amount,
            ]);

        // 3. Budgets
        $budgets = Budget::with('category')
            ->where('user_id', $user_id)
            ->whereBetween('period_start', [$startDate, $endDate])
            ->get()
            ->map(fn($b) => [
                'category' => $b->category?->category_name,
                'limit' => (float) $b->budget_amount,
                'used' => (float) $b->used_amount,
                'percent' => $b->budget_amount > 0 ? round(($b->used_amount / $b->budget_amount) * 100, 1) : 0,
            ]);

        // 4. Debts
        $debts = \App\Models\DebtReceivable::with('debtType')
            ->where('user_id', $user_id)
            ->get()
            ->map(fn($d) => [
                'name' => $d->debt_name,
                'type' => $d->debtType?->code,
                'total' => (float) $d->total_amount,
                'remaining' => (float) $d->remaining_amount,
                'due_date' => $d->due_date ? Carbon::parse($d->due_date)->format('d/m/Y') : '-',
            ]);

        // 5. Subscriptions
        $subscriptions = Subscription::with(['billingCycle', 'category'])
            ->where('user_id', $user_id)
            ->where('is_active', 1)
            ->get()
            ->map(fn($s) => [
                'name' => $s->subscription_name,
                'amount' => (float) $s->amount,
                'cycle' => $s->billingCycle?->label,
                'category' => $s->category?->category_name,
            ]);

        return Inertia::render('analytic/print-report', [
            'user' => auth()->user(),
            'period' => [
                'month' => (int) $month,
                'year' => (int) $year,
                'label' => $startDate->translatedFormat('F Y'),
            ],
            'summary' => [
                'income' => (float) $income,
                'expense' => (float) $expense,
                'net' => (float) ($income - $expense),
            ],
            'transactions' => $transactions,
            'budgets' => $budgets,
            'debts' => $debts,
            'subscriptions' => $subscriptions,
        ]);
    }
}

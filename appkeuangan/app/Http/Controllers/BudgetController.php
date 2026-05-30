<?php

namespace App\Http\Controllers;

use App\Models\Budget;
use App\Models\FinancialCategory;
use App\Http\Requests\BudgetRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class BudgetController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $userId = auth()->id();
        app(\App\Actions\SyncFinancialCategoriesAction::class)->execute($userId);

        $query = Budget::with(['category'])
            ->where('user_id', $userId);

        /*
        |--------------------------------------------------------------------------
        | Search (Cari Anggaran)
        |--------------------------------------------------------------------------
        */
        if ($request->filled('search')) {
            $search = $request->search;

            $query->whereHas('category', function ($q) use ($search) {
                $q->where('category_name', 'like', "%{$search}%");
            });
        }

        /*
        |--------------------------------------------------------------------------
        | Filter Status Pemakaian Anggaran
        |--------------------------------------------------------------------------
        | safe     : < 80%
        | warning  : 80% - 100%
        | over     : > 100%
        |--------------------------------------------------------------------------
        */
        if ($request->filled('status')) {
            $query->whereHas('transactions', function ($q) {
                $q->whereRaw('DATE(transactions.transaction_date) >= budgets.period_start')
                  ->whereRaw('DATE(transactions.transaction_date) <= budgets.period_end')
                  ->whereHas('transactionType', fn($sub) => $sub->where('code', 'EXPENSE'));
            });

            $query->withSum(['transactions as total_used' => function($q) {
                $q->whereRaw('DATE(transactions.transaction_date) >= budgets.period_start')
                  ->whereRaw('DATE(transactions.transaction_date) <= budgets.period_end')
                  ->whereHas('transactionType', fn($sub) => $sub->where('code', 'EXPENSE'));
            }], 'amount')
                  ->havingRaw(
                      match ($request->status) {
                          'safe'    => '(total_used / budget_amount) < 0.8',
                          'warning' => '(total_used / budget_amount) BETWEEN 0.8 AND 1',
                          'over'    => '(total_used / budget_amount) > 1',
                          default   => '1=1',
                      }
                  );
        }

        /*
        |--------------------------------------------------------------------------
        | Filter Periode Aktif
        |--------------------------------------------------------------------------
        */
        if ($request->filled('period')) {
            $today = Carbon::today();

            match ($request->period) {
                'active' => $query->whereDate('period_start', '<=', $today)
                                  ->whereDate('period_end', '>=', $today),

                'upcoming' => $query->whereDate('period_start', '>', $today),

                'expired' => $query->whereDate('period_end', '<', $today),

                default => null,
            };
        }

        /*
        |--------------------------------------------------------------------------
        | Sorting
        |--------------------------------------------------------------------------
        */
        if ($request->filled('sort_by')) {
            $sortBy = $request->sort_by;
            $sortOrder = $request->sort_order ?? 'asc';

            if ($sortBy === 'category_name') {
                $query->join(
                        'financial_categories',
                        'budgets.financial_category_id',
                        '=',
                        'financial_categories.id'
                    )
                    ->orderBy('financial_categories.category_name', $sortOrder)
                    ->select('budgets.*');
            } else {
                $query->orderBy($sortBy, $sortOrder);
            }
        } else {
            $query->orderBy('period_start', 'desc');
        }

        /*
        |--------------------------------------------------------------------------
        | Pagination
        |--------------------------------------------------------------------------
        */
        $budgets = $query->paginate(10)->withQueryString();

        /*
        |--------------------------------------------------------------------------
        | Categories
        |--------------------------------------------------------------------------
        */
        $categories = FinancialCategory::with('transactionType')
            ->where('user_id', auth()->id())
            ->get();

        return Inertia::render('budgets/Index', [
            'budgets' => $budgets,
            'categories' => $categories,
            'filters' => $request->only([
                'search',
                'status',
                'period',
                'sort_by',
                'sort_order'
            ]),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(BudgetRequest $request)
    {
        $existingBudget = Budget::where('user_id', auth()->id())
            ->where('financial_category_id', $request->financial_category_id)
            ->whereMonth('period_start', date('m', strtotime($request->period_start)))
            ->whereYear('period_start', date('Y', strtotime($request->period_start)))
            ->first();

        if ($existingBudget) {
            $existingBudget->increment('budget_amount', $request->budget_amount);
            $message = 'Budget amount added to existing category.';
        } else {
            Budget::create([
                'user_id' => auth()->id(),
                'financial_category_id' => $request->financial_category_id,
                'budget_amount' => $request->budget_amount,
                'period_start' => $request->period_start,
                'period_end' => $request->period_end,
                'created_by' => auth()->id(),
            ]);
            $message = 'Budget created successfully.';
        }

        return redirect()->back()->with('success', $message);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(BudgetRequest $request, Budget $budget)
    {
        if ($budget->user_id !== auth()->id()) {
            abort(403);
        }

        $budget->update([
            'financial_category_id' => $request->financial_category_id,
            'budget_amount' => $request->budget_amount,
            'period_start' => $request->period_start,
            'period_end' => $request->period_end,
            'updated_by' => auth()->id(),
        ]);

        return redirect()->back()->with('success', 'Budget updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Budget $budget)
    {
        if ($budget->user_id !== auth()->id()) {
            abort(403);
        }

        $budget->delete();

        return redirect()->back()->with('success', 'Budget deleted successfully.');
    }
}
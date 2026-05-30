<?php

namespace App\Http\Controllers;

use App\Models\Savings;
use App\Http\Requests\SavingsRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SavingsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Savings::where('user_id', auth()->id());

        // Search by Savings Name
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where('savings_name', 'like', "%{$search}%");
        }

         if ($request->filled('status') && $request->status !== 'all') {
            $today = now()->toDateString();

            if ($request->status === 'ongoing') {
                $query->whereDate('end_date', '>=', $today)
                      ->whereColumn('current_collected', '<', 'target_amount');
            }

            if ($request->status === 'completed') {
                $query->whereColumn('current_collected', '>=', 'target_amount');
            }

            if ($request->status === 'overdue') {
                $query->whereDate('end_date', '<', $today)
                      ->whereColumn('current_collected', '<', 'target_amount');
            }
        }

        /*
        |--------------------------------------------------
        | ↕ SORTING
        |--------------------------------------------------
        */
        $allowedSorts = [
            'created_at',
            'savings_name',
            'target_amount',
            'start_date',
            'end_date',
        ];

        $sortBy = in_array($request->sort_by, $allowedSorts)
            ? $request->sort_by
            : 'created_at';

        $sortOrder = $request->sort_order === 'asc' ? 'asc' : 'desc';

        $query->orderBy($sortBy, $sortOrder);

        /*
        |--------------------------------------------------
        | 📄 PAGINATION
        |--------------------------------------------------
        */
        $savings = $query
            ->paginate(10)
            ->withQueryString();

        $allSavings = Savings::where('user_id', auth()->id())->get(['id', 'savings_name']);

        return Inertia::render('savings/Index', [
            'savings' => $savings,
            'all_savings' => $allSavings,
            'filters' => $request->only([
                'search',
                'status',
                'sort_by',
                'sort_order',
            ]),
        ]);
    }
    /**
     * Store a newly created resource in storage.
     */
    public function store(SavingsRequest $request)
    {
        Savings::create([
            'user_id' => auth()->id(),
            'savings_name' => $request->savings_name,
            'target_amount' => $request->target_amount,
            'start_date' => $request->start_date,
            'end_date' => $request->end_date,
        ]);

        return redirect()->back()->with('success', 'Saving goal created successfully.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(SavingsRequest $request, Savings $savings)
    {
        // Ensure user owns the savings goal
        if ($savings->user_id !== auth()->id()) {
            abort(403);
        }

        $savings->update([
            'savings_name' => $request->savings_name,
            'target_amount' => $request->target_amount,
            'start_date' => $request->start_date,
            'end_date' => $request->end_date,
        ]);

        return redirect()->back()->with('success', 'Saving goal updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Savings $savings)
    {
        // Ensure user owns the savings goal
        if ($savings->user_id !== auth()->id()) {
            abort(403);
        }

        $savings->delete();

        return redirect()->back()->with('success', 'Saving goal deleted successfully.');
    }

    /**
     * Add funds to the specified savings goal.
     */
    public function addFunds(Request $request, Savings $savings)
    {
        if ($savings->user_id !== auth()->id()) {
            abort(403);
        }

        $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
        ]);

        $savings->increment('current_collected', $request->amount);

        return redirect()->back()->with('success', 'Funds added successfully.');
    }

    /**
     * Adjust (increase) the target amount for the specified savings goal.
     */
    public function adjustTarget(Request $request, Savings $savings)
    {
        if ($savings->user_id !== auth()->id()) {
            abort(403);
        }

        $request->validate([
            'additional_target' => ['required', 'numeric', 'min:0.01'],
        ]);

        $savings->increment('target_amount', $request->additional_target);

        return redirect()->back()->with('success', 'Target adjusted successfully.');
    }
}

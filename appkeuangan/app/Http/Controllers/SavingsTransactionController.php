<?php

namespace App\Http\Controllers;

use App\Models\SavingsTransaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SavingsTransactionController extends Controller
{
    public function index()
    {
        return SavingsTransaction::whereHas('savings', function($q) {
            $q->where('user_id', Auth::id());
        })
        ->latest()
        ->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'savings_id' => 'required|exists:savings,id',
            'financial_account_id' => 'required|exists:users_accounts,id',
            'mutation_amount' => 'required|numeric',
            'transaction_date' => 'required|date',
            'notes' => 'nullable|string'
        ]);

        // Verify ownership
        \App\Models\Savings::where('id', $data['savings_id'])->where('user_id', Auth::id())->firstOrFail();
        \App\Models\UserAccount::where('id', $data['financial_account_id'])->where('user_id', Auth::id())->firstOrFail();

        $data['created_by'] = Auth::id();

        return SavingsTransaction::create($data);
    }
}
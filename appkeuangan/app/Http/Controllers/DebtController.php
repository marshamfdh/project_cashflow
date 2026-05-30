<?php

namespace App\Http\Controllers;

use App\Models\DebtReceivable;
use App\Models\ParameterDetail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class DebtController extends Controller
{
    public function index()
    {
        $debts = DebtReceivable::where('user_id', Auth::id())
            ->with(['payments' => function ($query) {
                $query->latest('payment_date');
            }])
            ->latest()
            ->get();

        $debtTypes = ParameterDetail::whereHas('master', function ($q) {
            $q->where('name', 'DEBT_TYPE');
        })->get(['id', 'label']);

        return Inertia::render('debts/Index', [
            'debts' => $debts,
            'debtTypes' => $debtTypes
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'debt_name' => 'required|string|max:255',
            'debt_type_id' => 'required|exists:parameter_details,id',
            'total_amount' => 'required|numeric',
            'start_date' => 'required|date',
            'due_date' => 'nullable|date'
        ]);

        $data['user_id'] = Auth::id();
        $data['remaining_amount'] = $data['total_amount'];
        $data['created_by'] = Auth::id();

        DebtReceivable::create($data);

        return redirect()->back()->with('success', 'Data berhasil ditambahkan.');
    }

    public function update(Request $request, DebtReceivable $debt)
    {
        if ($debt->user_id !== Auth::id()) {
            abort(403);
        }

        $data = $request->validate([
            'debt_name' => 'required|string|max:255',
            'debt_type_id' => 'required|exists:parameter_details,id',
            'total_amount' => 'required|numeric',
            'start_date' => 'required|date',
            'due_date' => 'nullable|date'
        ]);

        $data['updated_by'] = Auth::id();

        // Calculate discrepancy in total amount to adjust remaining amount correctly
        $difference = $data['total_amount'] - $debt->total_amount;
        $data['remaining_amount'] = $debt->remaining_amount + $difference;

        $debt->update($data);

        return redirect()->back()->with('success', 'Data berhasil diperbarui.');
    }

    public function destroy(DebtReceivable $debt)
    {
        if ($debt->user_id !== Auth::id()) {
            abort(403);
        }

        $debt->delete();

        return redirect()->back()->with('success', 'Data berhasil dihapus.');
    }

    public function storePayment(Request $request, DebtReceivable $debt)
    {
        if ($debt->user_id !== Auth::id()) {
            abort(403);
        }

        $request->validate([
            'payment_amount' => 'required|numeric|min:1',
            'payment_date' => 'required|date',
            'notes' => 'nullable|string'
        ]);

        if ($request->payment_amount > $debt->remaining_amount) {
            return redirect()->back()->withErrors(['payment_amount' => 'Pembayaran melebihi sisa yang ada.']);
        }

        $debt->payments()->create([
            'payment_amount' => $request->payment_amount,
            'payment_date' => $request->payment_date,
            'notes' => $request->notes,
        ]);

        $debt->decrement('remaining_amount', $request->payment_amount);

        return redirect()->back()->with('success', 'Pembayaran berhasil dicatat.');
    }
}
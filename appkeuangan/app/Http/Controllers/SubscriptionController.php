<?php

namespace App\Http\Controllers;

use App\Models\Subscription;
use App\Services\SubscriptionPaymentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class SubscriptionController extends Controller
{
    public function index()
    {
        $userId = Auth::id();
        app(\App\Actions\SyncFinancialCategoriesAction::class)->execute($userId);

        $subscriptions = Subscription::with(['account', 'category', 'billingCycle'])
            ->where('user_id', $userId)
            ->latest()
            ->get();
        $accounts = \App\Models\UserAccount::where('user_id', $userId)->get();
        $categories = \App\Models\FinancialCategory::where('user_id', $userId)->get();
        $billingCycles = \App\Models\ParameterDetail::whereHas('master', function ($q) {
            $q->where('name', 'BILLING_CYCLE');
        })->get();

        return Inertia::render('subscriptions/Index', [
            'subscriptions' => $subscriptions,
            'accounts' => $accounts,
            'categories' => $categories,
            'billingCycles' => $billingCycles,
            'can_create' => auth()->user()->can('langganan.create'),
            'can_edit' => auth()->user()->can('langganan.edit'),
            'can_delete' => auth()->user()->can('langganan.delete'),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'subscription_name' => 'required|string|max:255',
            'payment_amount' => 'required|numeric|min:0',
            'billing_cycle_id' => 'required|exists:parameter_details,id',
            'next_billing_date' => 'required|date',
            'financial_account_id' => 'required|exists:users_accounts,id',
            'financial_category_id' => 'required|exists:financial_categories,id',
            'is_active' => 'boolean',
        ]);

        $data['amount'] = $data['payment_amount'];
        unset($data['payment_amount']);

        $data['user_id'] = Auth::id();
        $data['created_by'] = Auth::id();

        Subscription::create($data);

        return redirect()->back()->with('success', 'Subscription created successfully');
    }

    public function update(Request $request, Subscription $subscription)
    {
        if ($subscription->user_id !== Auth::id()) {
            abort(403);
        }

        $data = $request->validate([
            'subscription_name' => 'required|string|max:255',
            'payment_amount' => 'required|numeric|min:0',
            'billing_cycle_id' => 'required|exists:parameter_details,id',
            'next_billing_date' => 'required|date',
            'financial_account_id' => 'required|exists:users_accounts,id',
            'financial_category_id' => 'required|exists:financial_categories,id',
            'is_active' => 'boolean',
        ]);

        $data['amount'] = $data['payment_amount'];
        unset($data['payment_amount']);

        $data['updated_by'] = Auth::id();

        $subscription->update($data);

        return redirect()->back()->with('success', 'Subscription updated successfully');
    }

    public function destroy(Subscription $subscription)
    {
        if ($subscription->user_id !== Auth::id()) {
            abort(403);
        }

        $subscription->delete();

        return redirect()->back()->with('success', 'Subscription deleted successfully');
    }

    public function toggleStatus(Subscription $subscription)
    {
        if ($subscription->user_id !== Auth::id()) {
            abort(403);
        }

        $subscription->update([
            'is_active' => !$subscription->is_active,
            'updated_by' => Auth::id(),
        ]);

        return redirect()->back()->with('success', 'Subscription status updated');
    }

    public function bulkDestroy(Request $request)
    {
        $ids = $request->input('ids', []);
        
        if (empty($ids)) {
            return redirect()->back();
        }

        Subscription::where('user_id', Auth::id())
            ->whereIn('id', $ids)
            ->delete();

        return redirect()->back()->with('success', count($ids) . ' subscriptions deleted successfully');
    }

    public function pay(Subscription $subscription, SubscriptionPaymentService $service)
    {
        if ($subscription->user_id !== Auth::id()) {
            abort(403);
        }

        try {
            $service->processPayment($subscription);
            return redirect()->back()->with('success', 'Pembayaran berhasil diproses');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Gagal memproses pembayaran: ' . $e->getMessage());
        }
    }
}
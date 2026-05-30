<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\UserAccount;
use App\Models\ParameterDetail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function index()
    {
        $user_id = auth()->id();
        
        $transactions = Transaction::with(['user', 'category', 'account', 'toAccount', 'transactionType'])
            ->where('user_id', $user_id)
            ->latest()
            ->get();

        return response()->json($transactions);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'financial_account_id' => ['required', 'exists:users_accounts,id'],
            'financial_category_id' => ['required', 'exists:financial_categories,id'],
            'transaction_type_id' => ['required', 'exists:parameter_details,id'],
            'amount' => ['required', 'numeric', 'min:1'],
            'description' => ['nullable', 'string'],
            'transaction_date' => ['required', 'date'],
        ]);

        $account = UserAccount::where('id', $validated['financial_account_id'])
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $type = ParameterDetail::findOrFail($validated['transaction_type_id']);

        DB::transaction(function () use ($validated, $account, $type) {
            Transaction::create([
                'user_id' => auth()->id(),
                'financial_account_id' => $validated['financial_account_id'],
                'financial_category_id' => $validated['financial_category_id'],
                'transaction_type_id' => $validated['transaction_type_id'],
                'amount' => $validated['amount'],
                'description' => $validated['description'],
                'transaction_date' => $validated['transaction_date'],
                'created_by' => auth()->id(),
            ]);

            if ($type->code === 'EXPENSE') {
                $account->decrement('balance', $validated['amount']);
            } elseif ($type->code === 'INCOME') {
                $account->increment('balance', $validated['amount']);
            }
        });

        return redirect()->back()->with('success', 'Transaksi berhasil disimpan');
    }

    public function transfer(Request $request)
    {
        $validated = $request->validate([
            'from_financial_account_id' => ['required', 'exists:users_accounts,id'],
            'to_financial_account_id' => ['required', 'exists:users_accounts,id', 'different:from_financial_account_id'],
            'transaction_type_id' => ['required', 'exists:parameter_details,id'],
            'amount' => ['required', 'numeric', 'min:1'],
            'description' => ['nullable', 'string'],
            'transaction_date' => ['required', 'date'],
        ]);

        $fromAccount = UserAccount::where('id', $validated['from_financial_account_id'])
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $toAccount = UserAccount::where('id', $validated['to_financial_account_id'])
            ->where('user_id', auth()->id())
            ->firstOrFail();

        DB::transaction(function () use ($validated, $fromAccount, $toAccount) {
            // 1. Create Source Transaction (Pengirim)
            $t1 = Transaction::create([
                'user_id' => auth()->id(),
                'financial_account_id' => $validated['from_financial_account_id'],
                'to_financial_account_id' => $validated['to_financial_account_id'],
                'transaction_type_id' => $validated['transaction_type_id'],
                'amount' => $validated['amount'],
                'description' => $validated['description'],
                'transaction_date' => $validated['transaction_date'],
                'created_by' => auth()->id(),
            ]);

            // 2. Create Destination Transaction (Penerima)
            $t2 = Transaction::create([
                'user_id' => auth()->id(),
                'financial_account_id' => $validated['to_financial_account_id'],
                'to_financial_account_id' => $validated['from_financial_account_id'],
                'transaction_type_id' => $validated['transaction_type_id'],
                'amount' => $validated['amount'],
                'description' => $validated['description'],
                'transaction_date' => $validated['transaction_date'],
                'created_by' => auth()->id(),
            ]);

            // 3. Update References
            // Format New: TRS 2026-04 (01-02)
            // Format Old: TRX 001-002
            
            $id1 = $t1->transaction_id;
            $id2 = $t2->transaction_id;

            if (str_contains($id1, 'TRS ')) {
                $parts1 = explode('-', $id1);
                $parts2 = explode('-', $id2);
                $dateParts = explode('-', explode(' ', $id1)[1]);
                
                $yearMonth = $dateParts[0] . '-' . $dateParts[1];
                $num1 = end($parts1);
                $num2 = end($parts2);
                
                $reference = "TRS {$yearMonth} ({$num1}-{$num2})";
            } else {
                $num1 = explode('-', $id1)[1];
                $num2 = explode('-', $id2)[1];
                $reference = "TRX {$num1}-{$num2}";
            }

            $t1->update(['reference' => $reference]);
            $t2->update(['reference' => $reference]);

            // 4. Update Balances
            $fromAccount->decrement('balance', $validated['amount']);
            $toAccount->increment('balance', $validated['amount']);
        });

        return redirect()->back()->with('success', 'Transfer berhasil diproses');
    }

    public function update(Request $request, Transaction $transaction)
    {
        // ... (Keep existing update logic for now, though it might need review for pairs)
        // For now focusing on store/transfer/destroy as requested for the new features.

        if ($transaction->user_id !== auth()->id()) {
            abort(403);
        }

        $isTransfer = $transaction->transactionType->code === 'TRANSFER';

        $rules = [
            'transaction_type_id' => ['required', 'exists:parameter_details,id'],
            'amount' => ['required', 'numeric', 'min:1'],
            'description' => ['nullable', 'string'],
            'transaction_date' => ['required', 'date'],
        ];

        if ($request->input('transaction_type_id') == ParameterDetail::where('code', 'TRANSFER')->value('id') || $isTransfer) {
            $rules['from_financial_account_id'] = ['required', 'exists:users_accounts,id'];
            $rules['to_financial_account_id'] = ['required', 'exists:users_accounts,id', 'different:from_financial_account_id'];
        } else {
            $rules['financial_account_id'] = ['required', 'exists:users_accounts,id'];
            $rules['financial_category_id'] = ['required', 'exists:financial_categories,id'];
        }

        $validated = $request->validate($rules);

        DB::transaction(function () use ($validated, $transaction, $isTransfer) {
            $partner = null;

            if ($isTransfer && $transaction->reference) {
                $ref = $transaction->reference;
                $partnerFullId = null;

                if (str_contains($ref, 'TRX ')) {
                    $refClean = str_replace('TRX ', '', $ref);
                    $parts = explode('-', $refClean);
                    if (count($parts) > 1) {
                        $myIdText = explode('-', $transaction->transaction_id)[1] ?? null;
                        if ($myIdText) {
                            $partnerIdText = $parts[0] == $myIdText ? $parts[1] : $parts[0];
                            $partnerFullId = 'TRX-' . $partnerIdText;
                        }
                    }
                } elseif (str_contains($ref, 'TRS ')) {
                    preg_match('/TRS (\d{4}-\d{2}) \((\d+)-(\d+)\)/', $ref, $matches);
                    if (count($matches) === 4) {
                        $datePart = $matches[1];
                        $num1 = $matches[2];
                        $num2 = $matches[3];
                        
                        $myParts = explode('-', $transaction->transaction_id);
                        $myNum = end($myParts);
                        
                        $partnerNum = ($num1 == $myNum) ? $num2 : $num1;
                        $partnerFullId = "TRS {$datePart}-" . str_pad($partnerNum, 2, '0', STR_PAD_LEFT);
                    }
                }

                if ($partnerFullId) {
                    $partner = Transaction::where('user_id', $transaction->user_id)
                        ->where('transaction_id', $partnerFullId)
                        ->first();
                }
            }

            // 1. Rollback old balance
            if ($isTransfer) {
                $sourceTransaction = $transaction;
                if ($partner) {
                    $sourceTransaction = $transaction->id < $partner->id ? $transaction : $partner;
                }

                if ($sourceTransaction->financial_account_id) {
                    UserAccount::where('id', $sourceTransaction->financial_account_id)->increment('balance', $sourceTransaction->amount);
                }
                if ($sourceTransaction->to_financial_account_id) {
                    UserAccount::where('id', $sourceTransaction->to_financial_account_id)->decrement('balance', $sourceTransaction->amount);
                }
            } else {
                if ($transaction->transactionType->code === 'EXPENSE') {
                    UserAccount::where('id', $transaction->financial_account_id)->increment('balance', $transaction->amount);
                } elseif ($transaction->transactionType->code === 'INCOME') {
                    UserAccount::where('id', $transaction->financial_account_id)->decrement('balance', $transaction->amount);
                }
            }

            // 2. Setup new data
            $newType = ParameterDetail::findOrFail($validated['transaction_type_id']);
            $isNewTransfer = $newType->code === 'TRANSFER';

            $updateData = [
                'transaction_type_id' => $validated['transaction_type_id'],
                'amount' => $validated['amount'],
                'description' => $validated['description'],
                'transaction_date' => $validated['transaction_date'],
                'updated_by' => auth()->id(),
            ];

            if ($isNewTransfer) {
                $updateData['financial_account_id'] = $validated['from_financial_account_id'];
                $updateData['to_financial_account_id'] = $validated['to_financial_account_id'];
                $updateData['financial_category_id'] = null; // Transfer has no category
            } else {
                $updateData['financial_account_id'] = $validated['financial_account_id'];
                $updateData['to_financial_account_id'] = null;
                $updateData['financial_category_id'] = $validated['financial_category_id'];
            }

            $transaction->update($updateData);

            // Update partner if exists and is a transfer
            if ($isNewTransfer && $partner) {
                $partnerUpdateData = [
                    'transaction_type_id' => $validated['transaction_type_id'],
                    'amount' => $validated['amount'],
                    'description' => $validated['description'],
                    'transaction_date' => $validated['transaction_date'],
                    'updated_by' => auth()->id(),
                    'financial_account_id' => $validated['to_financial_account_id'],
                    'to_financial_account_id' => $validated['from_financial_account_id'],
                    'financial_category_id' => null,
                ];
                $partner->update($partnerUpdateData);
            }

            // 3. Apply new balance
            if ($isNewTransfer) {
                UserAccount::where('id', $validated['from_financial_account_id'])->decrement('balance', $validated['amount']);
                UserAccount::where('id', $validated['to_financial_account_id'])->increment('balance', $validated['amount']);
            } else {
                if ($newType->code === 'EXPENSE') {
                    UserAccount::where('id', $validated['financial_account_id'])->decrement('balance', $validated['amount']);
                } elseif ($newType->code === 'INCOME') {
                    UserAccount::where('id', $validated['financial_account_id'])->increment('balance', $validated['amount']);
                }
            }
        });

        return redirect()->back()->with('success', 'Transaksi berhasil diperbarui');
    }

   public function destroy(Transaction $transaction)
{
    if ($transaction->user_id !== auth()->id()) {
        abort(403);
    }

    DB::transaction(function () use ($transaction) {
        $transaction->load('transactionType');
        $typeCode = optional($transaction->transactionType)->code;

        if ($typeCode === 'TRANSFER') {
            $partner = null;

            if ($transaction->reference) {
                $ref = $transaction->reference;
                $partnerFullId = null;

                if (str_contains($ref, 'TRX ')) {
                    $refClean = str_replace('TRX ', '', $ref);
                    $parts = explode('-', $refClean);
                    if (count($parts) > 1) {
                        $myIdText = explode('-', $transaction->transaction_id)[1] ?? null;
                        if ($myIdText) {
                            $partnerIdText = $parts[0] == $myIdText ? $parts[1] : $parts[0];
                            $partnerFullId = 'TRX-' . $partnerIdText;
                        }
                    }
                } elseif (str_contains($ref, 'TRS ')) {
                    preg_match('/TRS (\d{4}-\d{2}) \((\d+)-(\d+)\)/', $ref, $matches);
                    if (count($matches) === 4) {
                        $datePart = $matches[1];
                        $num1 = $matches[2];
                        $num2 = $matches[3];
                        
                        $myParts = explode('-', $transaction->transaction_id);
                        $myNum = end($myParts);
                        
                        $partnerNum = ($num1 == $myNum) ? $num2 : $num1;
                        $partnerFullId = "TRS {$datePart}-" . str_pad($partnerNum, 2, '0', STR_PAD_LEFT);
                    }
                }

                if ($partnerFullId) {
                    $partner = Transaction::where('user_id', $transaction->user_id)
                        ->where('transaction_id', $partnerFullId)
                        ->first();
                }
            }

            // Tentukan transaksi utama (pengirim) = yang dibuat lebih dulu
            $sourceTransaction = $transaction;

            if ($partner) {
                $sourceTransaction = $transaction->id < $partner->id ? $transaction : $partner;
            }

            // Rollback saldo berdasarkan baris pengirim
            if ($sourceTransaction->financial_account_id) {
                UserAccount::where('id', $sourceTransaction->financial_account_id)
                    ->increment('balance', $sourceTransaction->amount);
            }

            if ($sourceTransaction->to_financial_account_id) {
                UserAccount::where('id', $sourceTransaction->to_financial_account_id)
                    ->decrement('balance', $sourceTransaction->amount);
            }
        } else {
            if ($typeCode === 'EXPENSE' && $transaction->financial_account_id) {
                UserAccount::where('id', $transaction->financial_account_id)
                    ->increment('balance', $transaction->amount);
            } elseif ($typeCode === 'INCOME' && $transaction->financial_account_id) {
                UserAccount::where('id', $transaction->financial_account_id)
                    ->decrement('balance', $transaction->amount);
            }
        }

        $transaction->delete();
    });

    return redirect()->back()->with('success', 'Transaksi berhasil dihapus');
}
}
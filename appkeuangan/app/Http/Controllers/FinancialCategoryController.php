<?php

namespace App\Http\Controllers;

use App\Models\FinancialCategory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class FinancialCategoryController extends Controller
{
    public function index()
    {
        return FinancialCategory::with(['transactionType', 'account'])
            ->where('user_id', Auth::id())
            ->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'category_name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('financial_categories')->where(function ($query) use ($request) {
                    return $query->where('user_id', Auth::id())
                                 ->where('transaction_type_id', $request->transaction_type_id)
                                 ->whereNull('deleted_at');
                })
            ],
            'transaction_type_id' => 'required|exists:parameter_details,id',
        ], [
            'category_name.unique' => 'Nama kategori sudah digunakan untuk tipe transaksi ini.'
        ]);

        $data['user_id'] = Auth::id();
        $data['created_by'] = Auth::id();
        $data['user_account_id'] = null; // Always null as per user's latest request

        FinancialCategory::create($data);

        return redirect()->back()->with('success', 'Kategori berhasil ditambahkan');
    }

    public function update(Request $request, FinancialCategory $category)
    {
        if ($category->user_id !== Auth::id()) abort(403);

        $data = $request->validate([
            'category_name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('financial_categories')->where(function ($query) use ($request) {
                    return $query->where('user_id', Auth::id())
                                 ->where('transaction_type_id', $request->transaction_type_id)
                                 ->whereNull('deleted_at');
                })->ignore($category->id)
            ],
            'transaction_type_id' => 'required|exists:parameter_details,id',
        ], [
            'category_name.unique' => 'Nama kategori sudah digunakan untuk tipe transaksi ini.'
        ]);

        $data['updated_by'] = Auth::id();
        $data['user_account_id'] = null; // Ensure it stays null

        $category->update($data);

        return redirect()->back()->with('success', 'Kategori berhasil diperbarui');
    }

    public function destroy(FinancialCategory $category)
    {
        if ($category->user_id !== Auth::id()) abort(403);
        
        // Don't allow deleting master categories?
        if ($category->parameter_detail_id) {
            return redirect()->back()->with('error', 'Kategori bawaan tidak dapat dihapus');
        }

        $category->delete();

        return redirect()->back()->with('success', 'Kategori berhasil dihapus');
    }
}
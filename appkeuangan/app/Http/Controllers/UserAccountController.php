<?php

namespace App\Http\Controllers;

use App\Models\UserAccount;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class UserAccountController extends Controller
{
    public function index()
    {
        $accounts = UserAccount::where('user_id', Auth::id())
            ->latest()
            ->get();

        return response()->json($accounts);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'account_name' => ['required','string','max:255'],
            'account_type_id' => ['required','exists:parameter_details,id'],
            'provider' => ['nullable','string','max:255'],
            'balance' => ['nullable','numeric'],
            'color' => ['nullable','string','max:255']
        ]);

        $data['user_id'] = Auth::id();
        $data['created_by'] = Auth::id();

        UserAccount::create($data);

        return redirect()->back()->with('success', 'Akun berhasil ditambahkan');
    }

    public function update(Request $request, UserAccount $account)
    {
        if ($account->user_id !== Auth::id()) abort(403);

        $data = $request->validate([
            'account_name' => ['required','string','max:255'],
            'account_type_id' => ['required','exists:parameter_details,id'],
            'provider' => ['nullable','string','max:255'],
            'balance' => ['nullable','numeric'],
            'color' => ['nullable','string','max:255']
        ]);

        $diff = collect($data)->has('balance') ? $data['balance'] - $account->balance : 0;

        $data['updated_by'] = Auth::id();

        $account->update($data);

        return redirect()->back()->with('success', 'Akun berhasil diperbarui');
    }

    public function destroy(UserAccount $account)
    {
        if ($account->user_id !== Auth::id()) abort(403);

        $account->delete();

        return redirect()->back()->with('success', 'Akun berhasil dihapus');
    }
}
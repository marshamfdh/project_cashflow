<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $perPage = $request->get('per_page', 10);
        $search = $request->get('search');
        $roles = Role::orderBy('name')->get();

        $mapUser = fn (User $user) => [
            'id'            => $user->id,
            'name'          => $user->name,
            'email'         => $user->email,
            'avatar'        => $user->avatar,
            'gender'        => $user->gender,
            'tanggal_lahir' => $user->tanggal_lahir,
            'phone_number'  => $user->phone_number,
            'status'        => (bool) $user->status,
            'is_verified'   => !is_null($user->email_verified_at),
            'role'           => $user->roles->first()?->name,
            'created_at'    => $user->created_at?->format('Y-m-d H:i'),
            'deleted_at'    => $user->deleted_at,
        ];

        $status = $request->get('status');
        $statusArray = is_array($status) ? $status : ($status !== null ? explode(',', $status) : []);
        $sort = $request->get('sort', 'created_at');
        $direction = $request->get('direction', 'desc');

        $query = User::query()->whereNull('deleted_at');
        $trashQuery = User::onlyTrashed();

        // Handle sorting
        $sortableColumns = ['name', 'email', 'status', 'phone_number', 'created_at'];
        if (in_array($sort, $sortableColumns)) {
            $query->orderBy($sort, $direction);
            $trashQuery->orderBy($sort, $direction);
        } else {
            $query->latest();
            $trashQuery->latest();
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
            $trashQuery->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if (!empty($statusArray)) {
            $boolStatus = array_map(fn($v) => $v === 'true' || $v === '1', $statusArray);
            $query->whereIn('status', $boolStatus);
            $trashQuery->whereIn('status', $boolStatus);
        }

        // Global status counts (without status filter applied, but with search applied)
        $countQuery = User::query()->whereNull('deleted_at');
        $trashCountQuery = User::onlyTrashed();

        if ($search) {
            $countQuery->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
            $trashCountQuery->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $activeStatusCounts = [
            'aktif' => (clone $countQuery)->where('status', true)->count(),
            'nonaktif' => (clone $countQuery)->where('status', false)->count(),
        ];

        $trashStatusCounts = [
            'aktif' => (clone $trashCountQuery)->where('status', true)->count(),
            'nonaktif' => (clone $trashCountQuery)->where('status', false)->count(),
        ];

        return Inertia::render('Users/Index', [
            'users' => $query
                ->with('roles') 
                ->paginate($perPage)
                ->through($mapUser)
                ->withQueryString(),

            'trash' => $trashQuery
                ->with('roles') 
                ->paginate($perPage)
                ->through($mapUser)
                ->withQueryString(),

            'authUserId' => auth()->id(),
            'roles' => $roles,
            'activeStatusCounts' => $activeStatusCounts,
            'trashStatusCounts' => $trashStatusCounts,
            'tab' => $request->get('tab', 'active'),
            'sort' => $sort,
            'direction' => $direction,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'           => 'required|string|max:255',
            'email'          => 'required|email|max:255|unique:users',
            'password'       => 'required|string|min:8|confirmed',
            'avatar'         => 'nullable|image|max:2048', // Max 2MB
            'gender'         => 'nullable|in:male,female',
            'tanggal_lahir'  => 'nullable|date',
            'phone_number'   => 'nullable|string|max:20',
            'status'         => 'required|boolean',
            'is_verified'    => 'required|boolean',
            'role'           => 'required|string|exists:roles,name',
        ]);

        $avatarPath = null;
        if ($request->hasFile('avatar')) {
            $avatarPath = $request->file('avatar')->store('avatars', 'public');
        }

        $user = User::create([
            'name'              => $validated['name'],
            'email'             => $validated['email'],
            'password'          => $validated['password'], // auto-hashed (cast)
            'avatar'            => $avatarPath,
            'gender'            => $validated['gender'],
            'tanggal_lahir'     => $validated['tanggal_lahir'],
            'phone_number'      => $validated['phone_number'],
            'status'            => $validated['status'],
            'email_verified_at' => $validated['is_verified'] ? now() : null,
        ]);

        $user->assignRole($validated['role']);

        return redirect()
            ->route('users')
            ->with('success', 'User berhasil ditambahkan');
    }

    public function edit(User $user): Response
    {
        return Inertia::render('Users/Edit', [
            'user' => [
                'id'            => $user->id,
                'name'          => $user->name,
                'email'         => $user->email,
                'avatar'        => $user->avatar,
                'gender'        => $user->gender,
                'tanggal_lahir' => $user->tanggal_lahir,
                'phone_number'  => $user->phone_number,
                'status'        => (bool) $user->status,
                'is_verified'   => !is_null($user->email_verified_at),
            ],
        ]);
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name'           => 'required|string|max:255',
            'email'          => 'required|email|max:255|unique:users,email,' . $user->id,
            'avatar'         => 'nullable|image|max:2048',
            'remove_avatar'  => 'nullable|boolean',
            'gender'         => 'nullable|in:male,female',
            'tanggal_lahir'  => 'nullable|date',
            'phone_number'   => 'nullable|string|max:20',
            'status'         => 'required|boolean',
            'is_verified'    => 'required|boolean',
            'role'           => 'required|string|exists:roles,name',
            'current_password' => 'nullable|required_with:new_password',
            'new_password'     => 'nullable|min:8|confirmed',
        ]);

        $updateData = [
            'name'              => $validated['name'],
            'email'             => $validated['email'],
            'gender'            => $validated['gender'],
            'tanggal_lahir'     => $validated['tanggal_lahir'],
            'phone_number'      => $validated['phone_number'],
            'status'            => $validated['status'],
            'email_verified_at' => $validated['is_verified']
                ? ($user->email_verified_at ?? now())
                : null,
        ];

        if ($request->boolean('remove_avatar')) {
            if ($user->avatar) {
                Storage::disk('public')->delete($user->avatar);
            }
            $updateData['avatar'] = null;
        } elseif ($request->hasFile('avatar')) {
            // Delete old avatar if exists
            if ($user->avatar) {
                Storage::disk('public')->delete($user->avatar);
            }
            $path = $request->file('avatar')->store('avatars', 'public');
            $updateData['avatar'] = $path;
        }

        $user->update($updateData);

        $user->syncRoles([$validated['role']]); 

        if ($request->filled('new_password')) {
            if (!Hash::check($request->current_password, $user->password)) {
                return back()->withErrors([
                    'current_password' => 'Password lama salah',
                ]);
            }

            $user->update([
                'password' => $request->new_password, // auto-hashed
            ]);
        }

        return redirect()
            ->route('users')
            ->with('success', 'User berhasil diperbarui');
    }

    public function destroy(User $user)
    {
        if ($user->id === auth()->id()) {
            abort(403, 'Tidak bisa menghapus akun sendiri');
        }

        $user->delete();

        return back()->with('success', 'User berhasil dihapus');
    }

    public function restore(int $id)
    {
        User::onlyTrashed()->findOrFail($id)->restore();

        return redirect()
            ->route('users')
            ->with('success', 'User berhasil direstore');
    }

    public function forceDelete(int $id)
    {
        $user = User::onlyTrashed()->findOrFail($id);

        if ($user->avatar) {
            Storage::disk('public')->delete($user->avatar);
        }

        $user->forceDelete();

        return back()->with('success', 'User dihapus permanen');
    }
}

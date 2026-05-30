<?php

namespace App\Http\Controllers\Configuration;

use App\Http\Controllers\Controller;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleController extends Controller
{
    /**
     * List roles
     */
    public function index(): Response
    {
        return Inertia::render('Configuration/Roles/Index', [
            'roles' => Role::with('permissions')
                ->orderBy('name')
                ->get()
                ->map(fn ($role) => [
                    'id' => $role->id,
                    'name' => $role->name,
                    'permissions_count' => $role->permissions->count(),
                ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Configuration/Roles/Create', [
            'permissions' => Permission::orderBy('name')
                ->get()
                ->groupBy(fn ($p) => explode('.', $p->name)[0]),
        ]);
    }

    /**
     * Show edit role page
     */
    public function edit(Role $role): Response
    {
        return Inertia::render('Configuration/Roles/Edit', [
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions' => $role->permissions->pluck('name'),
            ],

            // group permission: menu.*, user.*, role.*
            'permissions' => Permission::orderBy('name')
                ->get()
                ->groupBy(fn ($p) => explode('.', $p->name)[0]),
        ]);
    }

    /**
     * Update role permissions
     */
    public function update(Request $request, Role $role)
    {
        $validated = $request->validate([
            'permissions' => 'array',
            'permissions.*' => 'string|exists:permissions,name',
        ]);

        $role->syncPermissions($validated['permissions'] ?? []);

        return redirect()
            ->route('roles.edit', $role)
            ->with('success', 'Role berhasil diupdate');
    }

    /**
     * Create role
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:50|unique:roles,name',
            'permissions' => 'array',
            'permissions.*' => 'string|exists:permissions,name',
        ]);

        $role = Role::create([
            'name' => $validated['name'],
            'guard_name' => 'web',
        ]);

        // Assign permissions jika ada
        if (!empty($validated['permissions'])) {
            $role->syncPermissions($validated['permissions']);
        }

        return redirect()
            ->route('roles.index')
            ->with('success', 'Role berhasil ditambahkan');
    }


    /**
     * Delete role
     */
    public function destroy(Role $role)
    {
        if ($role->name === 'admin') {
            abort(403, 'Admin role cannot be deleted');
        }

        $role->delete();

        return back()->with('success', 'Role berhasil dihapus');
    }
}

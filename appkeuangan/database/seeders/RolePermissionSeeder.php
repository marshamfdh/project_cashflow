<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        // reset permission cache
        app(PermissionRegistrar::class)->forgetCachedPermissions();

            $permissions = [
            // USER
            'user.view',
            'user.create',
            'user.edit',
            'user.delete',
            'user.restore',
            'user.force-delete',

            // MENU
            'menu.dashboard',
            'menu.user',
            'menu.transaksi',
            'menu.anggaran',
            'menu.analitik',
            'menu.tabungan',
            'menu.hutang',
            'menu.langganan',
            'menu.account',
            'menu.category',
            'menu.configuration',

            // ROLE
            'role.view',
            'role.create',
            'role.edit',
            'role.delete',

            // PERMISSION
            'permission.view',
            'permission.create',
            'permission.edit',
            'permission.delete',

            // MASTER DATA
            'master-data.view',
            'master-data.create',
            'master-data.edit',
            'master-data.delete',
            'master-data.restore',
'master-data.force-delete',

            // TRANSAKSI
            'transaksi.view',
            'transaksi.create',
            'transaksi.edit',
            'transaksi.delete',

            // ACCOUNT
            'account.view',
            'account.create',
            'account.edit',
            'account.delete',

            // CATEGORY
            'category.view',
            'category.create',
            'category.edit',
            'category.delete',

            // TABUNGAN
            'tabungan.view',
            'tabungan.create',
            'tabungan.edit',
            'tabungan.delete',

            // ANGGARAN
            'anggaran.view',
            'anggaran.create',
            'anggaran.edit',
            'anggaran.delete',

            // HUTANG
            'hutang.view',
            'hutang.create',
            'hutang.edit',
            'hutang.delete',

            // LANGGANAN
            'langganan.view',
            'langganan.create',
            'langganan.edit',
            'langganan.delete',

            //CONFIGURATION
            'configuration.view',
            'configuration.create',
            'configuration.edit',
            'configuration.delete',

        ];


        foreach ($permissions as $permission) {
            Permission::firstOrCreate([
                'name' => $permission,
                'guard_name' => 'web',
            ]);
        }

        // roles
        $admin = Role::firstOrCreate([
            'name' => 'admin',
            'guard_name' => 'web',
        ]);

        $user = Role::firstOrCreate([
            'name' => 'user',
            'guard_name' => 'web',
        ]);

        // assign permissions
        $admin->syncPermissions(Permission::all());
        $user->syncPermissions([
            'menu.dashboard',
            'menu.transaksi',
            'menu.anggaran',
            'menu.analitik',
            'menu.tabungan',
            'menu.hutang',
            'menu.langganan',
            'menu.account',
            'menu.category',

            // TRANSAKSI
            'transaksi.view',
            'transaksi.create',
            'transaksi.edit',
            'transaksi.delete',

            // ACCOUNT
            'account.view',
            'account.create',
            'account.edit',
            'account.delete',

            // CATEGORY
            'category.view',
            'category.create',
            'category.edit',
            'category.delete',

           // TABUNGAN
            'tabungan.view',
            'tabungan.create',
            'tabungan.edit',
            'tabungan.delete',

            // ANGGARAN
            'anggaran.view',
            'anggaran.create',
            'anggaran.edit',
            'anggaran.delete',

            // HUTANG
            'hutang.view',
            'hutang.create',
            'hutang.edit',
            'hutang.delete',

             // LANGGANAN
            'langganan.view',
            'langganan.create',
            'langganan.edit',
            'langganan.delete',
    ]);

    }
}
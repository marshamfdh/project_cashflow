<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\ParameterMaster;
use App\Models\ParameterDetail;

class MasterDataSeeder extends Seeder
{
    public function run(): void
    {
        // =========================
        // Helpers (anti double + handle soft deletes)
        // =========================
        $upsertMaster = function (string $name): ParameterMaster {
            $m = ParameterMaster::withTrashed()->firstOrCreate(['name' => $name]);
            if (method_exists($m, 'trashed') && $m->trashed()) $m->restore();
            return $m;
        };

        $upsertDetailByCode = function (int $masterId, string $code, array $data): ParameterDetail {
            $defaults = [
                'parent_id' => null,
                'label' => null,
                'icon' => null,
                'value1' => null,
                'value2' => null,
                'value3' => null,
                'description' => null,
                'order_number' => null,
                'is_default' => false,
                'is_main' => true,
            ];

            $d = ParameterDetail::withTrashed()->updateOrCreate(
                ['parameter_master_id' => $masterId, 'code' => $code],
                array_merge($defaults, $data)
            );

            if (method_exists($d, 'trashed') && $d->trashed()) $d->restore();
            return $d;
        };

        $upsertCategory = function (int $masterId, int $parentId, string $label, array $data): ParameterDetail {
            $defaults = [
                'code' => null,
                'icon' => null,
                'value1' => null,
                'value2' => null,
                'value3' => null,
                'description' => null,
                'order_number' => null,
                'is_default' => false,
                'is_main' => true,
            ];

            $d = ParameterDetail::withTrashed()->updateOrCreate(
                ['parameter_master_id' => $masterId, 'parent_id' => $parentId, 'label' => $label],
                array_merge($defaults, $data)
            );

            if (method_exists($d, 'trashed') && $d->trashed()) $d->restore();
            return $d;
        };

        // =========================
        // 1. USER STATUS
        // =========================
        $userStatus = $upsertMaster('USER_STATUS');

        $upsertDetailByCode($userStatus->id, 'ACTIVE', [
            'label' => 'Aktif',
            'icon' => 'UserCheck',
            'value1' => 'Active User',
            'description' => 'User active',
            'order_number' => 1,
            'is_default' => true,
            'is_main' => true,
        ]);

        $upsertDetailByCode($userStatus->id, 'INACTIVE', [
            'label' => 'Nonaktif',
            'icon' => 'UserX',
            'value1' => 'Inactive User',
            'description' => 'User inactive',
            'order_number' => 2,
            'is_default' => false,
            'is_main' => true,
        ]);

        // =========================
        // 2. TRANSACTION TYPE
        // =========================
        $transactionType = $upsertMaster('TRANSACTION_TYPE');

        $incomeType = $upsertDetailByCode($transactionType->id, 'INCOME', [
            'label' => 'Pemasukan',
            'icon' => 'ArrowDownCircle',
            'value1' => 'Revenue',
            'value2' => '#22c55e',
            'description' => 'Income',
            'order_number' => 1,
            'is_default' => false,
            'is_main' => true,
        ]);

        $expenseType = $upsertDetailByCode($transactionType->id, 'EXPENSE', [
            'label' => 'Pengeluaran',
            'icon' => 'ArrowUpCircle',
            'value1' => 'Cost',
            'value2' => '#ef4444',
            'description' => 'Expense',
            'order_number' => 2,
            'is_default' => true,
            'is_main' => true,
        ]);

        $transferType = $upsertDetailByCode($transactionType->id, 'TRANSFER', [
            'label' => 'Transfer',
            'icon' => 'ArrowRightLeft',
            'value1' => 'Transfer',
            'value2' => '#3b82f6',
            'description' => 'Transfer antar akun',
            'order_number' => 3,
            'is_default' => false,
            'is_main' => true,
        ]);

        // =========================
        // 3. ACCOUNT TYPE
        // =========================
        $accountType = $upsertMaster('ACCOUNT_TYPE');

        $upsertDetailByCode($accountType->id, 'CASH', [
            'label' => 'Tunai',
            'icon' => 'Wallet',
            'value1' => 'Cash Account',
            'description' => 'Cash',
            'order_number' => 1,
            'is_default' => true,
            'is_main' => true,
        ]);

        $upsertDetailByCode($accountType->id, 'BANK', [
            'label' => 'Bank',
            'icon' => 'Building2',
            'value1' => 'Bank Account',
            'description' => 'Bank',
            'order_number' => 2,
            'is_default' => false,
            'is_main' => true,
        ]);

        $upsertDetailByCode($accountType->id, 'EWALLET', [
            'label' => 'E-Wallet',
            'icon' => 'CreditCard',
            'value1' => 'E-Wallet Account',
            'description' => 'E-Wallet',
            'order_number' => 3,
            'is_default' => false,
            'is_main' => true,
        ]);

        // =========================
        // 4. BUDGET PERIOD
        // =========================
        $budgetPeriod = $upsertMaster('BUDGET_PERIOD');

        $upsertDetailByCode($budgetPeriod->id, 'MONTHLY', [
            'label' => 'Bulanan',
            'order_number' => 1,
            'is_default' => true,
            'is_main' => true,
        ]);

        $upsertDetailByCode($budgetPeriod->id, 'YEARLY', [
            'label' => 'Tahunan',
            'order_number' => 2,
            'is_default' => false,
            'is_main' => true,
        ]);

        // =========================
        // 5. USER ROLE
        // =========================
        $userRole = $upsertMaster('USER_ROLE');

        $upsertDetailByCode($userRole->id, 'ADMIN', [
            'label' => 'Administrator',
            'order_number' => 1,
            'is_default' => false,
            'is_main' => true,
        ]);

        $upsertDetailByCode($userRole->id, 'USER', [
            'label' => 'User',
            'order_number' => 2,
            'is_default' => false,
            'is_main' => true,
        ]);

        // =========================
        // Extra masters biar UI gak kosong
        // =========================
        $billingCycle = $upsertMaster('BILLING_CYCLE');
        $upsertDetailByCode($billingCycle->id, 'MONTHLY', ['label' => 'Bulanan', 'order_number' => 1, 'is_default' => true]);
        $upsertDetailByCode($billingCycle->id, 'YEARLY',  ['label' => 'Tahunan', 'order_number' => 2]);

        $debtType = $upsertMaster('DEBT_TYPE');
        $upsertDetailByCode($debtType->id, 'DEBT',       ['label' => 'Hutang',  'order_number' => 1]);
        $upsertDetailByCode($debtType->id, 'RECEIVABLE', ['label' => 'Piutang', 'order_number' => 2]);

        $savingsRole = $upsertMaster('SAVINGS_ROLE');
        $upsertDetailByCode($savingsRole->id, 'OWNER',  ['label' => 'Pemilik', 'order_number' => 1, 'is_default' => true]);
        $upsertDetailByCode($savingsRole->id, 'MEMBER', ['label' => 'Anggota', 'order_number' => 2]);

        $gender = $upsertMaster('GENDER');
        $upsertDetailByCode($gender->id, 'MALE',   ['label' => 'Laki-laki', 'order_number' => 1]);
        $upsertDetailByCode($gender->id, 'FEMALE', ['label' => 'Perempuan', 'order_number' => 2]);

        // =========================
        // 6. CATEGORY (children of transaction types)
        // =========================
        $categoryMaster = $upsertMaster('CATEGORY');

        $expenseCategories = [
            ['label' => 'Makanan & Minuman', 'icon' => 'UtensilsCrossed', 'value2' => '#f59e0b', 'value3' => '#fef3c7'],
            ['label' => 'Belanja Kebutuhan Rumah Tangga', 'icon' => 'ShoppingCart', 'value2' => '#84cc16', 'value3' => '#ecfccb'],
            ['label' => 'Transportasi', 'icon' => 'Car', 'value2' => '#3b82f6', 'value3' => '#dbeafe'],
            ['label' => 'Bahan Bakar (BBM)', 'icon' => 'Fuel', 'value2' => '#0ea5e9', 'value3' => '#e0f2fe'],
            ['label' => 'Listrik, Air & Internet', 'icon' => 'Zap', 'value2' => '#14b8a6', 'value3' => '#ccfbf1'],
            ['label' => 'Pulsa & Paket Data', 'icon' => 'Smartphone', 'value2' => '#06b6d4', 'value3' => '#cffafe'],
            ['label' => 'Sewa Rumah / KPR', 'icon' => 'Home', 'value2' => '#a855f7', 'value3' => '#f3e8ff'],
            ['label' => 'Perawatan Rumah', 'icon' => 'Hammer', 'value2' => '#f97316', 'value3' => '#ffedd5'],
            ['label' => 'Perlengkapan Rumah Tangga', 'icon' => 'Package', 'value2' => '#22c55e', 'value3' => '#dcfce7'],
            ['label' => 'Biaya Kesehatan / Medis', 'icon' => 'HeartPulse', 'value2' => '#ef4444', 'value3' => '#fee2e2'],
            ['label' => 'Asuransi', 'icon' => 'Shield', 'value2' => '#6366f1', 'value3' => '#e0e7ff'],
            ['label' => 'Obat-obatan', 'icon' => 'Pill', 'value2' => '#ec4899', 'value3' => '#fce7f3'],
            ['label' => 'Hiburan', 'icon' => 'Gamepad2', 'value2' => '#8b5cf6', 'value3' => '#ede9fe'],
            ['label' => 'Makan di Luar', 'icon' => 'Utensils', 'value2' => '#f59e0b', 'value3' => '#fef3c7'],
            ['label' => 'Belanja', 'icon' => 'ShoppingBag', 'value2' => '#10b981', 'value3' => '#d1fae5'],
            ['label' => 'Perawatan Diri', 'icon' => 'Sparkles', 'value2' => '#fb7185', 'value3' => '#ffe4e6'],
            ['label' => 'Hobi', 'icon' => 'Palette', 'value2' => '#0ea5e9', 'value3' => '#e0f2fe'],
            ['label' => 'Pendidikan', 'icon' => 'GraduationCap', 'value2' => '#3b82f6', 'value3' => '#dbeafe'],
            ['label' => 'Kebutuhan Anak', 'icon' => 'Baby', 'value2' => '#22c55e', 'value3' => '#dcfce7'],
            ['label' => 'Hadiah & Donasi', 'icon' => 'Gift', 'value2' => '#a855f7', 'value3' => '#f3e8ff'],
            ['label' => 'Cicilan / Hutang', 'icon' => 'CreditCard', 'value2' => '#ef4444', 'value3' => '#fee2e2'],
            ['label' => 'Tabungan', 'icon' => 'PiggyBank', 'value2' => '#14b8a6', 'value3' => '#ccfbf1'],
            ['label' => 'Investasi', 'icon' => 'TrendingUp', 'value2' => '#8b5cf6', 'value3' => '#ede9fe'],
            ['label' => 'Liburan / Traveling', 'icon' => 'Plane', 'value2' => '#0ea5e9', 'value3' => '#e0f2fe'],
            ['label' => 'Dana Darurat', 'icon' => 'AlertTriangle', 'value2' => '#f97316', 'value3' => '#ffedd5'],
            ['label' => 'Lainnya', 'icon' => 'MoreHorizontal', 'value2' => '#64748b', 'value3' => '#f1f5f9'],
        ];

        $incomeCategories = [
            ['label' => 'Gaji', 'icon' => 'Wallet', 'value2' => '#10b981', 'value3' => '#d1fae5'],
            ['label' => 'Investasi', 'icon' => 'TrendingUp', 'value2' => '#8b5cf6', 'value3' => '#ede9fe'],
        ];

        foreach ($expenseCategories as $i => $cat) {
            $upsertCategory($categoryMaster->id, $expenseType->id, $cat['label'], [
                'icon' => $cat['icon'],
                'value2' => $cat['value2'] ?? null,
                'value3' => $cat['value3'] ?? null,
                'order_number' => $i + 1,
                'is_main' => true,
            ]);
        }

        $startIncomeOrder = count($expenseCategories) + 1;
        foreach ($incomeCategories as $i => $cat) {
            $upsertCategory($categoryMaster->id, $incomeType->id, $cat['label'], [
                'icon' => $cat['icon'],
                'value2' => $cat['value2'] ?? null,
                'value3' => $cat['value3'] ?? null,
                'order_number' => $startIncomeOrder + $i,
                'is_main' => true,
            ]);
        }

        // =========================
        // 7. ACCOUNT CARD COLOR
        // =========================
        $cardColorMaster = $upsertMaster('ACCOUNT_CARD_COLOR');
        $cardColors = [
            '#ff6467', '#ff8904', '#05df72', '#9ae600',
            '#00d5be', '#00bcff', '#51a2ff', '#c27aff',
            '#7c86ff', '#ed6aff', '#ff637e', '#99a1af'
        ];

        foreach ($cardColors as $index => $hex) {
            $upsertDetailByCode($cardColorMaster->id, $hex, [
                'label' => $hex,
                'value1' => $hex,
                'order_number' => $index + 1,
            ]);
        }
    }
}
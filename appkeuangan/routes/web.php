<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use Laravel\Fortify\Http\Controllers\AuthenticatedSessionController;

use App\Http\Controllers\UserController;
use App\Http\Controllers\BudgetController;
use App\Http\Controllers\SavingsController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\UserAccountController;
use App\Http\Controllers\FinancialCategoryController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\DebtController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AnalyticController;

use App\Http\Controllers\Configuration\RoleController;
use App\Http\Controllers\Configuration\PermissionController;
use App\Http\Controllers\Configuration\MasterDataController;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/
Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');


/*
|--------------------------------------------------------------------------
| Authenticated + Verified Routes
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified'])->group(function () {

    /*
    |--------------------------------------------------------------------------
    | Dashboard
    |--------------------------------------------------------------------------
    */
    Route::middleware('permission:menu.dashboard')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->name('dashboard');
    });


    /*
    |--------------------------------------------------------------------------
    | Transaksi
    |--------------------------------------------------------------------------
    */
    Route::middleware('permission:menu.transaksi')->group(function () {
        Route::get('/transaksi', function () {
            $user_id = auth()->id();

            app(\App\Actions\SyncFinancialCategoriesAction::class)->execute($user_id);

            return Inertia::render('Transactions/Index', [
                'cardColors' => \App\Models\ParameterDetail::whereHas('master', function ($q) {
                    $q->where('name', 'ACCOUNT_CARD_COLOR');
                })->orderBy('order_number')->get(),
                'accounts' => \App\Models\UserAccount::where('user_id', $user_id)->get(),
                'categories' => \App\Models\FinancialCategory::with(['transactionType', 'account'])->where('user_id', $user_id)->get(),
                'transactionTypes' => \App\Models\ParameterDetail::whereHas('master', function ($q) {
                    $q->where('name', 'TRANSACTION_TYPE');
                })->get(),
                'accountTypes' => \App\Models\ParameterDetail::whereHas('master', function ($q) {
                    $q->where('name', 'ACCOUNT_TYPE');
                })->get(),
                'transactions' => \App\Models\Transaction::with([
                        'user',
                        'category',
                        'account',
                        'toAccount',
                        'transactionType'
                    ])
                    ->where('user_id', $user_id)
                    ->latest()
                    ->get(),
            ]);
        })->name('transaksi');

        Route::get('/transaksi/data', [TransactionController::class, 'index'])
            ->name('transaksi.index');

        Route::post('/transaksi', [TransactionController::class, 'store'])
            ->middleware('permission:transaksi.create')
            ->name('transaksi.store');

        Route::post('/transaksi/transfer', [TransactionController::class, 'transfer'])
            ->middleware('permission:transaksi.create')
            ->name('transaksi.transfer');

        Route::put('/transaksi/{transaction}', [TransactionController::class, 'update'])
            ->middleware('permission:transaksi.edit')
            ->name('transaksi.update');

        Route::delete('/transaksi/{transaction}', [TransactionController::class, 'destroy'])
            ->middleware('permission:transaksi.delete')
            ->name('transaksi.destroy');
    });


    /*
    |--------------------------------------------------------------------------
    | Akun Keuangan
    |--------------------------------------------------------------------------
    */
    Route::middleware('permission:menu.account')->group(function () {
        Route::get('/accounts', [UserAccountController::class, 'index'])
            ->name('accounts.index');

        Route::post('/accounts', [UserAccountController::class, 'store'])
            ->middleware('permission:account.create')
            ->name('accounts.store');

        Route::put('/accounts/{account}', [UserAccountController::class, 'update'])
            ->middleware('permission:account.edit')
            ->name('accounts.update');

        Route::delete('/accounts/{account}', [UserAccountController::class, 'destroy'])
            ->middleware('permission:account.delete')
            ->name('accounts.destroy');
    });


    /*
    |--------------------------------------------------------------------------
    | Kategori Keuangan
    |--------------------------------------------------------------------------
    */
    Route::middleware('permission:menu.category')->group(function () {
        Route::get('/categories', [FinancialCategoryController::class, 'index'])
            ->name('categories.index');

        Route::post('/categories', [FinancialCategoryController::class, 'store'])
            ->middleware('permission:category.create')
            ->name('categories.store');

        Route::put('/categories/{category}', [FinancialCategoryController::class, 'update'])
            ->middleware('permission:category.edit')
            ->name('categories.update');

        Route::delete('/categories/{category}', [FinancialCategoryController::class, 'destroy'])
            ->middleware('permission:category.delete')
            ->name('categories.destroy');
    });


    /*
    |--------------------------------------------------------------------------
    | Tabungan
    |--------------------------------------------------------------------------
    */
    Route::middleware('permission:menu.tabungan')->group(function () {
        Route::get('/tabungan', [SavingsController::class, 'index'])
            ->name('tabungan');

        Route::post('/tabungan', [SavingsController::class, 'store'])
            ->middleware('permission:tabungan.create')
            ->name('tabungan.store');

        Route::put('/tabungan/{savings}', [SavingsController::class, 'update'])
            ->middleware('permission:tabungan.edit')
            ->name('tabungan.update');

        Route::delete('/tabungan/{savings}', [SavingsController::class, 'destroy'])
            ->middleware('permission:tabungan.delete')
            ->name('tabungan.destroy');

        Route::post('/tabungan/{savings}/add-funds', [SavingsController::class, 'addFunds'])
            ->middleware('permission:tabungan.edit')
            ->name('tabungan.add-funds');

        Route::post('/tabungan/{savings}/adjust-target', [SavingsController::class, 'adjustTarget'])
            ->middleware('permission:tabungan.edit')
            ->name('tabungan.adjust-target');
    });


    /*
    |--------------------------------------------------------------------------
    | Anggaran
    |--------------------------------------------------------------------------
    */
    Route::middleware('permission:menu.anggaran')->group(function () {
        Route::get('/anggaran', [BudgetController::class, 'index'])
            ->name('budgets.index');

        Route::post('/anggaran', [BudgetController::class, 'store'])
            ->middleware('permission:anggaran.create')
            ->name('budgets.store');

        Route::put('/anggaran/{budget}', [BudgetController::class, 'update'])
            ->middleware('permission:anggaran.edit')
            ->name('budgets.update');

        Route::delete('/anggaran/{budget}', [BudgetController::class, 'destroy'])
            ->middleware('permission:anggaran.delete')
            ->name('budgets.destroy');
    });


    /*
    |--------------------------------------------------------------------------
    | Hutang / Piutang
    |--------------------------------------------------------------------------
    */
    Route::middleware('permission:menu.hutang')->group(function () {
        Route::get('/hutang', [DebtController::class, 'index'])
            ->name('hutang.index');

        Route::post('/hutang', [DebtController::class, 'store'])
            ->middleware('permission:hutang.create')
            ->name('hutang.store');

        Route::put('/hutang/{debt}', [DebtController::class, 'update'])
            ->middleware('permission:hutang.edit')
            ->name('hutang.update');

        Route::delete('/hutang/{debt}', [DebtController::class, 'destroy'])
            ->middleware('permission:hutang.delete')
            ->name('hutang.destroy');

        Route::post('/hutang/{debt}/payments', [DebtController::class, 'storePayment'])
            ->middleware('permission:hutang.create')
            ->name('hutang.payments.store');
    });


    /*
    |--------------------------------------------------------------------------
    | Analitik
    |--------------------------------------------------------------------------
    */
    Route::middleware('permission:menu.analitik')->group(function () {
        Route::get('/analytic', [AnalyticController::class, 'index'])
            ->name('analytic.index');
        Route::get('/analytic/budget-achievements', [AnalyticController::class, 'budgetDetailed'])->name('analytic.budget');
        Route::get('/analytic/savings', [AnalyticController::class, 'savingsDetailed'])->name('analytic.savings');
        Route::get('/analytic/debt', [AnalyticController::class, 'debtDetailed'])->name('analytic.debt');
        Route::get('/analytic/subscriptions', [AnalyticController::class, 'subscriptionsDetailed'])->name('analytic.subscriptions');
        Route::get('/analytic/print-report', [AnalyticController::class, 'printReport'])->name('analytic.print');
    });


    /*
    |--------------------------------------------------------------------------
    | Langganan
    |--------------------------------------------------------------------------
    */
    Route::middleware('permission:menu.langganan')->group(function () {
        Route::get('/langganan', [SubscriptionController::class, 'index'])
            ->name('subscriptions.index');

        Route::post('/langganan', [SubscriptionController::class, 'store'])
            ->middleware('permission:langganan.create')
            ->name('subscriptions.store');

        Route::put('/langganan/{subscription}', [SubscriptionController::class, 'update'])
            ->middleware('permission:langganan.edit')
            ->name('subscriptions.update');

        Route::delete('/langganan/{subscription}', [SubscriptionController::class, 'destroy'])
            ->middleware('permission:langganan.delete')
            ->name('subscriptions.destroy');

        Route::patch('/langganan/{subscription}/toggle', [SubscriptionController::class, 'toggleStatus'])
            ->middleware('permission:langganan.edit')
            ->name('subscriptions.toggle');

        Route::post('/langganan/{subscription}/pay', [SubscriptionController::class, 'pay'])
            ->middleware('permission:langganan.edit')
            ->name('subscriptions.pay');

        Route::post('/langganan/bulk-delete', [SubscriptionController::class, 'bulkDestroy'])
            ->middleware('permission:langganan.delete')
            ->name('subscriptions.bulk-delete');
    });


    /*
    |--------------------------------------------------------------------------
    | Users
    |--------------------------------------------------------------------------
    */
    Route::middleware('permission:menu.user')->group(function () {
        Route::get('/users', [UserController::class, 'index'])
            ->name('users');

        Route::post('/users', [UserController::class, 'store'])
            ->middleware('permission:user.create')
            ->name('users.store');

        Route::get('/users/{user}/edit', [UserController::class, 'edit'])
            ->middleware('permission:user.edit')
            ->name('users.edit');

        Route::put('/users/{user}', [UserController::class, 'update'])
            ->middleware('permission:user.edit')
            ->name('users.update');

        Route::delete('/users/{user}', [UserController::class, 'destroy'])
            ->middleware('permission:user.delete')
            ->name('users.destroy');

        Route::get('/users/trash', [UserController::class, 'trash'])
            ->middleware('permission:user.restore')
            ->name('users.trash');

        Route::post('/users/trash/{id}/restore', [UserController::class, 'restore'])
            ->middleware('permission:user.restore')
            ->name('users.trash.restore');

        Route::delete('/users/trash/{id}/force', [UserController::class, 'forceDelete'])
            ->middleware('permission:user.force-delete')
            ->name('users.trash.forceDelete');
    });


    /*
    |--------------------------------------------------------------------------
    | Configuration
    |--------------------------------------------------------------------------
    */
    Route::prefix('configuration')->group(function () {

        /*
        |--------------------------------------------------------------------------
        | Role Management
        |--------------------------------------------------------------------------
        */
        Route::get('/roles', [RoleController::class, 'index'])
            ->middleware('permission:role.view')
            ->name('roles.index');

        Route::get('/roles/create', [RoleController::class, 'create'])
            ->middleware('permission:role.create')
            ->name('roles.create');

        Route::post('/roles', [RoleController::class, 'store'])
            ->middleware('permission:role.create')
            ->name('roles.store');

        Route::get('/roles/{role}/edit', [RoleController::class, 'edit'])
            ->middleware('permission:role.edit')
            ->name('roles.edit');

        Route::put('/roles/{role}', [RoleController::class, 'update'])
            ->middleware('permission:role.edit')
            ->name('roles.update');

        Route::delete('/roles/{role}', [RoleController::class, 'destroy'])
            ->middleware('permission:role.delete')
            ->name('roles.destroy');


        /*
        |--------------------------------------------------------------------------
        | Permission Management
        |--------------------------------------------------------------------------
        */
        Route::get('/permissions', [PermissionController::class, 'index'])
            ->middleware('permission:permission.view')
            ->name('permissions.index');

        Route::post('/permissions', [PermissionController::class, 'store'])
            ->middleware('permission:permission.create')
            ->name('permissions.store');

        Route::put('/permissions/{permission}', [PermissionController::class, 'update'])
            ->middleware('permission:permission.edit')
            ->name('permissions.update');

        Route::delete('/permissions/{permission}', [PermissionController::class, 'destroy'])
            ->middleware('permission:permission.delete')
            ->name('permissions.destroy');


        /*
        |--------------------------------------------------------------------------
        | Master Data
        |--------------------------------------------------------------------------
        */
        Route::get('/master-data', [MasterDataController::class, 'index'])
            ->middleware('permission:master-data.view')
            ->name('master-data.index');

        Route::post('/master-data', [MasterDataController::class, 'store'])
            ->middleware('permission:master-data.create')
            ->name('master-data.store');

        Route::put('/master-data/{masterData}', [MasterDataController::class, 'update'])
            ->middleware('permission:master-data.edit')
            ->name('master-data.update');

        Route::delete('/master-data/{masterData}', [MasterDataController::class, 'destroy'])
            ->middleware('permission:master-data.delete')
            ->name('master-data.destroy');

        Route::post('/master-data/{id}/restore', [MasterDataController::class, 'restore'])
            ->middleware('permission:master-data.restore')
            ->name('master-data.restore');

        Route::delete('/master-data/{id}/force', [MasterDataController::class, 'forceDelete'])
            ->middleware('permission:master-data.force-delete')
            ->name('master-data.force-delete');
    });


    /*
    |--------------------------------------------------------------------------
    | Logout
    |--------------------------------------------------------------------------
    */
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])
        ->name('logout');
});


/*
|--------------------------------------------------------------------------
| Settings Routes
|--------------------------------------------------------------------------
*/
require __DIR__ . '/settings.php';
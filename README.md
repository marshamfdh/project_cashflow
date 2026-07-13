# Cashflow Management System

Cashflow Management System adalah aplikasi manajemen keuangan (cashflow) untuk mencatat dan mengelola transaksi finansial pengguna.

## Web (Aplikasi)

- Dibangun dengan **Laravel** + **Inertia/React** (halaman web utama ada di folder `appkeuangan`).
- Fitur inti: dashboard, pengelolaan **budget**, **kategori finansial**, **transaksi**, **tabungan/savings**, **utang/piutang (debt/receivable)**, serta **subscription**.
- Mendukung pengaturan aplikasi (settings) dan manajemen akun pengguna.
- Autentikasi/keamanan menggunakan **Laravel Fortify** (termasuk 2FA/2 factor) dan role/permission.

## Backend (Server)

- Backend terpisah dalam aplikasi Laravel (`appkeuangan`) menyediakan endpoint & logika aplikasi.
- Mengelola data MySQL melalui model: `Transaction`, `Budget`, `FinancialCategory`, `Savings`, `DebtReceivable`, `DebtPayment`, `Subscription`, dan relasi terkait.
- Menyediakan job/console command untuk proses berkala seperti **daily report** dan pembayaran subscription.

## Database

- Skema dibuat via migrations di `appkeuangan/database/migrations`.
- Tabel mencakup users, budgets, categories (financial categories), parameter master/detail, accounts, transactions, savings (dan member/accounts), debts & payments, subscriptions, serta role/permission.

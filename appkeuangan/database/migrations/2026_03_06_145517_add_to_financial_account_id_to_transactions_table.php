<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->foreignId('to_financial_account_id')->nullable()->after('financial_account_id')->constrained('users_accounts');
            $table->foreignId('financial_category_id')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropForeign(['to_financial_account_id']);
            $table->dropColumn('to_financial_account_id');
            $table->foreignId('financial_category_id')->nullable(false)->change();
        });
    }
};

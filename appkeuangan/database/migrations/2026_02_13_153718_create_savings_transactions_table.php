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
        Schema::create('savings_transactions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('savings_id')->constrained('savings')->cascadeOnDelete();
            $table->foreignId('financial_account_id')->constrained('users_accounts');

            $table->decimal('mutation_amount', 18, 2)->default(0);
            $table->date('transaction_date');
            $table->text('notes')->nullable();

            $table->timestamps(); // (lebih kaya dari DBML, tapi aman)

            // DBML created_by
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();

            $table->index(['savings_id', 'transaction_date'], 'idx_savings_tx_savings_date');
        });

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('savings_transactions');
    }
};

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
            Schema::create('savings_accounts', function (Blueprint $table) {
            $table->id();

            $table->foreignId('savings_id')->constrained('savings')->cascadeOnDelete();
            $table->foreignId('financial_account_id')->constrained('users_accounts');

            $table->timestamps();

            // audit fields DBML
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();

            $table->softDeletes(); // deleted_at
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();

            $table->unique(['savings_id', 'financial_account_id'], 'uq_savings_accounts');
        });

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('savings_accounts');
    }
};

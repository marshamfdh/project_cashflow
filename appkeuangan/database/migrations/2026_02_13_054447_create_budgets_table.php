<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('budgets', function (Blueprint $table) {
            $table->id(); // BIGINT UNSIGNED

            // DBML fields
            $table->foreignId('user_id')->constrained('users');
            $table->foreignId('financial_category_id')->constrained('financial_categories');
            $table->decimal('budget_amount', 18, 2)->default(0);
            $table->date('period_start');
            $table->date('period_end');

            // audit fields (DBML style)
            $table->timestamps();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();

            $table->softDeletes(); // deleted_at
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();

            // index yang umum
            $table->index(['user_id', 'period_start', 'period_end']);
            $table->index(['financial_category_id']);

            // optional: cegah budget dobel untuk periode yang sama
            // $table->unique(['user_id', 'financial_category_id', 'period_start', 'period_end'], 'uq_budgets_user_cat_period');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('budgets');
    }
};
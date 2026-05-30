<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')->constrained('users');
            $table->foreignId('financial_account_id')->constrained('users_accounts');
            $table->foreignId('financial_category_id')->constrained('financial_categories');

            $table->unsignedBigInteger('transaction_type_id');

            $table->decimal('amount', 18, 2);
            $table->text('description')->nullable();
            $table->date('transaction_date');

            $table->timestamps();

            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();

            $table->softDeletes();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();

            $table->foreign('transaction_type_id')
                ->references('id')
                ->on('parameter_details')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->index(['user_id', 'transaction_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
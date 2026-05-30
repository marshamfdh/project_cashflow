<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')->constrained('users');

            $table->string('subscription_name');

            $table->decimal('amount', 18, 2);

            $table->unsignedBigInteger('billing_cycle_id');

            $table->date('next_billing_date');

            $table->foreignId('financial_account_id')->constrained('users_accounts');
            $table->foreignId('financial_category_id')->constrained('financial_categories');

            $table->boolean('is_active')->default(true);

            $table->timestamps();

            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();

            $table->softDeletes();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();

            $table->foreign('billing_cycle_id')
                ->references('id')
                ->on('parameter_details')
                ->restrictOnDelete()
                ->cascadeOnUpdate();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscriptions');
    }
};
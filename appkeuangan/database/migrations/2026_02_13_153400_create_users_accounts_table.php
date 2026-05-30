<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users_accounts', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            // DBML: account_type_id -> parameter_details.id
            $table->unsignedBigInteger('account_type_id');

            $table->string('account_name');
            $table->string('account_number')->nullable(); // tambahan kamu (opsional)
            $table->decimal('balance', 18, 2)->default(0);
            $table->text('description')->nullable();      // tambahan kamu (opsional)

            $table->timestamps();

            // DBML audit fields
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();

            $table->softDeletes(); // deleted_at
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();

            // FK account_type_id
            $table->foreign('account_type_id')
                ->references('id')
                ->on('parameter_details')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // index yang umum
            $table->index(['user_id', 'account_type_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users_accounts');
    }
};
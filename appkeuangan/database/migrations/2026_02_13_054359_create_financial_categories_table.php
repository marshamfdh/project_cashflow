<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('financial_categories', function (Blueprint $table) {
            $table->id(); // BIGINT UNSIGNED

            // DBML fields
            $table->foreignId('user_id')->constrained('users');
            $table->string('category_name');
            $table->unsignedBigInteger('transaction_type_id'); // konsisten BIGINT
            // kalau parameter_details pakai $table->id(), ini sudah match

            // audit fields (DBML punya created_by, updated_by, deleted_by, deleted_at)
            $table->timestamps();

            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();

            $table->softDeletes(); // deleted_at
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();

            // FK transaction_type_id -> parameter_details.id
            $table->foreign('transaction_type_id')
                ->references('id')
                ->on('parameter_details')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Index yang umum dipakai
            $table->index(['user_id', 'transaction_type_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('financial_categories');
    }
};
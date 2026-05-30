<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('savings', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('savings_name');
            $table->decimal('target_amount', 18, 2)->default(0);

            // tambahan kamu (kalau memang dipakai)
            $table->decimal('current_collected', 18, 2)->default(0);

            $table->date('start_date');
            $table->date('end_date')->nullable();

            $table->timestamps();

            // DBML audit fields
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();

            $table->softDeletes(); // deleted_at
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();

            $table->index(['user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('savings');
    }
};
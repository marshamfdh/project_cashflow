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
        Schema::create('savings_members', function (Blueprint $table) {
            $table->id();

            $table->foreignId('savings_id')->constrained('savings')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users'); // saya hapus cascade, lebih aman

            $table->unsignedBigInteger('role_id'); // BIGINT versi kamu
            $table->timestamp('joined_at')->nullable();

            $table->timestamps();

            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();

            $table->softDeletes();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();

            $table->foreign('role_id')
                ->references('id')->on('parameter_details')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(['savings_id', 'user_id'], 'uq_savings_members');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('savings_members');
    }
};

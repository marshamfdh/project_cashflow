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
        Schema::create('parameter_details', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('parameter_master_id');
            $table->unsignedBigInteger('parent_id')->nullable();
            $table->string('label', 255)->comment('Nilai parameter');
            $table->integer('order_number')->nullable();
            $table->boolean('is_default')->default(false);
            $table->timestamps();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->timestamp('deleted_at')->nullable();
            $table->unsignedBigInteger('deleted_by')->nullable();

            $table->foreign('parameter_master_id')->references('id')->on('parameter_masters')->onDelete('cascade');
            $table->foreign('parent_id')->references('id')->on('parameter_details')->onDelete('set null');
            $table->foreign('created_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('updated_by')->references('id')->on('users')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('parameter_details');
    }
};

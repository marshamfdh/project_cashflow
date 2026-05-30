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
        Schema::table('financial_categories', function (Blueprint $table) {
            $table->unsignedBigInteger('parameter_detail_id')->nullable()->after('transaction_type_id');
            
            $table->foreign('parameter_detail_id')
                ->references('id')
                ->on('parameter_details')
                ->nullOnDelete()
                ->cascadeOnUpdate();
        });
    }

    public function down(): void
    {
        Schema::table('financial_categories', function (Blueprint $table) {
            $table->dropForeign(['parameter_detail_id']);
            $table->dropColumn('parameter_detail_id');
        });
    }
};

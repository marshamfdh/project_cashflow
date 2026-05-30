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
        Schema::table('parameter_details', function (Blueprint $table) {
            $table->string('code')->nullable()->after('parent_id');
            $table->string('icon')->nullable()->after('label');
            $table->string('value1')->nullable()->after('icon');
            $table->string('value2')->nullable()->after('value1');
            $table->string('value3')->nullable()->after('value2');
            $table->text('description')->nullable()->after('value3');
            $table->boolean('is_main')->default(false)->after('is_default');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('parameter_details', function (Blueprint $table) {
            //
        });
    }
};

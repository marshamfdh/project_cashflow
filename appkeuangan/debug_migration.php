<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';

$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

try {
    echo "Dropping users_accounts if exists...\n";
    Schema::dropIfExists('users_accounts');

    echo "Attempting to create users_accounts table WITH constrained()...\n";
    Schema::create('users_accounts', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->cascadeOnDelete(); // WITH constrained
        $table->string('account_name');
        $table->string('account_number')->nullable();
        $table->decimal('balance', 18, 2)->default(0);
        $table->text('description')->nullable();
        $table->timestamps();
        $table->softDeletes();
    });
    echo "Success: Created users_accounts table with constraint.\n";
} catch (\Exception $e) {
    echo "Error Creating Table: " . $e->getMessage() . "\n";
}

<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$master = \App\Models\ParameterMaster::with('details')->where('name', 'CATEGORY')->first();
if ($master) {
    echo "Master: {$master->name}\n";
    foreach ($master->details as $detail) {
        echo "Detail: {$detail->label} (Parent: {$detail->parent_id})\n";
    }
} else {
    echo "Master CATEGORY not found.\n";
}

echo "\nFinancial Categories for User 1:\n";
$cats = \App\Models\FinancialCategory::where('user_id', 1)->get();
foreach ($cats as $c) {
    echo "UserCat: {$c->category_name} (Type: {$c->transaction_type_id})\n";
}

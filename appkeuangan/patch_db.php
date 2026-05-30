<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$incomeType = \App\Models\ParameterDetail::where('code', 'INCOME')->first();
$expenseType = \App\Models\ParameterDetail::where('code', 'EXPENSE')->first();

if (!$incomeType || !$expenseType) {
    echo "INCOME or EXPENSE parameter not found.\n";
    exit;
}

$categories = \App\Models\ParameterDetail::whereHas('master', function($q) {
    $q->where('name', 'CATEGORY');
})->get();

foreach ($categories as $cat) {
    if (!$cat->parent_id) {
        if (in_array($cat->label, ['Food & Beverage', 'Transportation'])) {
            $cat->parent_id = $expenseType->id;
        } else {
            // Default to expense just in case
            $cat->parent_id = $expenseType->id;
        }
        $cat->save();
        echo "Updated {$cat->label} with parent {$cat->parent_id}\n";
    }
}

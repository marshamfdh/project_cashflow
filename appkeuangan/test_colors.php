<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$colors = \App\Models\ParameterDetail::whereHas('master', function ($q) {
    $q->where('name', 'ACCOUNT_CARD_COLOR');
})->get();

echo "Count: " . $colors->count() . "\n";
foreach ($colors as $c) {
    echo $c->value1 . "\n";
}

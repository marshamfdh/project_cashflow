<?php
$t = App\Models\Transaction::with('transactionType', 'account', 'toAccount')->find(49);
if ($t) {
    print_r($t->toArray());
} else {
    echo "Transaction 49 not found\n";
}

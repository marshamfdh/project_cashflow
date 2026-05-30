<?php

namespace App\Actions;

use App\Models\FinancialCategory;
use App\Models\ParameterDetail;

class SyncFinancialCategoriesAction
{
    /**
     * Sync financial categories for a given user lazily based on master data.
     *
     * @param int $userId
     * @return void
     */
    public function execute(int $userId): void
    {
        // Get all active master categories
        $masterCategories = ParameterDetail::whereHas('master', function ($query) {
            $query->where('name', 'CATEGORY');
        })->get();

        $activeMasterIds = $masterCategories->pluck('id')->toArray();
        $activeMasterNames = $masterCategories->pluck('label')->toArray();

        // 1. Sync additions/updates
        foreach ($masterCategories as $category) {
            if ($category->parent_id) {
                // Find existing category to avoid unique constraint violation (uq_fincat_user)
                // Constraint is on [user_id, transaction_type_id, category_name]
                // We must use withTrashed() because soft-deleted records still trigger the unique constraint.
                $existing = FinancialCategory::withTrashed()
                    ->where('user_id', $userId)
                    ->where('transaction_type_id', $category->parent_id)
                    ->where('category_name', $category->label)
                    ->first();

                // If not found by unique keys, maybe it's linked but the name changed? 
                // Let's also check by parameter_detail_id just in case.
                if (!$existing) {
                    $existing = FinancialCategory::withTrashed()
                        ->where('user_id', $userId)
                        ->where('parameter_detail_id', $category->id)
                        ->first();
                }

                if ($existing) {
                    // Restore if it was soft-deleted
                    if ($existing->trashed()) {
                        $existing->restore();
                    }
                    $existing->update([
                        'parameter_detail_id' => $category->id,
                        'category_name' => $category->label,
                        'transaction_type_id' => $category->parent_id,
                        'updated_by' => $userId,
                    ]);
                } else {
                    FinancialCategory::create([
                        'user_id' => $userId,
                        'parameter_detail_id' => $category->id,
                        'category_name' => $category->label,
                        'transaction_type_id' => $category->parent_id,
                        'created_by' => $userId,
                    ]);
                }
            }
        }

        // 2. Sync removals (Cleanup categories that are no longer in Master Data)
        // We only delete categories that HAVE a parameter_detail_id but it's not in the active list
        // This ensures manually created categories (if any) are preserved, 
        // while "master" categories follow the soft-delete status of master data.
        FinancialCategory::where('user_id', $userId)
            ->whereNotNull('parameter_detail_id')
            ->whereNotIn('parameter_detail_id', $activeMasterIds)
            ->delete();

        // 3. SPECIAL HANDLING for orphaned categories that should have been synced
        // If categories like 'Bonus', 'THR', 'Gaji' exist but are orphaned 
        // and NOT in active master data, they should be cleaned up.
        $orphanedToDelete = ['Bonus', 'THR', 'Gaji'];
        
        foreach ($orphanedToDelete as $staleName) {
            if (!in_array($staleName, $activeMasterNames)) {
                 FinancialCategory::where('user_id', $userId)
                    ->where('category_name', $staleName)
                    ->whereNull('parameter_detail_id')
                    ->delete();
            }
        }

        // Also handle cases where they might have a parameter_detail_id that is now GONE (force deleted)
        // This is already partially handled by whereNotIn('parameter_detail_id', $activeMasterIds)
        // But let's be extremely explicit for the names requested by user.
    }
}

<?php

namespace App\Http\Controllers\Configuration;

use App\Http\Controllers\Controller;
use App\Models\ParameterMaster;
use App\Models\ParameterDetail;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MasterDataController extends Controller
{
    public function index()
    {
        return Inertia::render('Configuration/MasterData/Index', [
            'masterData' => ParameterMaster::with(['details' => function ($query) {
                $query->withTrashed()->orderBy('order_number');
            }])->orderBy('name')->get(),
            'parentOptions' => ParameterDetail::with('master')->get()->map(function ($detail) {
                return [
                    'id' => $detail->id,
                    'label' => ($detail->master->label ?? $detail->master->name) . ' - ' . $detail->label,
                ];
            }),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'parameter_master_id' => 'required|exists:parameter_masters,id',
            'parent_id' => 'nullable|exists:parameter_details,id',
            'label' => 'required|string|max:255',
            'code' => 'nullable|string|max:255',
            'icon' => 'nullable|string|max:255',
            'value1' => 'nullable|string|max:255',
            'value2' => 'nullable|string|max:255',
            'value3' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'order_number' => 'nullable|integer',
            'is_default' => 'boolean',
            'is_main' => 'boolean',
        ]);

        ParameterDetail::create($validated + ['created_by' => auth()->id()]);

        return redirect()->back()->with('success', 'Data berhasil disimpan');
    }

    public function update(Request $request, $id)
    {
        $detail = ParameterDetail::withTrashed()->findOrFail($id);

        $validated = $request->validate([
            'parent_id' => 'nullable|exists:parameter_details,id',
            'label' => 'sometimes|required|string|max:255',
            'code' => 'nullable|string|max:255',
            'icon' => 'nullable|string|max:255',
            'value1' => 'nullable|string|max:255',
            'value2' => 'nullable|string|max:255',
            'value3' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'order_number' => 'nullable|integer',
            'is_default' => 'boolean',
            'is_main' => 'boolean',
        ]);

        $oldOrder = $detail->order_number;
        $newOrder = $request->order_number;

        if ($newOrder && $oldOrder != $newOrder) {
            $masterId = $detail->parameter_master_id;
            if ($oldOrder < $newOrder) {
                // Moving down: decrement items in between
                ParameterDetail::where('parameter_master_id', $masterId)
                    ->where('id', '!=', $detail->id)
                    ->whereBetween('order_number', [$oldOrder + 1, $newOrder])
                    ->decrement('order_number');
            } else {
                // Moving up: increment items in between
                ParameterDetail::where('parameter_master_id', $masterId)
                    ->where('id', '!=', $detail->id)
                    ->whereBetween('order_number', [$newOrder, $oldOrder - 1])
                    ->increment('order_number');
            }
        }

        $detail->update($validated + ['updated_by' => auth()->id()]);

        return redirect()->back()->with('success', 'Data berhasil diupdate');
    }

    public function destroy($id)
    {
        $detail = ParameterDetail::findOrFail($id);
        $detail->update(['deleted_by' => auth()->id()]);
        $detail->delete();

        return redirect()->back()->with('success', 'Data berhasil dihapus');
    }

    public function restore($id)
    {
        $detail = ParameterDetail::onlyTrashed()->findOrFail($id);
        $detail->restore();

        return redirect()->back()->with('success', 'Data berhasil dikembalikan');
    }

    public function forceDelete($id)
    {
        $detail = ParameterDetail::onlyTrashed()->findOrFail($id);
        $detail->forceDelete();

        return redirect()->back()->with('success', 'Data dihapus permanen');
    }
}

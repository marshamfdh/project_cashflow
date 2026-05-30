<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ParameterDetail extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'parameter_details';

    protected $fillable = [
        'parameter_master_id',
        'parent_id',
        'code',
        'label',
        'icon',
        'value1',
        'value2',
        'value3',
        'description',
        'order_number',
        'is_default',
        'is_main',
        'created_by',
        'updated_by',
        'deleted_by',
    ];

    protected $casts = [
        'is_default' => 'boolean',
        'is_main' => 'boolean',
    ];

    public function master()
    {
        return $this->belongsTo(ParameterMaster::class, 'parameter_master_id');
    }

    public function parent()
    {
        return $this->belongsTo(ParameterDetail::class, 'parent_id');
    }

    public function children()
    {
        return $this->hasMany(ParameterDetail::class, 'parent_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\SalesRecord;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SalesRecordController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'product_id' => ['sometimes', 'integer', 'exists:products,id'],
            'category_id' => ['sometimes', 'integer', 'exists:categories,id'],
            'cashier_id' => ['sometimes', 'integer', 'exists:users,id'],
            'from' => ['sometimes', 'date'],
            'to' => ['sometimes', 'date', 'after_or_equal:from'],
            'search' => ['sometimes', 'string', 'max:150'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $records = SalesRecord::with(['product:id,name,barcode', 'category:id,name', 'cashier:id,name'])
            ->when($filters['product_id'] ?? null, fn ($query, $id) => $query->where('product_id', $id))
            ->when($filters['category_id'] ?? null, fn ($query, $id) => $query->where('category_id', $id))
            ->when($filters['cashier_id'] ?? null, fn ($query, $id) => $query->where('cashier_id', $id))
            ->when($filters['from'] ?? null, fn ($query, $from) => $query->whereDate('sale_date', '>=', $from))
            ->when($filters['to'] ?? null, fn ($query, $to) => $query->whereDate('sale_date', '<=', $to))
            ->when($filters['search'] ?? null, fn ($query, $search) => $query->where('product_name', 'like', "%{$search}%"))
            ->latest('sale_date')
            ->paginate($filters['per_page'] ?? 15);

        return response()->json($records);
    }
}

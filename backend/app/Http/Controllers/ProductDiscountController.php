<?php

namespace App\Http\Controllers;

use App\Models\ProductDiscount;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProductDiscountController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'product_id' => ['sometimes', 'integer', 'exists:products,id'],
            'is_active' => ['sometimes', 'boolean'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $discounts = ProductDiscount::with(['product:id,name,barcode', 'creator:id,name'])
            ->when($filters['product_id'] ?? null, fn ($query, $id) => $query->where('product_id', $id))
            ->when(array_key_exists('is_active', $filters), fn ($query) => $query->where('is_active', $filters['is_active']))
            ->latest()
            ->paginate($filters['per_page'] ?? 15);

        return response()->json($discounts);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'type' => ['required', Rule::in([ProductDiscount::TYPE_PERCENT, ProductDiscount::TYPE_FIXED])],
            'value' => ['required', 'numeric', 'gt:0', 'max:9999999999.99'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if ($data['type'] === ProductDiscount::TYPE_PERCENT && $data['value'] > 100) {
            throw ValidationException::withMessages([
                'value' => ['Percentage discounts cannot exceed 100.'],
            ]);
        }

        $discount = ProductDiscount::create([
            ...$data,
            'created_by' => $request->user()->id,
            'is_active' => $data['is_active'] ?? true,
        ]);

        return response()->json($discount->load(['product', 'creator:id,name']), 201);
    }

    public function show(ProductDiscount $productDiscount): JsonResponse
    {
        return response()->json($productDiscount->load(['product', 'creator:id,name']));
    }

    public function update(Request $request, ProductDiscount $productDiscount): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'type' => ['required', Rule::in([ProductDiscount::TYPE_PERCENT, ProductDiscount::TYPE_FIXED])],
            'value' => ['required', 'numeric', 'gt:0', 'max:9999999999.99'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'is_active' => ['required', 'boolean'],
        ]);

        if ($data['type'] === ProductDiscount::TYPE_PERCENT && $data['value'] > 100) {
            throw ValidationException::withMessages([
                'value' => ['Percentage discounts cannot exceed 100.'],
            ]);
        }

        $productDiscount->update($data);

        return response()->json($productDiscount->load(['product', 'creator:id,name']));
    }

    public function destroy(ProductDiscount $productDiscount): JsonResponse
    {
        $productDiscount->delete();

        return response()->json(null, 204);
    }
}

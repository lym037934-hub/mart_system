<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Purchase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PurchaseController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $purchases = Purchase::with(['supplier:id,name', 'user:id,name'])
            ->withCount('items')
            ->when($request->status, fn ($q, $s) => $q->where('status', $s))
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return response()->json($purchases);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'supplier_id' => ['required', 'exists:suppliers,id'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'distinct', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.unit_cost' => ['required', 'numeric', 'min:0'],
        ]);

        $purchase = DB::transaction(function () use ($data, $request) {
            $purchase = new Purchase(['supplier_id' => $data['supplier_id']]);
            $purchase->user_id = $request->user()->id;
            $purchase->status = Purchase::STATUS_PENDING;
            $purchase->total = 0;
            $purchase->save();

            $total = 0;
            foreach ($data['items'] as $item) {
                $purchase->items()->create($item);
                $total += $item['quantity'] * $item['unit_cost'];
            }

            $purchase->total = $total;
            $purchase->save();

            return $purchase;
        });

        return response()->json($purchase->load(['supplier', 'user', 'items.product']), 201);
    }

    public function show(Purchase $purchase): JsonResponse
    {
        return response()->json($purchase->load(['supplier', 'user', 'items.product']));
    }

    /**
     * Mark as received: add stock, update cost price, log stock movements.
     */
    public function receive(Request $request, Purchase $purchase): JsonResponse
    {
        return DB::transaction(function () use ($purchase, $request) {
            $purchase = Purchase::with('items')->lockForUpdate()->findOrFail($purchase->id);

            if ($purchase->status !== Purchase::STATUS_PENDING) {
                return response()->json(['message' => 'Only pending purchases can be received.'], 422);
            }

            foreach ($purchase->items as $item) {
                $product = Product::lockForUpdate()->find($item->product_id);

                $product->stock_quantity += $item->quantity;
                $product->cost_price = $item->unit_cost;
                $product->save();

                DB::table('stock_movements')->insert([
                    'product_id' => $product->id,
                    'user_id' => $request->user()->id,
                    'type' => 'purchase',
                    'quantity_change' => $item->quantity,
                    'reference_type' => 'purchase',
                    'reference_id' => $purchase->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $purchase->status = Purchase::STATUS_RECEIVED;
            $purchase->save();

            return response()->json($purchase->fresh()->load('items.product'));
        });
    }

    public function cancel(Purchase $purchase): JsonResponse
    {
        return DB::transaction(function () use ($purchase) {
            $purchase = Purchase::lockForUpdate()->findOrFail($purchase->id);

            if ($purchase->status !== Purchase::STATUS_PENDING) {
                return response()->json(['message' => 'Only pending purchases can be cancelled.'], 422);
            }

            $purchase->status = Purchase::STATUS_CANCELLED;
            $purchase->save();

            return response()->json($purchase);
        });
    }
}

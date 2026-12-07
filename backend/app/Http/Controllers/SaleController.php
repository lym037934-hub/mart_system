<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductDiscount;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SalesRecord;
use App\Models\StockMovement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SaleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'from' => ['sometimes', 'date'],
            'to' => ['sometimes', 'date', 'after_or_equal:from'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $sales = Sale::with(['user:id,name', 'items.product:id,name,barcode', 'items.discount'])
            ->when(! $request->user()->isAdmin(), fn ($query) => $query->where('user_id', $request->user()->id))
            ->when($filters['from'] ?? null, fn ($query, $from) => $query->whereDate('created_at', '>=', $from))
            ->when($filters['to'] ?? null, fn ($query, $to) => $query->whereDate('created_at', '<=', $to))
            ->latest()
            ->paginate($filters['per_page'] ?? 15);

        return response()->json($sales);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'payment_method' => ['required', 'in:cash,card,qr,other'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'distinct', 'exists:products,id'],
            'items.*.discount_id' => ['nullable', 'integer', 'exists:product_discounts,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
        ]);

        $sale = DB::transaction(function () use ($data, $request) {
            $itemProductIds = collect($data['items'])->pluck('product_id')->unique()->sort()->values();
            $products = Product::with('category')
                ->whereIn('id', $itemProductIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            if ($products->count() !== $itemProductIds->count()) {
                throw ValidationException::withMessages([
                    'items' => ['One or more selected products are no longer available.'],
                ]);
            }

            $subtotalCents = 0;
            $discountCents = 0;
            $preparedItems = [];

            foreach ($data['items'] as $index => $item) {
                $product = $products->get($item['product_id']);
                $quantity = $item['quantity'];

                if ($product->stock_quantity < $quantity) {
                    throw ValidationException::withMessages([
                        "items.$index.quantity" => ["Only {$product->stock_quantity} units of {$product->name} are in stock."],
                    ]);
                }

                $originalPriceCents = $this->toCents($product->selling_price);
                $discountPerUnitCents = 0;
                $discount = null;

                if (! empty($item['discount_id'])) {
                    $discount = ProductDiscount::find($item['discount_id']);

                    if (
                        ! $discount
                        || (int) $discount->product_id !== (int) $product->id
                        || ! $discount->is_active
                        || $discount->starts_at->isFuture()
                        || $discount->ends_at->isPast()
                    ) {
                        throw ValidationException::withMessages([
                            "items.$index.discount_id" => ['The selected discount is not active for this product.'],
                        ]);
                    }

                    $discountValueCents = $this->toCents($discount->value);
                    $discountPerUnitCents = $discount->type === ProductDiscount::TYPE_PERCENT
                        ? (int) round($originalPriceCents * $discountValueCents / 10000)
                        : $discountValueCents;
                    $discountPerUnitCents = min($discountPerUnitCents, $originalPriceCents);
                }

                $lineDiscountCents = $discountPerUnitCents * $quantity;
                $lineSubtotalCents = ($originalPriceCents - $discountPerUnitCents) * $quantity;
                $subtotalCents += $originalPriceCents * $quantity;
                $discountCents += $lineDiscountCents;

                $preparedItems[] = [
                    'product' => $product,
                    'discount' => $discount,
                    'quantity' => $quantity,
                    'original_price' => $this->fromCents($originalPriceCents),
                    'discount_amount' => $this->fromCents($lineDiscountCents),
                    'unit_price' => $this->fromCents($originalPriceCents - $discountPerUnitCents),
                    'subtotal' => $this->fromCents($lineSubtotalCents),
                ];
            }

            $sale = Sale::create([
                'user_id' => $request->user()->id,
                'subtotal' => $this->fromCents($subtotalCents),
                'discount' => $this->fromCents($discountCents),
                'total' => $this->fromCents($subtotalCents - $discountCents),
                'payment_method' => $data['payment_method'],
            ]);

            foreach ($preparedItems as $item) {
                $product = $item['product'];
                $saleItem = SaleItem::create([
                    'sale_id' => $sale->id,
                    'product_id' => $product->id,
                    'discount_id' => $item['discount']?->id,
                    'quantity' => $item['quantity'],
                    'original_price' => $item['original_price'],
                    'discount_amount' => $item['discount_amount'],
                    'unit_price' => $item['unit_price'],
                    'subtotal' => $item['subtotal'],
                ]);

                $product->stock_quantity -= $item['quantity'];
                $product->save();

                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $request->user()->id,
                    'type' => 'sale',
                    'quantity_change' => -$item['quantity'],
                    'reference_type' => 'sale',
                    'reference_id' => $sale->id,
                ]);

                SalesRecord::create([
                    'sale_item_id' => $saleItem->id,
                    'sale_date' => $sale->created_at,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'category_id' => $product->category_id,
                    'category_name' => $product->category->name,
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'discount_amount' => $item['discount_amount'],
                    'line_total' => $item['subtotal'],
                    'payment_method' => $sale->payment_method,
                    'cashier_id' => $request->user()->id,
                ]);
            }

            return $sale;
        });

        return response()->json(
            $sale->load(['user:id,name', 'items.product.category', 'items.discount']),
            201
        );
    }

    public function show(Request $request, Sale $sale): JsonResponse
    {
        abort_unless($request->user()->isAdmin() || (int) $sale->user_id === (int) $request->user()->id, 403);

        return response()->json($sale->load([
            'user:id,name',
            'items.product.category',
            'items.discount',
            'items.salesRecord',
        ]));
    }

    private function toCents(string|int|float $amount): int
    {
        return (int) round((float) $amount * 100);
    }

    private function fromCents(int $amount): string
    {
        return number_format($amount / 100, 2, '.', '');
    }
}

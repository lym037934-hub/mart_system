<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
{
    $request->validate([
        'search'      => 'sometimes|nullable|string|max:150',
        'category_id' => 'sometimes|nullable|integer|exists:categories,id',
        'per_page'    => 'sometimes|integer|min:1|max:100',
    ]);

    $products = Product::with(['category:id,name', 'supplier:id,name'])
        ->when($request->search, fn ($q, $s) => $q->where(function ($query) use ($s) {
            $query->where('name', 'ilike', "%{$s}%")
                ->orWhere('barcode', 'ilike', "%{$s}%");
        }))
        ->when($request->category_id, fn ($q, $id) => $q->where('category_id', $id))
        ->orderBy('name')
        ->paginate($request->integer('per_page', 15));

    return response()->json($products);
}

    public function store(StoreProductRequest $request): JsonResponse
    {
        $data = $request->validated();
        $image = $data['image'] ?? null;
        unset($data['image']);

        if ($image) {
            $data['image_path'] = $this->storeProductImage($image);
        }

        $product = Product::create($data); // stock starts at 0 (DB default)

        return response()->json($product->load(['category', 'supplier']), 201);
    }

    public function show(Product $product): JsonResponse
    {
        return response()->json($product->load(['category', 'supplier']));
    }

    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $data = $request->validated();
        $image = $data['image'] ?? null;
        $removeImage = $request->boolean('remove_image');
        unset($data['image'], $data['remove_image']);

        if ($image) {
            $this->deleteProductImage($product->image_path);
            $data['image_path'] = $this->storeProductImage($image);
        } elseif ($removeImage) {
            $this->deleteProductImage($product->image_path);
            $data['image_path'] = null;
        }

        $product->update($data);

        return response()->json($product->load(['category', 'supplier']));
    }

    public function destroy(Product $product): JsonResponse
    {
        // purchase_items (and sale_items later) use restrictOnDelete
        if (
            $product->purchaseItems()->exists()
            || $product->saleItems()->exists()
            || $product->stockMovements()->exists()
            || $product->salesRecords()->exists()
        ) {
            return response()->json(['message' => 'Cannot delete a product with transaction or stock history.'], 409);
        }

        $product->delete();

        return response()->json(null, 204);
    }

    private function storeProductImage(UploadedFile $image): string
    {
        $path = $image->store('products', 'public');

        if ($path === false) {
            throw new RuntimeException('Unable to store the product image on public storage.');
        }

        return $path;
    }

    private function deleteProductImage(?string $path): void
    {
        if ($path && ! Storage::disk('public')->delete($path)) {
            throw new RuntimeException('Unable to delete the previous product image from public storage.');
        }
    }
}

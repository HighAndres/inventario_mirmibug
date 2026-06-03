<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = Category::with(['children', 'attributeDefinitions'])
            ->whereNull('parent_id')
            ->orderBy('sort_order')
            ->get();

        return response()->json($categories);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'      => 'required|string|max:255',
            'parent_id' => 'nullable|exists:categories,id',
            'description' => 'nullable|string',
            'icon'      => 'nullable|string',
            'color'     => 'nullable|string|max:7',
        ]);

        $validated['slug'] = Str::slug($validated['name']) . '-' . Str::random(4);

        $category = Category::create($validated);
        return response()->json($category, 201);
    }

    public function update(Request $request, Category $category): JsonResponse
    {
        $validated = $request->validate([
            'name'        => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'icon'        => 'nullable|string',
            'color'       => 'nullable|string|max:7',
            'is_active'   => 'boolean',
            'sort_order'  => 'integer',
        ]);

        $category->update($validated);
        return response()->json($category);
    }

    public function destroy(Category $category): JsonResponse
    {
        if ($category->products()->count() > 0) {
            return response()->json(
                ['message' => 'No se puede eliminar una categoría con productos asociados.'],
                422
            );
        }
        $category->delete();
        return response()->json(['message' => 'Categoría eliminada']);
    }

    /**
     * Gestionar atributos dinámicos de la categoría.
     */
    public function storeAttribute(Request $request, Category $category): JsonResponse
    {
        $validated = $request->validate([
            'name'          => 'required|string',
            'key'           => 'required|string|alpha_dash',
            'type'          => 'required|in:text,number,boolean,select,multiselect,date',
            'options'       => 'nullable|array',
            'unit'          => 'nullable|string',
            'is_required'   => 'boolean',
            'is_filterable' => 'boolean',
        ]);

        $attribute = $category->attributeDefinitions()->create($validated);
        return response()->json($attribute, 201);
    }
}

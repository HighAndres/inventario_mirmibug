<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Login — devuelve token Sanctum + datos del usuario.
     */
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Credenciales incorrectas.'],
            ]);
        }

        if (! $user->is_active) {
            return response()->json(['message' => 'Tu cuenta está desactivada.'], 403);
        }

        $user->update(['last_login_at' => now()]);

        $hours = (int) config('sanctum.expiration_hours', 24);
        $token = $user->createToken('web', ['*'], now()->addHours($hours))->plainTextToken;

        return response()->json([
            'token' => $token,
            'user'  => $this->userData($user),
        ]);
    }

    /**
     * Devuelve los datos del usuario autenticado.
     */
    public function me(Request $request): JsonResponse
    {
        return response()->json($this->userData($request->user()));
    }

    /**
     * Logout — revoca el token actual.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Sesión cerrada']);
    }

    private function userData(User $user): array
    {
        return [
            'id'          => $user->id,
            'name'        => $user->name,
            'email'       => $user->email,
            'role'        => $user->role,
            'role_label'  => $user->role_label,
            'avatar'      => $user->avatar,
            'is_active'   => $user->is_active,
            'last_login'  => $user->last_login_at?->diffForHumans(),
            'permissions' => [
                'manage_users'      => $user->can('manage-users'),
                'manage_products'   => $user->can('manage-products'),
                'manage_categories' => $user->can('manage-categories'),
                'manage_warehouses' => $user->can('manage-warehouses'),
                'manage_suppliers'  => $user->can('manage-suppliers'),
                'manage_customers'  => $user->can('manage-customers'),
                'manage_orders'     => $user->can('manage-orders'),
                'manage_import'     => $user->can('manage-import'),
                'manage_alerts'     => $user->can('manage-alerts'),
                'create_movements'  => $user->can('create-movements'),
                'operate_orders'    => $user->can('operate-orders'),
                'view_inventory'    => $user->can('view-inventory'),
                'view_reports'      => $user->can('view-reports'),
            ],
        ];
    }
}

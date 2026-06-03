<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckAbility
{
    public function handle(Request $request, Closure $next, string $ability): Response
    {
        if (! $request->user()?->can($ability)) {
            return response()->json(['message' => 'Sin permisos suficientes.'], 403);
        }

        return $next($request);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'name', 'email', 'password', 'role',
        'avatar', 'is_active', 'last_login_at',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'is_active'     => 'boolean',
        'last_login_at' => 'datetime',
        'password'      => 'hashed',
    ];

    // ── Permisos por rol ───────────────────────────────────────
    public function isSuperAdmin(): bool { return $this->role === 'superadmin'; }
    public function isAdmin(): bool      { return in_array($this->role, ['superadmin', 'admin']); }

    public function can(string $ability, mixed $arguments = []): bool
    {
        return match ($ability) {
            // Solo superadmin gestiona usuarios
            'manage-users'      => $this->isSuperAdmin(),

            // Admin y superadmin gestionan catálogo, almacenes y datos maestros
            'manage-products'   => $this->isAdmin(),
            'manage-categories' => $this->isAdmin(),
            'manage-warehouses' => $this->isAdmin(),
            'manage-suppliers'  => $this->isAdmin(),
            'manage-customers'  => $this->isAdmin(),
            'manage-orders'     => $this->isAdmin(),
            'manage-import'     => $this->isAdmin(),
            'manage-alerts'     => $this->isAdmin(),

            // Almacenista y superiores registran movimientos y reciben/despachan
            'create-movements'  => in_array($this->role, ['superadmin', 'admin', 'almacenista']),
            'operate-orders'    => in_array($this->role, ['superadmin', 'admin', 'almacenista']),

            // Todos los roles autenticados pueden ver
            'view-inventory'    => true,
            'view-reports'      => true,

            default => parent::can($ability, $arguments),
        };
    }

    public function getRoleLabelAttribute(): string
    {
        return match ($this->role) {
            'superadmin'  => 'Super Admin',
            'admin'       => 'Administrador',
            'almacenista' => 'Almacenista',
            'consulta'    => 'Solo Consulta',
            default       => $this->role,
        };
    }
}

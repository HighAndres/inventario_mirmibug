<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\User;
use App\Models\Warehouse;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Usuarios por defecto ──────────────────────────────
        $users = [
            ['name' => 'Super Admin',   'email' => 'superadmin@mirmi.com', 'role' => 'superadmin',   'password' => 'Admin1234!'],
            ['name' => 'Administrador', 'email' => 'admin@mirmi.com',      'role' => 'admin',        'password' => 'Admin1234!'],
            ['name' => 'Almacenista',   'email' => 'almacen@mirmi.com',    'role' => 'almacenista',  'password' => 'Almacen1234!'],
            ['name' => 'Consulta',      'email' => 'consulta@mirmi.com',   'role' => 'consulta',     'password' => 'Consulta1234!'],
        ];

        foreach ($users as $u) {
            User::firstOrCreate(['email' => $u['email']], [
                'name'     => $u['name'],
                'role'     => $u['role'],
                'password' => Hash::make($u['password']),
            ]);
        }

        // ── Almacén principal ─────────────────────────────────
        $warehouse = Warehouse::firstOrCreate(['code' => 'ALM-001'], [
            'name'        => 'Almacén Principal',
            'responsible' => 'Admin',
        ]);

        // ── Categorías de ejemplo ─────────────────────────────
        $categorias = [
            ['name' => 'Electrónica',  'icon' => 'cpu',       'color' => '#6366f1'],
            ['name' => 'Oficina',      'icon' => 'briefcase', 'color' => '#0ea5e9'],
            ['name' => 'Limpieza',     'icon' => 'sparkles',  'color' => '#10b981'],
            ['name' => 'Herramientas', 'icon' => 'wrench',    'color' => '#f59e0b'],
        ];

        foreach ($categorias as $cat) {
            Category::firstOrCreate(['slug' => Str::slug($cat['name'])], $cat);
        }

        echo "\n✅ Datos de ejemplo creados\n";
        echo "   Usuarios:\n";
        foreach ($users as $u) {
            echo "     {$u['role']:15} → {$u['email']}\n";
        }
    }
}

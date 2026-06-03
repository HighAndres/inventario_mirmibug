<?php

namespace App\Console\Commands;

use App\Mail\StockAlertMail;
use App\Models\Product;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class SendStockAlerts extends Command
{
    protected $signature   = 'inventory:stock-alerts {--force : Enviar aunque no haya cambios}';
    protected $description = 'Envía alertas de stock crítico a los administradores';

    public function handle(): int
    {
        $criticalProducts = Product::with(['category', 'stock'])
            ->where('is_active', true)
            ->where('track_stock', true)
            ->get()
            ->filter(fn($p) => $p->total_stock <= $p->min_stock)
            ->map(fn($p) => [
                'name'      => $p->name,
                'sku'       => $p->sku,
                'category'  => $p->category->name ?? '—',
                'unit'      => $p->unit,
                'stock'     => $p->total_stock,
                'min_stock' => $p->min_stock,
            ])
            ->values()
            ->toArray();

        if (empty($criticalProducts)) {
            $this->info('✅ Sin productos en stock crítico.');
            return self::SUCCESS;
        }

        // Enviar a todos los superadmin y admin activos
        $recipients = User::whereIn('role', ['superadmin', 'admin'])
            ->where('is_active', true)
            ->pluck('email')
            ->toArray();

        if (empty($recipients)) {
            $this->warn('⚠️  No hay administradores activos para notificar.');
            return self::SUCCESS;
        }

        foreach ($recipients as $email) {
            Mail::to($email)->send(
                new StockAlertMail($criticalProducts, config('app.name'))
            );
        }

        $this->info("📧 Alerta enviada a " . count($recipients) . " administrador(es).");
        $this->info("   Productos críticos: " . count($criticalProducts));

        return self::SUCCESS;
    }
}

<?php

use Illuminate\Support\Facades\Schedule;

/*
|----------------------------------------------------------------------
| Tareas programadas — Mirmi Inventario
|----------------------------------------------------------------------
*/

// Alertas de stock crítico: todos los días a las 8 AM
Schedule::command('inventory:stock-alerts')
    ->dailyAt('08:00')
    ->emailOutputOnFailure(env('ADMIN_EMAIL', 'admin@mirmi.com'));

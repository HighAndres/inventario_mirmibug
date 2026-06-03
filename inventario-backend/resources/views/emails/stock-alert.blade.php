<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Alerta de Stock Crítico</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f8fafc; color: #0f172a; }
    .wrapper { max-width: 600px; margin: 32px auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,.08); }
    .header { background: #4f46e5; padding: 32px; text-align: center; }
    .header h1 { color: #fff; font-size: 22px; font-weight: 700; }
    .header p  { color: #c7d2fe; font-size: 13px; margin-top: 6px; }
    .badge { display: inline-block; background: #fef3c7; color: #92400e; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; margin-top: 12px; }
    .body { padding: 32px; }
    .intro { font-size: 14px; color: #475569; margin-bottom: 24px; line-height: 1.6; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    thead th { background: #f1f5f9; padding: 10px 12px; text-align: left; font-weight: 600; color: #64748b; font-size: 11px; text-transform: uppercase; letter-spacing: .5px; }
    tbody tr { border-bottom: 1px solid #f1f5f9; }
    tbody tr:hover { background: #fafafa; }
    tbody td { padding: 10px 12px; vertical-align: middle; }
    .product-name { font-weight: 600; color: #1e293b; }
    .sku { font-family: monospace; font-size: 11px; color: #94a3b8; }
    .stock-critical { color: #dc2626; font-weight: 700; }
    .stock-min { color: #94a3b8; }
    .pill { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; }
    .pill-red    { background: #fee2e2; color: #dc2626; }
    .pill-yellow { background: #fef3c7; color: #d97706; }
    .footer { background: #f8fafc; padding: 20px 32px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
    .footer a { color: #6366f1; text-decoration: none; }
  </style>
</head>
<body>
<div class="wrapper">
  <!-- Header -->
  <div class="header">
    <h1>⚠️ Alerta de Stock Crítico</h1>
    <p>{{ $appName }}</p>
    <span class="badge">{{ count($criticalProducts) }} producto{{ count($criticalProducts) !== 1 ? 's' : '' }} requieren atención</span>
  </div>

  <!-- Body -->
  <div class="body">
    <p class="intro">
      Los siguientes productos han alcanzado o están por debajo de su nivel de stock mínimo configurado.
      Te recomendamos realizar una orden de compra o ajuste de inventario a la brevedad.
    </p>

    <table>
      <thead>
        <tr>
          <th>Producto</th>
          <th>Categoría</th>
          <th style="text-align:right">Stock Actual</th>
          <th style="text-align:right">Mínimo</th>
          <th style="text-align:center">Estado</th>
        </tr>
      </thead>
      <tbody>
        @foreach($criticalProducts as $p)
        <tr>
          <td>
            <div class="product-name">{{ $p['name'] }}</div>
            <div class="sku">{{ $p['sku'] }}</div>
          </td>
          <td style="color:#64748b">{{ $p['category'] }}</td>
          <td style="text-align:right">
            <span class="stock-critical">{{ $p['stock'] }}</span>
            <span style="font-size:11px;color:#94a3b8"> {{ $p['unit'] }}</span>
          </td>
          <td style="text-align:right" class="stock-min">{{ $p['min_stock'] }}</td>
          <td style="text-align:center">
            @if($p['stock'] == 0)
              <span class="pill pill-red">Sin stock</span>
            @else
              <span class="pill pill-yellow">Crítico</span>
            @endif
          </td>
        </tr>
        @endforeach
      </tbody>
    </table>
  </div>

  <!-- Footer -->
  <div class="footer">
    Este correo fue generado automáticamente por <strong>{{ $appName }}</strong>.<br>
    {{ now()->format('d/m/Y H:i') }}
  </div>
</div>
</body>
</html>

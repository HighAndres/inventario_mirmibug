<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Orden de Salida {{ $order->folio }}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 11px; color: #1e293b; line-height: 1.5; }
    .page { padding: 32px 40px; }

    /* Header */
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; border-bottom: 3px solid #059669; padding-bottom: 20px; }
    .brand h1 { font-size: 22px; font-weight: 700; color: #059669; }
    .brand p  { font-size: 11px; color: #64748b; }
    .os-info   { text-align: right; }
    .os-folio  { font-size: 20px; font-weight: 700; color: #1e293b; }
    .os-status { display: inline-block; padding: 3px 12px; border-radius: 20px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; margin-top: 4px; }
    .status-borrador   { background: #f1f5f9; color: #64748b; }
    .status-confirmada { background: #d1fae5; color: #065f46; }
    .status-despachada { background: #e0e7ff; color: #4338ca; }
    .status-cancelada  { background: #fee2e2; color: #dc2626; }

    /* Grid info */
    .info-grid { display: table; width: 100%; margin-bottom: 24px; }
    .info-col  { display: table-cell; width: 50%; vertical-align: top; padding-right: 16px; }
    .info-col:last-child { padding-right: 0; padding-left: 16px; }
    .info-box  { background: #f8fafc; border-radius: 8px; padding: 14px; border: 1px solid #e2e8f0; }
    .info-box h3 { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .8px; color: #64748b; margin-bottom: 8px; }
    .info-row  { display: flex; gap: 6px; margin-bottom: 4px; }
    .info-label{ font-weight: 600; color: #64748b; min-width: 80px; }
    .info-val  { color: #1e293b; }

    /* Tabla ítems */
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    thead th { background: #059669; color: #fff; padding: 9px 12px; text-align: left; font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: .4px; }
    thead th.num { text-align: right; }
    tbody tr { border-bottom: 1px solid #f1f5f9; }
    tbody tr:nth-child(even) { background: #f8fafc; }
    tbody td { padding: 9px 12px; vertical-align: middle; }
    tbody td.num { text-align: right; font-variant-numeric: tabular-nums; }
    .product-name { font-weight: 600; color: #1e293b; }
    .product-sku  { font-size: 10px; color: #94a3b8; }

    /* Totales */
    .totals { width: 280px; margin-left: auto; }
    .totals table { margin-bottom: 0; }
    .totals td { padding: 5px 12px; border: none; }
    .totals td:first-child { color: #64748b; }
    .totals td:last-child  { text-align: right; font-variant-numeric: tabular-nums; font-weight: 600; }
    .totals tr.grand { background: #059669; }
    .totals tr.grand td { color: #fff; font-size: 13px; padding: 8px 12px; }

    /* Notes */
    .notes { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px; margin-top: 16px; }
    .notes h4 { font-size: 10px; font-weight: 700; color: #14532d; margin-bottom: 4px; }
    .notes p  { font-size: 11px; color: #166534; }

    /* Footer / firmas */
    .footer { margin-top: 36px; border-top: 1px solid #e2e8f0; padding-top: 12px; display: flex; justify-content: space-between; font-size: 10px; color: #94a3b8; }
    .signature-area { display: table; width: 100%; margin-top: 40px; }
    .sig-col { display: table-cell; width: 33%; text-align: center; }
    .sig-line { border-top: 1px solid #94a3b8; padding-top: 6px; color: #64748b; font-size: 10px; margin-top: 36px; }
  </style>
</head>
<body>
<div class="page">

  <!-- Header -->
  <div class="header">
    <div class="brand">
      <h1>{{ $appName }}</h1>
      <p>Sistema de Inventario — Remisión de Salida</p>
    </div>
    <div class="os-info">
      <p style="font-size:11px;color:#64748b;margin-bottom:2px">ORDEN DE SALIDA</p>
      <div class="os-folio">{{ $order->folio }}</div>
      <div class="os-status status-{{ $order->status }}">{{ $order->status_label }}</div>
      <p style="font-size:10px;color:#94a3b8;margin-top:6px">Fecha: {{ ($order->order_date ?? $order->created_at)->format('d/m/Y') }}</p>
      @if($order->delivery_date)
      <p style="font-size:10px;color:#94a3b8">Entrega prometida: {{ $order->delivery_date->format('d/m/Y') }}</p>
      @endif
      @if($order->dispatched_date)
      <p style="font-size:10px;color:#059669;font-weight:600">Despachada: {{ $order->dispatched_date->format('d/m/Y') }}</p>
      @endif
    </div>
  </div>

  <!-- Cliente + Almacén origen -->
  <div class="info-grid">
    <div class="info-col">
      <div class="info-box">
        <h3>Cliente</h3>
        <div style="font-size:13px;font-weight:700;color:#1e293b;margin-bottom:6px">{{ $order->customer->name }}</div>
        <div class="info-row"><span class="info-label">Código:</span><span class="info-val">{{ $order->customer->code }}</span></div>
        @if($order->customer->rfc)
        <div class="info-row"><span class="info-label">RFC/NIT:</span><span class="info-val">{{ $order->customer->rfc }}</span></div>
        @endif
        @if($order->customer->contact_name)
        <div class="info-row"><span class="info-label">Contacto:</span><span class="info-val">{{ $order->customer->contact_name }}</span></div>
        @endif
        @if($order->customer->email)
        <div class="info-row"><span class="info-label">Email:</span><span class="info-val">{{ $order->customer->email }}</span></div>
        @endif
        @if($order->customer->phone)
        <div class="info-row"><span class="info-label">Teléfono:</span><span class="info-val">{{ $order->customer->phone }}</span></div>
        @endif
        @if($order->customer->address)
        <div class="info-row"><span class="info-label">Dirección:</span><span class="info-val">{{ $order->customer->address }}</span></div>
        @endif
      </div>
    </div>
    <div class="info-col">
      <div class="info-box">
        <h3>Despacho desde</h3>
        <div style="font-size:13px;font-weight:700;color:#1e293b;margin-bottom:6px">{{ $order->warehouse->name }}</div>
        <div class="info-row"><span class="info-label">Código:</span><span class="info-val">{{ $order->warehouse->code }}</span></div>
        @if($order->warehouse->address)
        <div class="info-row"><span class="info-label">Dirección:</span><span class="info-val">{{ $order->warehouse->address }}</span></div>
        @endif
        <div style="margin-top:8px;padding-top:8px;border-top:1px solid #e2e8f0">
          <div class="info-row"><span class="info-label">Elaboró:</span><span class="info-val">{{ $order->createdBy->name ?? '—' }}</span></div>
          @if($order->customer->credit_days)
          <div class="info-row"><span class="info-label">Crédito:</span><span class="info-val">{{ $order->customer->credit_days }} días</span></div>
          @endif
          <div class="info-row"><span class="info-label">Moneda:</span><span class="info-val">{{ $order->currency }}</span></div>
        </div>
      </div>
    </div>
  </div>

  <!-- Tabla de ítems -->
  <table>
    <thead>
      <tr>
        <th style="width:36px">#</th>
        <th>Producto / Descripción</th>
        <th>Categoría</th>
        <th class="num" style="width:80px">Cantidad</th>
        <th class="num" style="width:90px">Precio</th>
        <th class="num" style="width:60px">Desc%</th>
        <th class="num" style="width:110px">Total</th>
      </tr>
    </thead>
    <tbody>
      @foreach($order->items as $i => $item)
      <tr>
        <td style="color:#94a3b8;text-align:center">{{ $i + 1 }}</td>
        <td>
          @if($item->product)
          <div class="product-name">{{ $item->product->name }}</div>
          <div class="product-sku">SKU: {{ $item->product->sku }}</div>
          @else
          <div class="product-name">{{ $item->description ?? '—' }}</div>
          @endif
        </td>
        <td style="color:#64748b">{{ $item->product->category->name ?? '—' }}</td>
        <td class="num">{{ number_format($item->quantity, 2) }}{{ $item->product ? ' '.$item->product->unit : '' }}</td>
        <td class="num">{{ $order->currency }} {{ number_format($item->unit_price, 2) }}</td>
        <td class="num">{{ $item->discount > 0 ? number_format($item->discount, 1).'%' : '—' }}</td>
        <td class="num" style="font-weight:600">{{ $order->currency }} {{ number_format($item->total, 2) }}</td>
      </tr>
      @endforeach
    </tbody>
  </table>

  <!-- Totales -->
  <div class="totals">
    <table>
      <tr>
        <td>Subtotal</td>
        <td>{{ $order->currency }} {{ number_format($order->subtotal, 2) }}</td>
      </tr>
      @if($order->discount > 0)
      <tr>
        <td>Descuento</td>
        <td>- {{ $order->currency }} {{ number_format($order->discount, 2) }}</td>
      </tr>
      @endif
      <tr>
        <td>IVA ({{ $order->tax_rate }}%)</td>
        <td>{{ $order->currency }} {{ number_format($order->tax_amount, 2) }}</td>
      </tr>
      <tr class="grand">
        <td>TOTAL</td>
        <td>{{ $order->currency }} {{ number_format($order->total, 2) }}</td>
      </tr>
    </table>
  </div>

  @if($order->notes)
  <div class="notes">
    <h4>Notas / Condiciones</h4>
    <p>{{ $order->notes }}</p>
  </div>
  @endif

  <!-- Firmas -->
  <div class="signature-area" style="margin-top:48px">
    <div class="sig-col">
      <div class="sig-line">Elaboró: {{ $order->createdBy->name ?? '—' }}</div>
    </div>
    <div class="sig-col">
      <div class="sig-line">Entregó: _____________________</div>
    </div>
    <div class="sig-col">
      <div class="sig-line">Recibió: _____________________</div>
    </div>
  </div>

  <!-- Footer -->
  <div class="footer">
    <span>{{ $appName }} — Sistema de Inventario</span>
    <span>Generado el {{ now()->format('d/m/Y H:i') }}</span>
    <span>{{ $order->folio }}</span>
  </div>

</div>
</body>
</html>

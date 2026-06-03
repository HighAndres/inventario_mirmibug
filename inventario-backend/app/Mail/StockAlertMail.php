<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class StockAlertMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public array $criticalProducts,
        public string $appName = 'Mirmi Inventario'
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "⚠️ Alerta de Stock Crítico — {$this->appName}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.stock-alert',
        );
    }
}

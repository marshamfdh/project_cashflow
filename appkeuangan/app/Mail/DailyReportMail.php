<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class DailyReportMail extends Mailable
{
    use Queueable, SerializesModels;

    public $user;
    public $dateStr;
    public $totalBalance;
    public $income;
    public $expense;
    public $chartUrl;

    /**
     * Create a new message instance.
     */
    public function __construct($user, $dateStr, $totalBalance, $income, $expense, $chartLabels, $chartIncome, $chartExpense)
    {
        $this->user = $user;
        $this->dateStr = $dateStr;
        $this->totalBalance = $totalBalance;
        $this->income = $income;
        $this->expense = $expense;

        $chartConfig = [
            'type' => 'bar',
            'data' => [
                'labels' => $chartLabels,
                'datasets' => [
                    [
                        'label' => 'Pemasukan',
                        'data' => $chartIncome,
                        'backgroundColor' => '#22c55e', // text-green-500
                        'borderRadius' => 4,
                        'borderWidth' => 0
                    ],
                    [
                        'label' => 'Pengeluaran',
                        'data' => $chartExpense,
                        'backgroundColor' => '#ef4444', // text-red-500
                        'borderRadius' => 4,
                        'borderWidth' => 0
                    ]
                ]
            ],
            'options' => [
                'plugins' => [
                    'legend' => [
                        'position' => 'top',
                        'labels' => [
                            'boxWidth' => 12,
                            'padding' => 15,
                            'font' => [ 'size' => 11, 'family' => 'sans-serif' ]
                        ]
                    ]
                ],
                'scales' => [
                    'x' => [
                        'grid' => [ 'display' => false ],
                        'ticks' => [ 'font' => [ 'size' => 10 ] ]
                    ],
                    'y' => [
                        'grid' => [ 'borderDash' => [3, 3], 'color' => '#e2e8f0' ],
                        'ticks' => [ 'font' => [ 'size' => 10 ] ],
                        'beginAtZero' => true
                    ]
                ]
            ]
        ];

        $this->chartUrl = 'https://quickchart.io/chart?v=3&c=' . urlencode(json_encode($chartConfig)) . '&width=500&height=290';
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Laporan Keuangan Harian - ' . $this->dateStr,
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.daily-report',
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}

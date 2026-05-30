<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <title>Laporan Keuangan Harian</title>
</head>

<body style="
    margin:0;
    padding:0;
    background-color:#fafafa;
    font-family:-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color:#0f172a;
">

    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#fafafa;padding:40px 0;">
        <tr>
            <td align="center">

                <!-- MAIN CONTAINER -->
                <table width="520" cellpadding="0" cellspacing="0" style="
                background-color:#ffffff;
                border:1px solid #e2e8f0;
                border-radius:12px;
                overflow:hidden;
            ">
                    <!-- APP LOGO / HEADER -->
                    <tr>
                        <td style="
                        padding:32px 32px 0 32px;
                        text-align:center;
                    ">
                            <div style="
                            font-size:22px;
                            font-weight:900;
                            letter-spacing:-0.5px;
                            color:#4f46e5;
                            margin-bottom:8px;
                        ">
                                Cashflow<span style="color:#0f172a"></span>
                            </div>
                        </td>
                    </tr>

                    <!-- TITLE -->
                    <tr>
                        <td style="
                        padding:16px 32px 24px 32px;
                        text-align:center;
                        border-bottom:1px solid #f1f5f9;
                    ">
                            <h2 style="
                            margin:0;
                            font-size:18px;
                            font-weight:600;
                            color:#0f172a;
                        ">
                                Laporan Keuangan Harian
                            </h2>
                            <p style="
                            margin:6px 0 0;
                            font-size:14px;
                            color:#64748b;
                        ">
                                {{ $dateStr }}
                            </p>
                        </td>
                    </tr>

                    <!-- CONTENT -->
                    <tr>
                        <td style="padding:32px;">

                            {{-- TEST MODE WARNING --}}
                            @if(config('mail.test_mode'))
                                    <div style="
                                    background-color:#fef2f2;
                                    border:1px solid #fecdd3;
                                    color:#e11d48;
                                    padding:12px;
                                    font-size:13px;
                                    text-align:center;
                                    border-radius:8px;
                                    margin-bottom:24px;
                                    font-weight:500;
                                ">
                                        ⚠️ EMAIL TESTING – BUKAN DATA PRODUKSI
                                    </div>
                            @endif

                            <p style="
                            font-size:15px;
                            line-height:1.6;
                            margin:0 0 24px 0;
                            color:#334155;
                        ">
                                Halo <strong style="color:#0f172a">{{ $user->name }}</strong>,<br>
                                Berikut adalah ringkasan aktivitas keuanganmu.
                            </p>


                            <!-- TOTAL SALDO -->
                            <div style="
                            background-color:#f8fafc;
                            border:1px solid #e2e8f0;
                            padding:20px;
                            border-radius:8px;
                            margin-bottom:16px;
                            text-align:center;
                        ">
                                <p style="
                                font-size:12px;
                                color:#64748b;
                                text-transform:uppercase;
                                font-weight:600;
                                margin:0 0 8px;
                                letter-spacing:0.5px;
                            ">
                                    Total Saldo Tersedia
                                </p>
                                <p style="
                                font-size:28px;
                                font-weight:700;
                                margin:0;
                                color:#0f172a;
                                letter-spacing:-0.5px;
                            ">
                                    Rp {{ number_format($totalBalance, 0, ',', '.') }}
                                </p>
                            </div>

                            <!-- 2 COLUMNS FOR INCOME & EXPENSE -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                                <tr>
                                    <!-- PEMASUKAN -->
                                    <td width="48%" style="
                                    background-color:#ffffff;
                                    padding:16px;
                                    border-radius:8px;
                                    border:1px solid #e2e8f0;
                                    vertical-align:top;
                                ">
                                        <p style="
                                        font-size:11px;
                                        color:#64748b;
                                        text-transform:uppercase;
                                        font-weight:600;
                                        margin:0 0 6px;
                                    ">
                                            Pemasukan
                                        </p>
                                        <p style="
                                        font-size:18px;
                                        font-weight:700;
                                        margin:0;
                                        color:#10b981;
                                    ">
                                            + Rp {{ number_format($income, 0, ',', '.') }}
                                        </p>
                                    </td>

                                    <td width="4%"></td> <!-- SPACER -->

                                    <!-- PENGELUARAN -->
                                    <td width="48%" style="
                                    background-color:#ffffff;
                                    padding:16px;
                                    border-radius:8px;
                                    border:1px solid #e2e8f0;
                                    vertical-align:top;
                                ">
                                        <p style="
                                        font-size:11px;
                                        color:#64748b;
                                        text-transform:uppercase;
                                        font-weight:600;
                                        margin:0 0 6px;
                                    ">
                                            Pengeluaran
                                        </p>
                                        <p style="
                                        font-size:18px;
                                        font-weight:700;
                                        margin:0;
                                        color:#ef4444;
                                    ">
                                            - Rp {{ number_format($expense, 0, ',', '.') }}
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <!-- CHART SECTION -->
                            @if($income > 0 || $expense > 0 || !empty($chartUrl))
                                <div
                                    style="margin-bottom: 24px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px;">
                                    <p
                                        style="font-size:12px; color:#64748b; text-transform:uppercase; font-weight:600; margin:0 0 16px; letter-spacing:0.5px; text-align:center;">
                                        Arus Kas - Mingguan (7 Hari Terakhir)
                                    </p>
                                    <div style="text-align: center;">
                                        <img src="{{ $chartUrl }}" alt="Grafik Arus Kas Mingguan"
                                            style="max-width: 100%; height: auto; display: block; margin: 0 auto;">
                                    </div>
                                </div>
                            @endif

                            <!-- MOTIVATION -->
                            <div style="border-top:1px solid #f1f5f9; padding-top:24px;">
                                <p style="
                                font-size:14px;
                                color:#64748b;
                                text-align:center;
                                font-style:italic;
                                margin:0;
                                line-height:1.5;
                            ">
                                    "Setiap rupiah yang dikelola dengan baik hari ini, adalah jaminan ketenangan di masa
                                    depan."
                                </p>
                            </div>

                        </td>
                    </tr>

                </table>

                <!-- FOOTER -->
                <table width="520" cellpadding="0" cellspacing="0">
                    <tr>
                        <td style="
                        padding:24px 0;
                        font-size:12px;
                        color:#94a3b8;
                        text-align:center;
                        line-height:1.6;
                    ">
                            Sistem Otomatis <strong>ProjectCashflow</strong><br>
                            &copy; {{ date('Y') }} ProjectCashflow
                        </td>
                    </tr>
                </table>

            </td>
        </tr>
    </table>

</body>

</html>
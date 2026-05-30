import React, { useEffect } from 'react';
import { Head } from '@inertiajs/react';
import { formatCurrency } from '@/lib/utils';

interface PrintReportProps {
    user: any;
    period: {
        month: number;
        year: number;
        label: string;
    };
    summary: {
        income: number;
        expense: number;
        net: number;
    };
    transactions: any[];
    budgets: any[];
    debts: any[];
    subscriptions: any[];
}

export default function PrintReport({
    user,
    period,
    summary,
    transactions,
    budgets,
    debts,
    subscriptions
}: PrintReportProps) {
    useEffect(() => {
        const timer = setTimeout(() => {
            window.print();
        }, 1200);
        return () => clearTimeout(timer);
    }, []);

    const renderAmount = (amount: number, type: 'INCOME' | 'EXPENSE' | 'DEBT' | 'RECEIVABLE' | 'GENERAL' = 'GENERAL') => {
        const formatted = formatCurrency(Math.abs(amount));
        if (type === 'EXPENSE' || type === 'DEBT') {
            return `(${formatted})`;
        }
        return formatted;
    };

    return (
        <div className="min-h-screen bg-white p-12 text-black print:p-0" style={{ fontFamily: "'Inter', Arial, sans-serif" }}>
            <Head title={`Laporan Keuangan - ${period.label}`} />

            {/* HEADER LAPORAN */}
            <div className="flex justify-between items-start border-b-4 border-black pb-4 mb-10">
                <div className="space-y-1">
                    <h1 className="text-xl font-bold uppercase tracking-tight">Laporan Keuangan Bulanan</h1>
                    <div className="flex items-center gap-2 text-sm">
                        <span className="bg-black text-white px-2 py-0.5 font-bold uppercase tracking-widest text-[10px]">Periode</span>
                        <span className="font-semibold text-lg">{period.label}</span>
                    </div>
                </div>
                <div className="text-right flex flex-col justify-between h-full">
                    <div className="font-bold text-xl uppercase tracking-tighter italic">AppCashflow</div>
                    <div className="text-[11px] text-gray-600 mt-2">
                        <p>Pemilik: <span className="font-bold text-black uppercase">{user.name}</span></p>
                        <p>Dicetak: {new Date().toLocaleString('id-ID')}</p>
                    </div>
                </div>
            </div>

            {/* RINGKASAN EKSEKUTIF */}
            <section className="mb-12">
                <h3 className="text-sm font-bold uppercase mb-4 border-b border-gray-300 pb-1">1. Ringkasan Arus Kas</h3>
                <div className="grid grid-cols-4 gap-4">
                    <div className="border border-black p-3 bg-gray-50">
                        <p className="text-[10px] font-bold text-gray-500 uppercase">Pemasukan</p>
                        <p className="text-lg font-bold text-emerald-700">{renderAmount(summary.income, 'INCOME')}</p>
                    </div>
                    <div className="border border-black p-3 bg-gray-50">
                        <p className="text-[10px] font-bold text-gray-500 uppercase">Pengeluaran</p>
                        <p className="text-lg font-bold text-rose-700">{renderAmount(summary.expense, 'EXPENSE')}</p>
                    </div>
                    <div className="border border-black p-3 bg-gray-950 text-white">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Arus Kas Bersih</p>
                        <p className="text-lg font-bold">
                            {summary.net >= 0 ? renderAmount(summary.net, 'INCOME') : renderAmount(summary.net, 'EXPENSE')}
                        </p>
                    </div>
                    <div className="border border-black p-3 bg-gray-50">
                        <p className="text-[10px] font-bold text-gray-500 uppercase">Persentase</p>
                        <p className={`text-lg font-bold ${summary.income > 0 ? (summary.net > 0 ? 'text-emerald-700' : 'text-rose-700') : ''}`}>
                            {summary.income > 0 ? Math.round((summary.net / summary.income) * 100) : 0}%
                        </p>
                    </div>
                </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                {/* ANGGARAN */}
                <section className="break-inside-avoid">
                    <h3 className="text-sm font-bold uppercase mb-3 border-b border-gray-300 pb-1">2. Anggaran & Realisasi</h3>
                    <table className="w-full text-xs border-collapse">
                        <thead>
                            <tr className="bg-gray-100 border-y border-black">
                                <th className="p-2 text-left">Kategori</th>
                                <th className="p-2 text-right">Limit</th>
                                <th className="p-2 text-right">Terpakai</th>
                                <th className="p-2 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {budgets.length > 0 ? budgets.map((b, i) => (
                                <tr key={i} className="hover:bg-gray-50">
                                    <td className="p-2 font-medium">{b.category}</td>
                                    <td className="p-2 text-right font-mono">{renderAmount(b.limit, 'INCOME')}</td>
                                    <td className="p-2 text-right font-mono">{renderAmount(b.used, 'EXPENSE')}</td>
                                    <td className="p-2 text-right">
                                        <span className={`font-bold ${b.percent > 100 ? 'text-rose-600' : b.percent > 80 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                            {b.percent}%
                                        </span>
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan={4} className="p-4 text-center text-gray-400">N/A</td></tr>
                            )}
                        </tbody>
                    </table>
                </section>

                {/* LANGGANAN */}
                <section className="break-inside-avoid">
                    <h3 className="text-sm font-bold uppercase mb-3 border-b border-gray-300 pb-1">3. Biaya Berlangganan</h3>
                    <table className="w-full text-xs border-collapse">
                        <thead>
                            <tr className="bg-gray-100 border-y border-black">
                                <th className="p-2 text-left">Layanan</th>
                                <th className="p-2 text-left">Siklus</th>
                                <th className="p-2 text-right">Biaya</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {subscriptions.length > 0 ? subscriptions.map((s, i) => (
                                <tr key={i}>
                                    <td className="p-2 font-medium">{s.name}</td>
                                    <td className="p-2 text-gray-500 italic">{s.cycle}</td>
                                    <td className="p-2 text-right font-mono font-semibold">{renderAmount(s.amount, 'EXPENSE')}</td>
                                </tr>
                            )) : (
                                <tr><td colSpan={3} className="p-4 text-center text-gray-400">N/A</td></tr>
                            )}
                        </tbody>
                    </table>
                </section>
            </div>

            {/* HUTANG & PIUTANG */}
            <section className="mb-12 break-inside-avoid">
                <h3 className="text-sm font-bold uppercase mb-3 border-b border-gray-300 pb-1">4. Status Hutang & Piutang</h3>
                <table className="w-full text-xs border-collapse">
                    <thead>
                        <tr className="bg-black text-white">
                            <th className="p-2 text-left uppercase">Nama Item</th>
                            <th className="p-2 text-left uppercase">Jenis</th>
                            <th className="p-2 text-right uppercase">Total Kontrak</th>
                            <th className="p-2 text-right uppercase">Sisa Tagihan</th>
                            <th className="p-2 text-center uppercase">Jatuh Tempo</th>
                        </tr>
                    </thead>
                    <tbody className="border border-black">
                        {debts.length > 0 ? debts.map((d, i) => (
                            <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                <td className="p-2 font-bold border-r border-gray-100">{d.name}</td>
                                <td className="p-2 border-r border-gray-100">
                                    <span className={`font-bold ${d.type === 'DEBT' ? 'text-rose-600' : 'text-emerald-600'}`}>
                                        {d.type === 'DEBT' ? 'HUTANG' : 'PIUTANG'}
                                    </span>
                                </td>
                                <td className="p-2 text-right border-r border-gray-100 font-mono">{renderAmount(d.total, 'INCOME')}</td>
                                <td className="p-2 text-right font-bold font-mono text-rose-600">{renderAmount(d.remaining, d.type === 'DEBT' ? 'DEBT' : 'RECEIVABLE')}</td>
                                <td className="p-2 text-center text-gray-500">{d.due_date}</td>
                            </tr>
                        )) : (
                            <tr><td colSpan={5} className="p-4 text-center text-gray-400">Data Tidak Ditemukan</td></tr>
                        )}
                    </tbody>
                </table>
            </section>

            {/* RIWAYAT TRANSAKSI FULL */}
            <section className="mb-8">
                <h3 className="text-sm font-bold uppercase mb-4 border-b-2 border-black pb-1">5. Log Transaksi Lengkap</h3>
                <table className="w-full text-[10px] border-collapse">
                    <thead>
                        <tr className="border-b-2 border-black">
                            <th className="p-2 text-left font-bold uppercase">Tanggal</th>
                            <th className="p-2 text-left font-bold uppercase underline">Deskripsi Transaksi</th>
                            <th className="p-2 text-left font-bold uppercase">Kategori</th>
                            <th className="p-2 text-left font-bold uppercase">Sumber Akun</th>
                            <th className="p-2 text-right font-bold uppercase">Nominal</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {transactions.length > 0 ? transactions.map((t, i) => (
                            <tr key={i} className={t.type === 'INCOME' ? 'bg-emerald-50/50' : ''}>
                                <td className="p-2 font-medium whitespace-nowrap">{t.date}</td>
                                <td className="p-2 max-w-[200px] truncate">{t.description || '-'}</td>
                                <td className="p-2 uppercase text-gray-600 font-semibold">{t.category}</td>
                                <td className="p-2 text-gray-500 italic">{t.account}</td>
                                <td className={`p-2 text-right font-bold font-mono ${t.type === 'INCOME' ? 'text-emerald-700' : 'text-black'}`}>
                                    {renderAmount(t.amount, t.type as any)}
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan={5} className="p-4 text-center text-gray-400">Nihil</td></tr>
                        )}
                    </tbody>
                </table>
            </section>

            {/* FOOTER */}
            <div className="mt-20 flex justify-between items-end border-t border-gray-100 pt-6">
                <div className="text-[10px] text-gray-400 italic">
                    Laporan ini dihasilkan secara otomatis oleh sistem AppCashflow.
                    <br />Tanggung jawab keakuratan data sepenuhnya ada pada pengguna.
                </div>
                <div className="w-40 text-center border-t border-black pt-2">
                    <p className="text-xs font-bold uppercase">{user.name}</p>
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest">(User Account)</p>
                </div>
            </div>
        </div>
    );
}

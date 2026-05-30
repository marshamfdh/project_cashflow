import Heading from '@/components/heading'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
    SelectValue,
} from '@/components/ui/select'
import AppLayout from '@/layouts/app-layout'
import { Debt } from '@/types/debts'
import { router } from '@inertiajs/core'
import { Head } from '@inertiajs/react'
import { formatCurrency } from '@/lib/utils'
import {
    Calendar,
    Wallet,
    HandCoins
} from 'lucide-react'
import { useMemo, useState } from 'react'
import DebtActions from './components/debt-actions'
import ActionsCell from './components/actions-cell'
import { AddDebtModal } from './components/add-debt-modal'


type DebtTypeOption = { id: number; label: string }
type DebtStatus = 'Semua' | 'Berjalan' | 'Jatuh Tempo' | 'Lunas'
type SortOption =
    | 'newest'
    | 'oldest'
    | 'due_asc'
    | 'amount_desc'
    | 'progress_desc'

function RingProgress({
    value,
    size = 84,
    stroke = 10,
    className = '',
    isCompleted = false,
}: {
    value: number
    size?: number
    stroke?: number
    className?: string
    isCompleted?: boolean
}) {
    const v = Math.max(0, Math.min(100, value))
    const r = (size - stroke) / 2
    const c = 2 * Math.PI * r
    const dash = (v / 100) * c

    return (
        <div
            className={`relative inline-flex items-center justify-center ${className}`}
            style={{ width: size, height: size }}
        >
            <svg width={size} height={size} className="block">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke="currentColor"
                    className="text-muted"
                    strokeWidth={stroke}
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke={isCompleted ? '#000000ff' : 'currentColor'}
                    className={isCompleted ? '' : 'text-foreground'}
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={`${dash} ${c - dash}`}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
            </svg>

            <div className="absolute text-center leading-tight">
                <div className={`text-[11px] font-medium ${isCompleted ? 'text-black' : 'text-muted-foreground'}`}>
                    {Math.round(v)}%
                </div>
            </div>
        </div>
    )
}

function StatCard({
    title,
    value,
    icon,
    helper,
}: {
    title: string
    value: string
    icon: React.ReactNode
    helper?: string
}) {
    return (
        <Card className="border shadow-sm">
            <CardContent className="flex items-center justify-between p-5">
                <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{title}</p>
                    <p className="text-xl font-bold tracking-tight">{value}</p>
                    {helper && (
                        <p className="text-xs text-muted-foreground">{helper}</p>
                    )}
                </div>
                <div className="rounded-2xl bg-muted p-3">{icon}</div>
            </CardContent>
        </Card>
    )
}

function SemiGauge({ value }: { value: number }) {
    const v = Math.max(0, Math.min(100, value))
    const r = 90
    const c = Math.PI * r
    const dash = (v / 100) * c

    return (
        <div className="w-full">
            <svg viewBox="0 0 220 130" className="w-full">
                <path
                    d="M 20 110 A 90 90 0 0 1 200 110"
                    fill="none"
                    stroke="currentColor"
                    className="text-muted"
                    strokeWidth="16"
                    strokeLinecap="round"
                />
                <path
                    d="M 20 110 A 90 90 0 0 1 200 110"
                    fill="none"
                    stroke="currentColor"
                    className="text-foreground"
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeDasharray={`${dash} ${c - dash}`}
                />
            </svg>
        </div>
    )
}

export default function Index({
    debts,
    debtTypes,
}: {
    debts: Debt[]
    debtTypes: DebtTypeOption[]
}) {
    const [isDeleting, setIsDeleting] = useState<number | null>(null)
    const [preview, setPreview] = useState<Debt | null>(null)

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState<DebtStatus>('Semua')
    const [typeFilter, setTypeFilter] = useState<string>('all')
    const [sortBy, setSortBy] = useState<SortOption>('newest')

    const handleDelete = (id: number) => {
        setIsDeleting(id)
        router.delete(route('hutang.destroy', id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(null)
            },
        })
    }

    const getStatus = (debt: Debt) => {
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        const dueDate = debt.due_date ? new Date(debt.due_date) : null
        if (dueDate) dueDate.setHours(0, 0, 0, 0)

        const remaining = Number(debt.remaining_amount)
        if (remaining <= 0) return 'Lunas'
        if (remaining > 0 && dueDate && dueDate < today) {
            return 'Jatuh Tempo'
        }
        return 'Berjalan'
    }

    const getProgress = (debt: Debt) => {
        if (debt.total_amount === 0) return 0
        return Math.min(
            ((debt.total_amount - debt.remaining_amount) / debt.total_amount) * 100,
            100,
        )
    }

    const getDebtTypeLabel = (debt: Debt) => {
        const debtTypeId =
            typeof debt.debt_type === 'object'
                ? debt.debt_type?.id
                : debt.debt_type_id

        return (
            debtTypes.find((type) => type.id === debtTypeId)?.label ??
            'Tidak diketahui'
        )
    }

    const filteredDebts = useMemo(() => {
        let data = [...debts]

        data = data.filter((debt) => {
            const status = getStatus(debt)
            const typeLabel = getDebtTypeLabel(debt)

            const matchesSearch = debt.debt_name
                .toLowerCase()
                .includes(search.toLowerCase())

            const matchesStatus =
                statusFilter === 'Semua' || status === statusFilter

            const matchesType =
                typeFilter === 'all' || typeLabel === typeFilter

            return matchesSearch && matchesStatus && matchesType
        })

        data.sort((a, b) => {
            switch (sortBy) {
                case 'oldest':
                    return (
                        new Date(a.start_date).getTime() -
                        new Date(b.start_date).getTime()
                    )
                case 'due_asc':
                    return (
                        new Date(a.due_date ?? a.start_date).getTime() -
                        new Date(b.due_date ?? b.start_date).getTime()
                    )
                case 'amount_desc':
                    return b.total_amount - a.total_amount
                case 'progress_desc':
                    return getProgress(b) - getProgress(a)
                case 'newest':
                default:
                    return (
                        new Date(b.start_date).getTime() -
                        new Date(a.start_date).getTime()
                    )
            }
        })

        return data
    }, [debts, search, statusFilter, typeFilter, sortBy])

    const stats = useMemo(() => {
        const berjalan = filteredDebts.filter(
            (debt) => getStatus(debt) === 'Berjalan'
        ).length;
        const jatuhTempo = filteredDebts.filter(
            (debt) => getStatus(debt) === 'Jatuh Tempo'
        ).length;
        const lunas = filteredDebts.filter(
            (debt) => getStatus(debt) === 'Lunas'
        ).length;

        const totalAmount = filteredDebts.reduce(
            (sum, debt) => sum + Number(debt.total_amount),
            0,
        )
        const remainingAmount = filteredDebts.reduce(
            (sum, debt) => sum + Number(debt.remaining_amount),
            0,
        )
        const paidAmount = totalAmount - remainingAmount
        const paidPercentage =
            totalAmount > 0 ? Math.min(Math.round((paidAmount / totalAmount) * 100), 100) : 0

        return {
            total: filteredDebts.length,
            berjalan,
            jatuhTempo,
            lunas,
            totalAmount,
            remainingAmount,
            paidAmount,
            paidPercentage,
        }
    }, [filteredDebts])

    const topDebts = [...filteredDebts]
        .sort((a, b) => b.total_amount - a.total_amount)
        .slice(0, 5)

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Hutang & Piutang', href: '/debts' },
            ]}
        >
            <Head title="Hutang & Piutang" />

            <div className="flex flex-col gap-6 p-2 md:p-4">
                <CardContent className="space-y-6 p-2 md:p-4">
                    <div className="px-1">
                        <Heading
                            title="Hutang & Piutang"
                            description="Kelola hutang, piutang, progress pembayaran, dan pantau jatuh tempo dengan lebih rapi."
                        />
                    </div>

                    {/* Actions and Filters */}
                    <ActionsCell
                        search={search}
                        setSearch={setSearch}
                        statusFilter={statusFilter}
                        setStatusFilter={setStatusFilter}
                        typeFilter={typeFilter}
                        setTypeFilter={setTypeFilter}
                        sortBy={sortBy}
                        setSortBy={setSortBy}
                        debtTypes={debtTypes}
                    />

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            title="Total Data"
                            value={`${stats.total} item`}
                            helper="Sesuai hasil filter"
                            icon={<Wallet className="h-5 w-5 text-foreground" />}
                        />
                        <StatCard
                            title="Total Nominal"
                            value={formatCurrency(stats.totalAmount)}
                            helper="Akumulasi seluruh debt"
                            icon={<Wallet className="h-5 w-5 text-foreground" />}
                        />
                        <StatCard
                            title="Sudah Dibayar"
                            value={formatCurrency(stats.paidAmount)}
                            helper={`${Math.round(stats.paidPercentage)}% dari total`}
                            icon={
                                <div className="rounded-full">
                                    <svg
                                        className="h-5 w-5 text-primary"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                </div>
                            }
                        />
                        <StatCard
                            title="Jatuh Tempo"
                            value={`${stats.jatuhTempo} item`}
                            helper="Perlu segera ditindaklanjuti"
                            icon={
                                <div className="rounded-full">
                                    <svg
                                        className="h-5 w-5 text-destructive"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                        />
                                    </svg>
                                </div>
                            }
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-5 overflow-y-auto lg:grid-cols-3">
                        {/* LEFT */}
                        <div className="lg:col-span-2">
                            <div className="grid grid-cols-1 gap-6 pr-1 md:grid-cols-2">
                                {filteredDebts.length > 0 ? (
                                    filteredDebts.map((debt) => {
                                        const status = getStatus(debt)
                                        const progress = getProgress(debt)
                                        const isCompleted = status === 'Lunas'
                                        const isOverdue = status === 'Jatuh Tempo'
                                        const debtTypeLabel = getDebtTypeLabel(debt)
                                        const paidAmount = debt.total_amount - debt.remaining_amount

                                        return (
                                            <Card
                                                key={debt.id}
                                                onClick={() => setPreview(debt)}
                                                className="flex h-full flex-col border shadow-sm transition-shadow hover:shadow-md cursor-pointer"
                                            >
                                                <CardContent className="p-5">
                                                    {/* Header */}
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <div className="rounded-2xl bg-muted/50 p-2.5 text-foreground">
                                                                <HandCoins className="h-5 w-5" />
                                                            </div>

                                                            <div className="min-w-0">
                                                                <div className="truncate text-base font-semibold">
                                                                    {debt.debt_name}
                                                                </div>

                                                                <div className="mt-0.5 text-xs text-muted-foreground">
                                                                    {debtTypeLabel}
                                                                </div>

                                                                <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                                                    <Calendar className="h-3.5 w-3.5" />
                                                                    {new Date(debt.start_date).toLocaleDateString('id-ID', {
                                                                        day: 'numeric',
                                                                        month: 'short',
                                                                    })}
                                                                    {debt.due_date &&
                                                                        ` - ${new Date(debt.due_date).toLocaleDateString(
                                                                            'id-ID',
                                                                            {
                                                                                day: 'numeric',
                                                                                month: 'short',
                                                                                year: 'numeric',
                                                                            }
                                                                        )}`}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-1">
                                                            <DebtActions
                                                                debt={debt}
                                                                debtTypes={debtTypes}
                                                                onDelete={handleDelete}
                                                                isDeleting={isDeleting === debt.id}
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Body */}
                                                    <div className="mt-5 grid grid-cols-[auto_1fr] items-start gap-4">
                                                        <div>
                                                            <RingProgress value={progress} isCompleted={isCompleted} />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <div className="text-xs text-muted-foreground">Dibayar</div>

                                                            <div className="mt-1 flex items-baseline gap-1 whitespace-nowrap tabular-nums min-w-0">
                                                                <span className="text-lg font-bold leading-tight shrink-0">
                                                                    {formatCurrency(paidAmount)}
                                                                </span>
                                                                <span className="truncate text-sm font-medium text-muted-foreground">
                                                                    / {formatCurrency(debt.total_amount)}
                                                                </span>
                                                            </div>

                                                            <div className="mt-3">
                                                                {isCompleted ? (
                                                                    <Badge
                                                                        variant="secondary"
                                                                        className="border-green-200 bg-green-100 text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-400"
                                                                    >
                                                                        Selesai
                                                                    </Badge>
                                                                ) : isOverdue ? (
                                                                    <Badge
                                                                        variant="destructive"
                                                                        className="border-destructive/20 bg-destructive/10 text-destructive"
                                                                    >
                                                                        Jatuh Tempo
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge
                                                                        variant="secondary"
                                                                        className="border-border bg-muted/50 text-foreground"
                                                                    >
                                                                        Berjalan
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        )
                                    })
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-16 text-center md:col-span-2 mt-30">
                                        <div className="rounded-full bg-muted/50 p-4 mb-4">
                                            <HandCoins className="h-10 w-10 text-muted-foreground" />
                                        </div>

                                        <p className="text-sm font-bold text-foreground">
                                            Belum ada catatan hutang
                                        </p>

                                        <p className="text-xs text-muted-foreground mb-6">
                                            Mulai catat hutang atau piutang kamu untuk pemantauan yang lebih baik.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* RIGHT */}
                        <div className="lg:col-span-1">
                            <div className="space-y-6 pr-1">
                                <Card className="border shadow-sm">
                                    <CardContent className="px-5 pb-2 pt-2">
                                        <div>
                                            <div className="text-m font-semibold">Ringkasan Pembayaran</div>
                                            <div className="mt-1 text-xl font-bold">{formatCurrency(stats.totalAmount)}</div>
                                            <div className="mt-1 text-xs text-muted-foreground">Total nominal seluruhnya</div>
                                        </div>

                                        <div className="mt-4">
                                            <SemiGauge value={stats.paidPercentage} />
                                        </div>

                                        <div className="mt-2 text-center">
                                            <div className="text-xs text-muted-foreground">
                                                {stats.paidPercentage}% terbayar
                                            </div>
                                            <div className="text-xl font-bold">{formatCurrency(stats.paidAmount)}</div>
                                        </div>

                                        <div className="mt-4 rounded-2xl border bg-muted/30 p-3 text-sm">
                                            <div className="flex items-center justify-between">
                                                <span className="text-muted-foreground">Sisa</span>
                                                <span className="font-semibold text-primary">
                                                    {formatCurrency(stats.remainingAmount)}
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="border shadow-sm">
                                    <CardContent className="px-5 pb-2 pt-2">
                                        <div className="flex items-center justify-between">
                                            <div className="text-m font-semibold">Nominal Terbesar</div>
                                            <Badge variant="outline" className="rounded-full font-normal">
                                                Ringkas
                                            </Badge>
                                        </div>

                                        <div className="mt-4 space-y-3">
                                            {topDebts.length ? (
                                                topDebts.map((d) => (
                                                    <div
                                                        key={d.id}
                                                        className="flex items-center justify-between rounded-2xl border p-3"
                                                    >
                                                        <div className="min-w-0">
                                                            <div className="truncate text-sm font-medium">
                                                                {d.debt_name}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                total nominal
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <div className="text-sm font-semibold">
                                                                {formatCurrency(d.total_amount)}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">—</div>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="text-sm text-muted-foreground">Belum ada data.</div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>

                            </div>
                        </div>
                    </div>
                </CardContent>
            </div>

            {preview && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-white/50 backdrop-blur-[3px] dark:bg-black/80"
                    onClick={() => setPreview(null)}
                >
                    <div
                        className="w-full max-w-md rounded-3xl border bg-card p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <div className="text-sm text-muted-foreground">Detail Hutang / Piutang</div>
                                <h2 className="truncate text-xl font-bold text-foreground">
                                    {preview.debt_name}
                                </h2>
                            </div>

                            <Badge
                                variant="secondary"
                                className={`shrink-0 ${getStatus(preview) === 'Lunas'
                                    ? 'border-green-200 bg-green-100 text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-400'
                                    : getStatus(preview) === 'Jatuh Tempo'
                                        ? 'border-destructive/20 bg-destructive/10 text-destructive'
                                        : 'border-border bg-muted/50 text-foreground'
                                    }`}
                            >
                                {getStatus(preview) === 'Lunas' ? 'Selesai' : getStatus(preview)}
                            </Badge>
                        </div>

                        <div className="mt-6 grid grid-cols-[auto_1fr] items-center gap-4">
                            <RingProgress value={getProgress(preview)} />

                            <div className="min-w-0">
                                <div className="text-xs text-muted-foreground">Dibayar</div>
                                <div className="mt-1 flex min-w-0 items-baseline gap-1 tabular-nums">
                                    <span className="shrink-0 text-xl font-bold text-foreground">
                                        {formatCurrency(preview.total_amount - preview.remaining_amount)}
                                    </span>
                                    <span className="truncate text-sm font-medium text-muted-foreground">
                                        / {formatCurrency(preview.total_amount)}
                                    </span>
                                </div>

                                <div className="mt-3 text-sm text-muted-foreground">
                                    Sisa{' '}
                                    <span className="font-semibold text-primary">
                                        {formatCurrency(preview.remaining_amount)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl border bg-muted/50 p-4">
                                <div className="text-xs text-muted-foreground">Tanggal Mulai</div>
                                <div className="mt-1 font-semibold text-foreground">
                                    {new Date(preview.start_date).toLocaleDateString('id-ID', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                    })}
                                </div>
                            </div>

                            <div className="rounded-2xl border bg-muted/50 p-4">
                                <div className="text-xs text-muted-foreground">Jatuh Tempo</div>
                                <div className="mt-1 font-semibold text-foreground">
                                    {preview.due_date
                                        ? new Date(preview.due_date).toLocaleDateString('id-ID', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric',
                                        })
                                        : '-'}
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <Button onClick={() => setPreview(null)} className="rounded-xl px-5 bg-muted text-foreground hover:bg-border">
                                Tutup
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    )
}
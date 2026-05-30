import { Head, router } from '@inertiajs/react'
import AppLayout from '@/layouts/app-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trash2, Calendar, ChevronLeft, ChevronRight, Wallet } from 'lucide-react'
import Swal from 'sweetalert2'
import { toast } from 'sonner'
import { EditBudgetModal } from './components/edit-budget-modal'
import { BudgetActionsCell } from './components/actions-cell'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Pencil, MoreHorizontal } from 'lucide-react'
import type { BudgetResponse, FinancialCategory } from '@/types/budget'
import Heading from '@/components/heading'
import { formatCurrency } from '@/lib/utils'
import { useState } from 'react'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'

function RingProgress({
    value,
    size = 84,
    stroke = 10,
    className = '',
}: {
    value: number
    size?: number
    stroke?: number
    className?: string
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
                    stroke="currentColor"
                    className="text-foreground"
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={`${dash} ${c - dash}`}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
            </svg>

            <div className="absolute text-center leading-tight">
                <div className="text-[11px] font-medium text-muted-foreground">{v}%</div>
            </div>
        </div>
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
    budgets,
    categories,
    filters,
}: {
    budgets: BudgetResponse
    categories: FinancialCategory[]
    filters: any
}) {
    const [preview, setPreview] = useState<BudgetResponse['data'][number] | null>(null)
    const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    const confirmDelete = () => {
        if (!deleteConfirm) return
        setIsDeleting(true)
        router.delete(route('budgets.destroy', deleteConfirm), {
            onSuccess: () => {
                setDeleteConfirm(null)
                setIsDeleting(false)
            },
            onError: () => setIsDeleting(false)
        })
    }

    const totalBudget = budgets.data.reduce((acc, curr) => acc + Number(curr.budget_amount), 0)
    const totalUsed = budgets.data.reduce((acc, curr) => acc + Number(curr.used_amount || 0), 0)
    const totalLeft = Math.max(totalBudget - totalUsed, 0)
    const totalPercent = totalBudget > 0 ? Math.min(Math.round((totalUsed / totalBudget) * 100), 100) : 0

    const mostExpenses = [...budgets.data].sort((a, b) => Number(b.budget_amount) - Number(a.budget_amount))

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Anggaran', href: '/anggaran' },
            ]}
        >
            <Head title="Anggaran" />

            <div className="flex flex-col gap-6 p-2 md:p-4">
                <CardContent className="space-y-6 p-2 md:p-4">
                    <div className="px-1">
                        <Heading
                            title="Anggaran"
                            description="Manajemen dan pantau alokasi dana sistem."
                        />
                    </div>

                    <BudgetActionsCell
                        search={filters.search || ''}
                        status={filters.status || ''}
                        period={filters.period || ''}
                        categories={categories}
                    />

                    <div className={`grid grid-cols-1 gap-5 overflow-y-auto lg:grid-cols-3`}>
                        {/* LEFT */}
                        <div className="lg:col-span-2">
                            <div className="grid grid-cols-1 gap-6 pr-1 md:grid-cols-2">
                                {budgets.data.length > 0 ? (
                                    budgets.data.map((item) => {
                                        const usedAmount = Number(item.used_amount || 0)
                                        const limit = Number(item.budget_amount)
                                        const percent =
                                            limit > 0 ? Math.min(Math.round((usedAmount / limit) * 100), 100) : 0
                                        const isOver = usedAmount > limit

                                        return (
                                            <Card
                                                key={item.id}
                                                onClick={() => setPreview(item)}
                                                className="cursor-pointer flex h-full flex-col border shadow-sm transition-shadow hover:shadow-md"
                                            >
                                                <CardContent className="p-5">
                                                    {/* Header */}
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <div className="rounded-2xl bg-muted/50 p-2.5 text-foreground">
                                                                <Wallet className="h-5 w-5" />
                                                            </div>

                                                            <div className="min-w-0">
                                                                <div className="truncate text-base font-semibold">
                                                                    {item.category?.category_name || 'Tanpa Kategori'}
                                                                </div>

                                                                <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                                                    <Calendar className="h-3.5 w-3.5" />
                                                                    {new Date(item.period_start).toLocaleDateString('id-ID', {
                                                                        day: 'numeric',
                                                                        month: 'short',
                                                                    })}
                                                                    {item.period_end &&
                                                                        ` - ${new Date(item.period_end).toLocaleDateString('id-ID', {
                                                                            day: 'numeric',
                                                                            month: 'short',
                                                                            year: 'numeric',
                                                                        })}`}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild>
                                                                    <Button
                                                                        variant="ghost"
                                                                        className="h-8 w-8 p-0 hover:bg-muted"
                                                                        onClick={(e) => e.stopPropagation()}
                                                                    >
                                                                        <span className="sr-only">Buka menu</span>
                                                                        <MoreHorizontal className="h-4 w-4" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent align="end">
                                                                    <div onClick={(e) => e.stopPropagation()}>
                                                                        <EditBudgetModal
                                                                            budget={item}
                                                                            categories={categories}
                                                                            trigger={
                                                                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                                                                    <Pencil className="mr-2 h-4 w-4" />
                                                                                    Edit
                                                                                </DropdownMenuItem>
                                                                            }
                                                                        />
                                                                    </div>
                                                                    <DropdownMenuItem
                                                                        className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation()
                                                                            setDeleteConfirm(item.id)
                                                                        }}
                                                                    >

                                                                        <Trash2 className="mr-2 h-4 w-4 text-destructive group-hover:text-destructive transition-colors" />
                                                                        Hapus
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </div>
                                                    </div>

                                                    {/* Body */}
                                                    <div className="mt-5 grid grid-cols-[auto_1fr] items-start gap-4">
                                                        <div>
                                                            <RingProgress value={percent} />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <div className="text-xs text-muted-foreground">Terpakai</div>
                                                            <div className="mt-1 text-lg font-bold leading-tight tabular-nums">
                                                                {formatCurrency(usedAmount)}
                                                                <span className="ml-1 text-sm font-medium text-muted-foreground">
                                                                    / {formatCurrency(limit)}
                                                                </span>
                                                            </div>

                                                            <div className="mt-3">
                                                                {isOver ? (
                                                                    <Badge
                                                                        variant="destructive"
                                                                        className="border-destructive/20 bg-destructive/10 text-destructive"
                                                                    >
                                                                        Melebihi
                                                                    </Badge>
                                                                ) : percent >= 90 ? (
                                                                    <Badge
                                                                        variant="secondary"
                                                                        className="border-yellow-500/20 bg-yellow-500/10 text-yellow-500"
                                                                    >
                                                                        Waspada
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge
                                                                        variant="secondary"
                                                                        className="border-green-500 /20 bg-green-500/10 text-green-500"
                                                                    >
                                                                        Aman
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
                                            <Wallet className="h-10 w-10 text-muted-foreground" />
                                        </div>

                                        <p className="text-sm font-bold text-foreground">
                                            Belum ada anggaran
                                        </p>

                                        <p className="text-xs text-muted-foreground mb-6">
                                            Mulai buat rencana anggaran kamu untuk mengontrol pengeluaran.
                                        </p>
                                    </div>
                                )}

                                {budgets.last_page > 1 && (
                                    <div className="md:col-span-2">
                                        <div className="flex items-center justify-between border-t pt-4">
                                            <p className="text-sm text-muted-foreground">
                                                Menampilkan {budgets.from}–{budgets.to} dari {budgets.total} data
                                            </p>

                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-9 w-9 rounded-full p-0"
                                                    disabled={!budgets.prev_page_url}
                                                    onClick={() =>
                                                        budgets.prev_page_url &&
                                                        router.get(budgets.prev_page_url, {}, { preserveState: true })
                                                    }
                                                >
                                                    <ChevronLeft className="h-4 w-4" />
                                                </Button>

                                                <span className="text-sm font-medium">
                                                    {budgets.current_page} / {budgets.last_page}
                                                </span>

                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-9 w-9 rounded-full p-0"
                                                    disabled={!budgets.next_page_url}
                                                    onClick={() =>
                                                        budgets.next_page_url &&
                                                        router.get(budgets.next_page_url, {}, { preserveState: true })
                                                    }
                                                >
                                                    <ChevronRight className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* RIGHT */}
                        <div className="lg:col-span-1">
                            <div className="space-y-6 pr-1">
                                <Card className="border shadow-sm">
                                    <CardContent className="px-5 pb-1 pt-1">
                                        <div>
                                            <div className="text-m font-semibold">Anggaran Bulanan</div>
                                            <div className="mt-1 text-xl font-bold">{formatCurrency(totalBudget)}</div>
                                            <div className="mt-1 text-xs text-primary">● on track</div>
                                        </div>

                                        <div className="mt-4">
                                            <SemiGauge value={totalPercent} />
                                        </div>

                                        <div className="mt-2 text-center">
                                            <div className="text-xs text-muted-foreground">{totalPercent}% terpakai</div>
                                            <div className="text-xl font-bold">{formatCurrency(totalUsed)}</div>
                                        </div>

                                        <div className="mt-4 rounded-2xl border bg-muted/30 p-3 text-sm">
                                            <div className="flex items-center justify-between">
                                                <span className="text-muted-foreground">Sisa</span>
                                                <span className="font-semibold text-primary">
                                                    {formatCurrency(totalLeft)}
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="border shadow-sm">
                                    <CardContent className="px-5 pb-2 pt-2">
                                        <div className="flex items-center justify-between">
                                            <div className="text-m font-semibold">Pengeluaran Terbanyak</div>
                                            <Badge variant="outline" className="rounded-full font-normal">
                                                Bulan ini
                                            </Badge>
                                        </div>

                                        <div className="mt-4 space-y-3">
                                            {mostExpenses.length ? (
                                                mostExpenses.map((b) => (
                                                    <div
                                                        key={b.id}
                                                        className="flex items-center justify-between rounded-2xl border p-3"
                                                    >
                                                        <div className="min-w-0">
                                                            <div className="truncate text-sm font-medium">
                                                                {b.category?.category_name || 'Tanpa Kategori'}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                estimasi (berdasarkan limit)
                                                            </div>
                                                        </div>

                                                        <div className="text-right">
                                                            <div className="text-sm font-semibold">
                                                                {formatCurrency(Number(b.budget_amount))}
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

            <AlertDialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
                <AlertDialogContent className="sm:max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus data?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Data anggaran ini akan dihapus permanen.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter className="mt-4 sm:space-x-2">
                        <AlertDialogCancel disabled={isDeleting} className="bg-card text-foreground hover:bg-muted/50 border-border">
                            Batal
                        </AlertDialogCancel>
                        <AlertDialogAction
                            disabled={isDeleting}
                            onClick={confirmDelete}
                            className="bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                            {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {preview && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-primary/50 p-4 bg-white/50 backdrop-blur-[3px] dark:bg-black/80 "
                    onClick={() => setPreview(null)}
                >
                    <div
                        className="w-full max-w-md rounded-3xl border bg-card p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <div className="text-sm text-muted-foreground">Detail Anggaran</div>
                                <h2 className="truncate text-xl font-bold text-foreground">
                                    {preview.category?.category_name || 'Tanpa Kategori'}
                                </h2>
                            </div>

                            <Badge
                                variant="secondary"
                                className={`shrink-0 ${Number(preview.used_amount || 0) > Number(preview.budget_amount)
                                    ? 'border-destructive/20 bg-destructive/10 text-destructive'
                                    : Math.min(
                                        Math.round(
                                            ((Number(preview.used_amount || 0) / Number(preview.budget_amount || 1)) * 100)
                                        ),
                                        100
                                    ) >= 90
                                        ? 'border-chart-2/20 bg-chart-2/10 text-chart-2'
                                        : 'border-primary/20 bg-primary/10 text-primary'
                                    }`}
                            >
                                {Number(preview.used_amount || 0) > Number(preview.budget_amount)
                                    ? 'Melebihi'
                                    : Math.min(
                                        Math.round(
                                            ((Number(preview.used_amount || 0) / Number(preview.budget_amount || 1)) * 100)
                                        ),
                                        100
                                    ) >= 90
                                        ? 'Waspada'
                                        : 'Aman'}
                            </Badge>
                        </div>

                        <div className="mt-6 grid grid-cols-[auto_1fr] items-center gap-4">
                            <RingProgress
                                value={
                                    Number(preview.budget_amount) > 0
                                        ? Math.min(
                                            Math.round(
                                                (Number(preview.used_amount || 0) / Number(preview.budget_amount)) * 100
                                            ),
                                            100
                                        )
                                        : 0
                                }
                            />

                            <div className="min-w-0">
                                <div className="text-xs text-muted-foreground">Terpakai</div>

                                <div className="mt-1 flex min-w-0 items-baseline gap-1 whitespace-nowrap tabular-nums">
                                    <span className="shrink-0 text-xl font-bold text-foreground">
                                        {formatCurrency(Number(preview.used_amount || 0))}
                                    </span>
                                    <span className="truncate text-sm font-medium text-muted-foreground">
                                        / {formatCurrency(Number(preview.budget_amount))}
                                    </span>
                                </div>

                                <div className="mt-3">
                                    {Number(preview.used_amount || 0) > Number(preview.budget_amount) ? (
                                        <Badge
                                            variant="destructive"
                                            className="border-destructive/20 bg-destructive/10 text-destructive"
                                        >
                                            Melebihi
                                        </Badge>
                                    ) : Math.min(
                                        Math.round(
                                            ((Number(preview.used_amount || 0) / Number(preview.budget_amount || 1)) * 100)
                                        ),
                                        100
                                    ) >= 90 ? (
                                        <Badge
                                            variant="secondary"
                                            className="border-chart-2/20 bg-chart-2/10 text-chart-2"
                                        >
                                            Waspada
                                        </Badge>
                                    ) : (
                                        <Badge
                                            variant="secondary"
                                            className="border-primary/20 bg-primary/10 text-primary"
                                        >
                                            Aman
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl border bg-muted/50 p-4">
                                <div className="text-xs text-muted-foreground">Periode Mulai</div>
                                <div className="mt-1 font-semibold text-foreground">
                                    {new Date(preview.period_start).toLocaleDateString('id-ID', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                    })}
                                </div>
                            </div>

                            <div className="rounded-2xl border bg-muted/50 p-4">
                                <div className="text-xs text-muted-foreground">Periode Selesai</div>
                                <div className="mt-1 font-semibold text-foreground">
                                    {preview.period_end
                                        ? new Date(preview.period_end).toLocaleDateString('id-ID', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric',
                                        })
                                        : '-'}
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <Button onClick={() => setPreview(null)} className="rounded-xl px-5">
                                Tutup
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    )
}
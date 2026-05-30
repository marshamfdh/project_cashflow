import { Head, router } from '@inertiajs/react'
import AppLayout from '@/layouts/app-layout'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ChevronLeft, ChevronRight, Trash2, Calendar, Target, Plus, PiggyBank, TrendingUp } from 'lucide-react'
import { toast } from 'sonner'
import { useState } from 'react'
import ActionsCell from './components/actions-cell'
import type { SavingsResponse } from '@/types/savings'
import Heading from '@/components/heading'
import { formatCurrency } from '@/lib/utils'
import { EditSavingsModal } from './components/edit-savings-modal'
import { CreateSavingsModal } from './components/create-savings-modal'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Pencil, MoreHorizontal } from 'lucide-react'
import { ManageSavingsModal } from './components/manage-savings-modal'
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
                <div className={`text-[11px] font-medium ${isCompleted ? 'text-black' : 'text-muted-foreground'}`}>{v}%</div>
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
    savings,
    filters,
    all_savings,
}: {
    savings: SavingsResponse
    filters: any
    all_savings: { id: number; savings_name: string }[]
}) {

    const [preview, setPreview] = useState<any | null>(null)
    const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    const confirmDelete = () => {
        if (!deleteConfirm) return
        setIsDeleting(true)
        router.delete(route('tabungan.destroy', deleteConfirm), {
            onSuccess: () => {
                setDeleteConfirm(null)
                setIsDeleting(false)
            },
            onError: () => setIsDeleting(false)
        })
    }

    const totalTarget = savings.data.reduce((acc, curr) => acc + Number(curr.target_amount), 0)
    const totalSaved = savings.data.reduce((acc, curr) => acc + Number(curr.current_collected), 0)
    const totalLeft = Math.max(totalTarget - totalSaved, 0)
    const totalPercent = totalTarget > 0 ? Math.min(Math.round((totalSaved / totalTarget) * 100), 100) : 0

    const topTargets = [...savings.data].sort((a, b) => Number(b.target_amount) - Number(a.target_amount))

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Tabungan', href: '/tabungan' },
            ]}
        >
            <Head title="Tabungan" />

            <div className="flex flex-col gap-6 p-2 md:p-4">
                <CardContent className="space-y-6 p-2 md:p-4">
                    <div className="px-1">
                        <Heading
                            title="Tabungan"
                            description="Kelola tujuan tabungan keuangan anda."
                        />
                    </div>

                    <ActionsCell filters={filters} savingsOptions={all_savings} />

                    <div className="grid grid-cols-1 gap-5 overflow-y-auto lg:grid-cols-3">
                        {/* LEFT */}
                        <div className="lg:col-span-2">
                            <div className="grid grid-cols-1 gap-6 pr-1 md:grid-cols-2">
                                {savings.data.length > 0 ? (
                                    savings.data.map((item) => {
                                        const savedAmount = Number(item.current_collected)
                                        const targetAmount = Number(item.target_amount)
                                        const percent =
                                            targetAmount > 0
                                                ? Math.min(Math.round((savedAmount / targetAmount) * 100), 100)
                                                : 0

                                        const isCompleted = savedAmount >= targetAmount
                                        const isOverdue =
                                            item.end_date && new Date(item.end_date) < new Date() && !isCompleted

                                        return (
                                            <Card
                                                key={item.id}
                                                onClick={() => setPreview(item)}
                                                className="flex h-full flex-col border shadow-sm transition-shadow hover:shadow-md cursor-pointer"
                                            >
                                                <CardContent className="p-5">
                                                    {/* Header */}
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <div className="rounded-2xl bg-muted/50 p-2.5 text-foreground">
                                                                <Target className="h-5 w-5" />
                                                            </div>

                                                            <div className="min-w-0">
                                                                <div className="truncate text-base font-semibold">
                                                                    {item.savings_name}
                                                                </div>

                                                                <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                                                    <Calendar className="h-3.5 w-3.5" />
                                                                    {new Date(item.start_date).toLocaleDateString('id-ID', {
                                                                        day: 'numeric',
                                                                        month: 'short',
                                                                    })}
                                                                    {item.end_date &&
                                                                        ` - ${new Date(item.end_date).toLocaleDateString(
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
                                                                        <ManageSavingsModal
                                                                            savingsOptions={all_savings}
                                                                            defaultTab="funds"
                                                                            defaultSavingsId={item.id}
                                                                            trigger={
                                                                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                                                                    <Plus className="mr-2 h-4 w-4" />
                                                                                    Kelola Dana
                                                                                </DropdownMenuItem>
                                                                            }
                                                                        />
                                                                    </div>
                                                                    <div onClick={(e) => e.stopPropagation()}>
                                                                        <EditSavingsModal 
                                                                            savings={item} 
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
                                                            <RingProgress value={percent} isCompleted={isCompleted} />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <div className="text-xs text-muted-foreground">Terkumpul</div>

                                                            <div className="mt-1 flex items-baseline gap-1 whitespace-nowrap tabular-nums min-w-0">
                                                                <span className="text-lg font-bold leading-tight shrink-0">
                                                                    {formatCurrency(savedAmount)}
                                                                </span>
                                                                <span className="truncate text-sm font-medium text-muted-foreground">
                                                                    / {formatCurrency(targetAmount)}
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
                                                                        Terlambat
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge
                                                                        variant="secondary"
                                                                        className="border-border bg-muted/50 text-foreground"
                                                                    >
                                                                        Aktif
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
                                            <PiggyBank className="h-10 w-10 text-muted-foreground" />
                                        </div>

                                        <p className="text-sm font-bold text-foreground">
                                            Belum ada tabungan
                                        </p>

                                        <p className="text-xs text-muted-foreground mb-6">
                                            Mulai buat tujuan tabungan pertama kamu untuk mengelola masa depan.
                                        </p>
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
                                            <div className="text-m font-semibold">Ringkasan Tabungan</div>
                                            <div className="mt-1 text-xl font-bold">{formatCurrency(totalTarget)}</div>
                                            <div className="mt-1 text-xs text-muted-foreground">Total target</div>
                                        </div>

                                        <div className="mt-4">
                                            <SemiGauge value={totalPercent} />
                                        </div>

                                        <div className="mt-2 text-center">
                                            <div className="text-xs text-muted-foreground">
                                                {totalPercent}% terkumpul
                                            </div>
                                            <div className="text-xl font-bold">{formatCurrency(totalSaved)}</div>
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
                                            <div className="text-m font-semibold">Target Terbesar</div>
                                            <Badge variant="outline" className="rounded-full font-normal">
                                                Ringkas
                                            </Badge>
                                        </div>

                                        <div className="mt-4 space-y-3">
                                            {topTargets.length ? (
                                                topTargets.map((t) => (
                                                    <div
                                                        key={t.id}
                                                        className="flex items-center justify-between rounded-2xl border p-3"
                                                    >
                                                        <div className="min-w-0">
                                                            <div className="truncate text-sm font-medium">
                                                                {t.savings_name}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">target</div>
                                                        </div>
                                                        <div className="text-right">
                                                            <div className="text-sm font-semibold">
                                                                {formatCurrency(Number(t.target_amount))}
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
                            Data tabungan ini akan dihapus permanen.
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
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-white/50 backdrop-blur-[3px] dark:bg-black/80"
                    onClick={() => setPreview(null)}
                >
                    <div
                        className="w-full max-w-md rounded-3xl border bg-card p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <div className="text-sm text-muted-foreground">Detail Tabungan</div>
                                <h2 className="truncate text-xl font-bold text-foreground">
                                    {preview.savings_name}
                                </h2>
                            </div>

                            <Badge
                                variant="secondary"
                                className={`shrink-0 ${Number(preview.current_collected) >= Number(preview.target_amount)
                                    ? 'border-green-200 bg-green-100 text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-400'
                                    : preview.end_date && new Date(preview.end_date) < new Date()
                                        ? 'border-destructive/20 bg-destructive/10 text-destructive'
                                        : 'border-border bg-muted/50 text-foreground'
                                    }`}
                            >
                                {Number(preview.current_collected) >= Number(preview.target_amount)
                                    ? 'Selesai'
                                    : preview.end_date && new Date(preview.end_date) < new Date()
                                        ? 'Terlambat'
                                        : 'Aktif'}
                            </Badge>
                        </div>

                        <div className="mt-6 grid grid-cols-[auto_1fr] items-center gap-4">
                            <RingProgress
                                value={
                                    Number(preview.target_amount) > 0
                                        ? Math.min(
                                            Math.round(
                                                (Number(preview.current_collected) / Number(preview.target_amount)) * 100
                                            ),
                                            100
                                        )
                                        : 0
                                }
                                isCompleted={Number(preview.current_collected) >= Number(preview.target_amount)}
                            />

                            <div className="min-w-0">
                                <div className="text-xs text-muted-foreground">Terkumpul</div>
                                <div className="mt-1 flex min-w-0 items-baseline gap-1 tabular-nums">
                                    <span className="shrink-0 text-xl font-bold text-foreground">
                                        {formatCurrency(preview.current_collected)}
                                    </span>
                                    <span className="truncate text-sm font-medium text-muted-foreground">
                                        / {formatCurrency(preview.target_amount)}
                                    </span>
                                </div>

                                <div className="mt-3 text-sm text-muted-foreground">
                                    Sisa{' '}
                                    <span className="font-semibold text-primary">
                                        {formatCurrency(
                                            Math.max(
                                                Number(preview.target_amount) - Number(preview.current_collected),
                                                0
                                            )
                                        )}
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
                                <div className="text-xs text-muted-foreground">Target Selesai</div>
                                <div className="mt-1 font-semibold text-foreground">
                                    {preview.end_date
                                        ? new Date(preview.end_date).toLocaleDateString('id-ID', {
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
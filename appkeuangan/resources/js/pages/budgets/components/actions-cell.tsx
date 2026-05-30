import { router } from '@inertiajs/react'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Search, Filter, CalendarClock, Plus } from 'lucide-react'
import { AddBudgetModal } from './add-budget-modal'
import { Button } from '@/components/ui/button'
import type { FinancialCategory } from '@/types/budget'

interface BudgetActionsCellProps {
    search: string
    status: string
    period: string
    categories: FinancialCategory[]
}

export function BudgetActionsCell({
    search,
    status,
    period,
    categories,
}: BudgetActionsCellProps) {
    const handleChange = (key: string, value: string) => {
        router.get(
            route('budgets.index'),
            {
                search,
                status,
                period,
                [key]: value === 'all' ? '' : value,
            },
            {
                preserveState: true,
                replace: true,
            }
        )
    }

    return (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative w-full lg:max-w-[320px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    placeholder="Cari anggaran..."
                    defaultValue={search}
                    onChange={(e) => handleChange('search', e.target.value)}
                    className="h-9 bg-card rounded-md pl-10 text-sm"
                />
            </div>

            {/* Filters + Add */}
            <div className="flex w-full flex-wrap items-center justify-end gap-3 lg:w-auto">
                {/* Status */}
                <Select
                    value={status || 'all'}
                    onValueChange={(val) => handleChange('status', val)}
                >
                    <SelectTrigger className="h-9 w-[150px] min-w-0 rounded-md text-sm bg-card">
                        <div className="flex min-w-0 items-center gap-2">
                            <Filter className="h-4 w-4 shrink-0 text-muted-foreground" />
                            <div className="min-w-0 flex-1 truncate text-left">
                                <SelectValue placeholder="Semua" />
                            </div>
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Semua</SelectItem>
                        <SelectItem value="safe">Aman</SelectItem>
                        <SelectItem value="warning">Mendekati Limit</SelectItem>
                        <SelectItem value="over">Over Budget</SelectItem>
                    </SelectContent>
                </Select>

                {/* Periode */}
                <Select
                    value={period || 'all'}
                    onValueChange={(val) => handleChange('period', val)}
                >
                    <SelectTrigger className="h-9 w-[150px] rounded-md text-sm bg-card">
                        <div className="flex items-center gap-2">
                            <CalendarClock className="h-4 w-4 text-muted-foreground" />
                            <SelectValue placeholder="Periode" />
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Semua</SelectItem>
                        <SelectItem value="active">Aktif</SelectItem>
                        <SelectItem value="upcoming">Akan Datang</SelectItem>
                        <SelectItem value="expired">Berakhir</SelectItem>
                    </SelectContent>
                </Select>

                {/* Add */}
                <AddBudgetModal
                    categories={categories}
                    trigger={
                        <Button className="h-9 w-full rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 lg:w-auto flex items-center gap-2">
                            <Plus className="h-4 w-4" />
                            Tambah
                        </Button>
                    }
                />
            </div>
        </div>
    )
}
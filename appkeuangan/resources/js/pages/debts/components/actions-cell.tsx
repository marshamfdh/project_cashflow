import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Search, ArrowUpDown, Filter } from 'lucide-react'
import { AddDebtModal } from './add-debt-modal'

type DebtStatus = 'Semua' | 'Berjalan' | 'Jatuh Tempo' | 'Lunas'
type SortOption =
    | 'newest'
    | 'oldest'
    | 'due_asc'
    | 'amount_desc'
    | 'progress_desc'

interface ActionsCellProps {
    search: string
    setSearch: (val: string) => void
    statusFilter: DebtStatus
    setStatusFilter: (val: DebtStatus) => void
    typeFilter: string
    setTypeFilter: (val: string) => void
    sortBy: SortOption
    setSortBy: (val: SortOption) => void
    debtTypes: { id: number; label: string }[]
}

export default function ActionsCell({
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    sortBy,
    setSortBy,
    debtTypes,
}: ActionsCellProps) {
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between px-1">
            {/* Search */}
            <div className="relative w-full lg:max-w-[320px]">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    placeholder="Cari hutang/piutang..."
                    className="h-9 bg-card rounded-md pl-10 text-sm"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Filters + Add */}
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val as DebtStatus)}>
                    <SelectTrigger className="h-9 w-[130px] rounded-md text-sm bg-card">
                        <div className="flex w-full min-w-0 items-center gap-2">
                            <Filter className="h-4 w-4 shrink-0 text-muted-foreground" />
                            <div className="flex-1 min-w-0 truncate text-left">
                                <SelectValue placeholder="Status" />
                            </div>
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Semua">Semua</SelectItem>
                        <SelectItem value="Berjalan">Berjalan</SelectItem>
                        <SelectItem value="Jatuh Tempo">Jatuh Tempo</SelectItem>
                        <SelectItem value="Lunas">Lunas</SelectItem>
                    </SelectContent>
                </Select>

                <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="h-9 w-[140px] rounded-md text-sm bg-card">
                        <div className="flex w-full min-w-0 items-center">
                            <div className="flex-1 min-w-0 truncate text-left">
                                <SelectValue placeholder="Jenis" />
                            </div>
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Semua Jenis</SelectItem>
                        {debtTypes.map((type) => (
                            <SelectItem key={type.id} value={type.label}>
                                {type.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={(val) => setSortBy(val as SortOption)}>
                    <SelectTrigger className="h-9 w-[140px] rounded-md text-sm bg-card">
                        <div className="flex w-full min-w-0 items-center gap-2">
                            <ArrowUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                            <div className="flex-1 min-w-0 truncate text-left">
                                <SelectValue placeholder="Urutkan" />
                            </div>
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="newest">Terbaru</SelectItem>
                        <SelectItem value="oldest">Terlama</SelectItem>
                        <SelectItem value="due_asc">Jatuh tempo</SelectItem>
                        <SelectItem value="amount_desc">Termasuk terbesar</SelectItem>
                        <SelectItem value="progress_desc">Progress tertinggi</SelectItem>
                    </SelectContent>
                </Select>

                <AddDebtModal debtTypes={debtTypes} />
            </div>
        </div>
    )
}

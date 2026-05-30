'use client'

import { router } from '@inertiajs/react'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Search, ArrowUpDown, Filter, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CreateSavingsModal } from '@/pages/savings/components/create-savings-modal'

interface ActionsCellProps {
    filters: {
        search?: string
        sort_by?: string
        sort_order?: string
        status?: string
    }
    savingsOptions: { id: number; savings_name: string }[]
}

export default function ActionsCell({ filters, savingsOptions }: ActionsCellProps) {
    const [search, setSearch] = useState(filters.search || '')
    const [sortBy, setSortBy] = useState(filters.sort_by || 'created_at')
    const [sortOrder] = useState(filters.sort_order || 'desc')
    const [status, setStatus] = useState(filters.status || 'all')

    useEffect(() => {
        const timer = setTimeout(() => {
            router.get(
                route('tabungan'),
                {
                    search,
                    sort_by: sortBy,
                    sort_order: sortOrder,
                    status,
                },
                {
                    preserveState: true,
                    replace: true,
                }
            )
        }, 300)

        return () => clearTimeout(timer)
    }, [search, sortBy, sortOrder, status])

    const handleChange = (key: 'sort_by' | 'status', value: string) => {
        const next = {
            search,
            sort_by: sortBy,
            sort_order: sortOrder,
            status,
        }

        if (key === 'sort_by') {
            next.sort_by = value
            setSortBy(value)
        }

        if (key === 'status') {
            next.status = value
            setStatus(value)
        }

        router.get(route('tabungan'), next, {
            preserveState: true,
            replace: true,
        })
    }

    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Search */}
            <div className="relative w-full lg:max-w-[320px] bg-card">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    placeholder="Cari tabungan..."
                    className="h-9 rounded-md pl-10 text-sm"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Filters + Add */}
            <div className="flex w-full items-center gap-2 sm:w-auto">
                <Select value={status} onValueChange={(val) => handleChange('status', val)}>
                    <SelectTrigger className="h-9 w-[150px] rounded-md text-sm bg-card">
                        <div className="flex items-center gap-2 text-left w-full">
                            <Filter className="h-4 w-4 shrink-0" />
                            <SelectValue placeholder="Status" className="text-left" />
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Semua</SelectItem>
                        <SelectItem value="ongoing">Proses</SelectItem>
                        <SelectItem value="completed">Selesai</SelectItem>
                        <SelectItem value="overdue">Terlambat</SelectItem>
                    </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={(val) => handleChange('sort_by', val)}>
                    <SelectTrigger className="h-9 w-[170px] rounded-md text-sm bg-card">
                        <div className="flex items-center gap-2 text-left w-full">
                            <ArrowUpDown className="h-4 w-4 shrink-0" />
                            <SelectValue placeholder="Urutkan" className="text-left" />
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="created_at">Tanggal Dibuat</SelectItem>
                        <SelectItem value="savings_name">Nama</SelectItem>
                        <SelectItem value="target_amount">Target</SelectItem>
                        <SelectItem value="start_date">Tanggal Mulai</SelectItem>
                        <SelectItem value="progress">Progress (%)</SelectItem>
                        <SelectItem value="deadline">Deadline</SelectItem>
                    </SelectContent>
                </Select>

                <CreateSavingsModal />
            </div>
        </div>
    )
}

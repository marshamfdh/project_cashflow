import { useState, useEffect } from 'react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from '@/components/ui/command'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    Plus,
    PlusCircle,
    Sliders,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Search,
    X,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    Check,
    CircleCheckBig,
    CircleX,
    EyeOff,
} from 'lucide-react'
import { router } from '@inertiajs/react'
import { cn } from '@/lib/utils'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'

import { ActionsCell } from './actions-cell'
import { User } from './columns'
import AddUserModal from './add-user-modal'
import { useDebounce } from '@/hooks/use-debounce'

interface DataTableProps {
    data: User[]
    pagination: {
        links: { url: string | null; label: string; active: boolean }[]
        current_page: number
        last_page: number
        per_page: number
        total: number
        from: number | null
        to: number | null
    }
    showTrashButton?: boolean
    authUserId: number
    roles: { id: number; name: string }[]
    statusCounts?: { aktif: number; nonaktif: number }
    activeTab?: string
    currentSort?: string
    currentDirection?: 'asc' | 'desc'
}

export function DataTable({
    data,
    pagination,
    showTrashButton = false,
    authUserId,
    roles,
    statusCounts,
    activeTab = 'active',
    currentSort,
    currentDirection,
}: DataTableProps) {
    const [search, setSearch] = useState('')
    const debouncedSearch = useDebounce(search, 500)
    const [openAddUser, setOpenAddUser] = useState(false)
    const [statusFilter, setStatusFilter] = useState<string[]>([])

    const [visibleColumns, setVisibleColumns] = useState({
        name: true,
        email: true,
        status: true,
        phone_number: true,
    })

    const columnLabels: Record<keyof typeof visibleColumns, string> = {
        name: 'Nama',
        email: 'Email',
        status: 'Status',
        phone_number: 'No HP',
    }

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        setSearch(params.get('search') || '')
        const statusParam = params.get('status')
        if (statusParam) {
            setStatusFilter(statusParam.split(','))
        }
    }, [])

    const performSearch = (searchValue: string) => {
        const params = new URLSearchParams(window.location.search)
        params.set('search', searchValue)
        params.set('status', statusFilter.join(','))
        params.set('per_page', pagination.per_page.toString())
        params.set('tab', activeTab)
        params.delete('page')

        router.get(route('users'), Object.fromEntries(params.entries()), {
            preserveState: true,
            replace: true,
        })
    }

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        performSearch(search)
    }

    const [isInitialMount, setIsInitialMount] = useState(true)
    useEffect(() => {
        if (isInitialMount) {
            setIsInitialMount(false)
            return
        }
        performSearch(debouncedSearch)
    }, [debouncedSearch])

    const handlePageChange = (url: string | null) => {
        if (url) router.get(url, {}, { preserveState: true })
    }

    const handlePerPageChange = (value: string) => {
        const params = new URLSearchParams(window.location.search)
        params.set('per_page', value)
        params.set('tab', activeTab)
        params.delete('page')

        router.get(route('users'), Object.fromEntries(params.entries()), {
            preserveState: true,
        })
    }

    const handleSort = (column: string) => {
        const params = new URLSearchParams(window.location.search)
        const currentSort = params.get('sort')
        const currentDirection = params.get('direction')

        let direction = 'desc'
        if (currentSort === column && currentDirection === 'desc') {
            direction = 'asc'
        }

        params.set('sort', column)
        params.set('direction', direction)
        params.set('tab', activeTab)

        router.get(route('users'), Object.fromEntries(params.entries()), {
            preserveState: true,
        })
    }

    const handleSortDirection = (column: string, direction: 'asc' | 'desc') => {
        const params = new URLSearchParams(window.location.search)

        params.set('sort', column)
        params.set('direction', direction)
        params.set('tab', activeTab)
        params.delete('page')

        router.get(route('users'), Object.fromEntries(params.entries()), {
            preserveState: true,
            replace: true,
        })
    }

    const toggleStatusFilter = (status: string) => {
        const newFilter = statusFilter.includes(status)
            ? statusFilter.filter((s) => s !== status)
            : [...statusFilter, status]

        setStatusFilter(newFilter)

        const params = new URLSearchParams(window.location.search)
        params.set('status', newFilter.join(','))
        params.set('tab', activeTab)
        params.delete('page')

        router.get(route('users'), Object.fromEntries(params.entries()), {
            preserveState: true,
            replace: true,
        })
    }

    const toggleColumn = (column: keyof typeof visibleColumns) => {
        setVisibleColumns((prev) => ({ ...prev, [column]: !prev[column] }))
    }

    const getSortIcon = (column: string) => {
        if (currentSort !== column) {
            return <ArrowUpDown className="h-4 w-4" />
        }

        if (currentDirection === 'asc') {
            return <ArrowUp className="h-4 w-4" />
        }

        if (currentDirection === 'desc') {
            return <ArrowDown className="h-4 w-4" />
        }

        return <ArrowUpDown className="h-4 w-4" />
    }

    const SortPopupHeader = ({
        column,
        label,
        align = 'start',
    }: {
        column: keyof typeof visibleColumns
        label: string
        align?: 'start' | 'center'
    }) => {
        const isActive = currentSort === column

        return (
            <Popover>
                <PopoverTrigger asChild>
                    <Button
                        variant="ghost"
                        size="sm"
                        className={cn(
                            'h-8 gap-1 px-2 text-sm font-medium hover:bg-muted',
                            align === 'center' ? 'mx-auto flex justify-center' : 'justify-start'
                        )}
                    >
                        <span>{label}</span>
                        {getSortIcon(column)}
                    </Button>
                </PopoverTrigger>

                <PopoverContent align="start" className="w-[170px] p-1.5">
                    <div className="space-y-1">
                        <button
                            type="button"
                            onClick={() => handleSortDirection(column, 'asc')}
                            className={cn(
                                'flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted',
                                isActive && currentDirection === 'asc' && 'bg-muted'
                            )}
                        >
                            <ArrowUp className="h-4 w-4 text-muted-foreground" />
                            <span>Asc</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => handleSortDirection(column, 'desc')}
                            className={cn(
                                'flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted',
                                isActive && currentDirection === 'desc' && 'bg-muted'
                            )}
                        >
                            <ArrowDown className="h-4 w-4 text-muted-foreground" />
                            <span>Desc</span>
                        </button>

                        <div className="my-1 h-px bg-border" />

                        <button
                            type="button"
                            onClick={() => toggleColumn(column)}
                            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted"
                        >
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                            <span>Hide</span>
                        </button>
                    </div>
                </PopoverContent>
            </Popover>
        )
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <form onSubmit={handleSearch} className="relative w-[150px] lg:w-[250px]">
                        <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Cari nama dan email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="h-9 border-border bg-card pl-8 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-ring"
                        />
                    </form>

                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-9 border-dashed border-border bg-card text-sm shadow-none hover:bg-muted/50"
                            >
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Status
                                {statusFilter.length > 0 && (
                                    <>
                                        <Separator orientation="vertical" className="mx-2 h-4" />
                                        <Badge
                                            variant="secondary"
                                            className="rounded-sm px-1 text-sm font-semibold lg:hidden"
                                        >
                                            {statusFilter.length}
                                        </Badge>
                                        <div className="hidden space-x-1 lg:flex">
                                            {statusFilter.length > 2 ? (
                                                <Badge
                                                    variant="secondary"
                                                    className="rounded-sm px-1 text-sm font-semibold"
                                                >
                                                    {statusFilter.length} selected
                                                </Badge>
                                            ) : (
                                                statusFilter.map((option) => (
                                                    <Badge
                                                        variant="secondary"
                                                        key={option}
                                                        className="rounded-sm px-1 text-sm font-semibold"
                                                    >
                                                        {option === '1' ? 'Aktif' : 'Nonaktif'}
                                                    </Badge>
                                                ))
                                            )}
                                        </div>
                                    </>
                                )}
                            </Button>
                        </PopoverTrigger>

                        <PopoverContent className="w-[200px] p-0" align="start">
                            <Command>
                                <CommandInput placeholder="Status" className="text-sm" />
                                <CommandList>
                                    <CommandEmpty>No results found.</CommandEmpty>
                                    <CommandGroup>
                                        <CommandItem
                                            onSelect={() => toggleStatusFilter('1')}
                                            className="flex cursor-pointer items-center gap-2 px-2 py-1.5 text-sm"
                                        >
                                            <div
                                                className={cn(
                                                    'mr-2 flex h-4 w-4 items-center justify-center rounded-sm border transition-colors',
                                                    statusFilter.includes('1')
                                                        ? 'border-primary bg-primary text-primary-foreground ring-1 ring-ring ring-offset-0'
                                                        : 'border-border [&_svg]:invisible'
                                                )}
                                            >
                                                <Check className="h-3 w-3 stroke-[3px] text-primary-foreground" />
                                            </div>
                                            <CircleCheckBig className="mr-2 h-4 w-4 text-muted-foreground" />
                                            <span>Aktif</span>
                                            <span className="ml-auto flex h-4 w-4 items-center justify-center text-sm">
                                                {statusCounts?.aktif ?? 0}
                                            </span>
                                        </CommandItem>

                                        <CommandItem
                                            onSelect={() => toggleStatusFilter('0')}
                                            className="flex cursor-pointer items-center gap-2 px-2 py-1.5 text-sm"
                                        >
                                            <div
                                                className={cn(
                                                    'mr-2 flex h-4 w-4 items-center justify-center rounded-sm border transition-colors',
                                                    statusFilter.includes('0')
                                                        ? 'border-primary bg-primary text-primary-foreground ring-1 ring-ring ring-offset-0'
                                                        : 'border-border [&_svg]:invisible'
                                                )}
                                            >
                                                <Check className="h-3 w-3 stroke-[3px] text-primary-foreground" />
                                            </div>
                                            <CircleX className="mr-2 h-4 w-4 text-muted-foreground" />
                                            <span>Nonaktif</span>
                                            <span className="ml-auto flex h-4 w-4 items-center justify-center text-sm">
                                                {statusCounts?.nonaktif ?? 0}
                                            </span>
                                        </CommandItem>
                                    </CommandGroup>

                                    {statusFilter.length > 0 && (
                                        <>
                                            <CommandSeparator />
                                            <CommandGroup>
                                                <CommandItem
                                                    onSelect={() => {
                                                        setStatusFilter([])
                                                        router.get(
                                                            route('users'),
                                                            {
                                                                search,
                                                                per_page: pagination.per_page,
                                                                tab: activeTab,
                                                            },
                                                            { preserveState: true }
                                                        )
                                                    }}
                                                    className="justify-center text-center text-sm"
                                                >
                                                    Clear filters
                                                </CommandItem>
                                            </CommandGroup>
                                        </>
                                    )}
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>

                    {(search || statusFilter.length > 0) && (
                        <Button
                            variant="ghost"
                            onClick={() => {
                                setSearch('')
                                setStatusFilter([])
                                const params = new URLSearchParams(window.location.search)
                                params.delete('search')
                                params.delete('status')
                                params.delete('page')
                                params.set('tab', activeTab)

                                router.get(route('users'), Object.fromEntries(params.entries()), {
                                    preserveState: true,
                                })
                            }}
                            className="flex h-9 items-center gap-1 px-2 text-sm text-destructive transition-colors hover:bg-destructive/10 hover:text-destructive lg:px-3"
                        >
                            Reset
                            <X className="h-4 w-4" />
                        </Button>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-9 border-border bg-card text-sm shadow-none"
                            >
                                <Sliders className="mr-2 h-4 w-4" />
                                View
                            </Button>
                        </PopoverTrigger>

                        <PopoverContent align="end" className="w-[150px] p-2">
                            <div className="space-y-2">
                                <div className="space-y-1">
                                    {(Object.keys(visibleColumns) as (keyof typeof visibleColumns)[]).map((column) => (
                                        <div
                                            key={column}
                                            className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted/50"
                                            onClick={() => toggleColumn(column)}
                                        >
                                            <Check
                                                className={cn(
                                                    'h-4 w-4',
                                                    visibleColumns[column] ? 'opacity-100' : 'opacity-0'
                                                )}
                                            />
                                            {columnLabels[column]}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>

                    <Button
                        size="sm"
                        onClick={() => setOpenAddUser(true)}
                        className="flex h-9 items-center gap-2 bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah
                    </Button>
                </div>
            </div>

            <div className="overflow-hidden rounded-md border bg-card shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow className="border-b bg-muted/50 hover:bg-muted/50">
                            <TableHead className="h-10 w-[60px] text-center text-sm font-medium tracking-wider text-foreground">
                                No
                            </TableHead>

                            {visibleColumns.name && (
                                <TableHead className="h-10 w-[230px] px-4 text-sm font-medium tracking-wider text-foreground">
                                    <SortPopupHeader column="name" label="Nama" />
                                </TableHead>
                            )}

                            {visibleColumns.email && (
                                <TableHead className="h-10 w-[180px] min-w-[180px] px-4 text-sm font-medium tracking-wider text-foreground">
                                    <SortPopupHeader column="email" label="Email" />
                                </TableHead>
                            )}

                            {visibleColumns.status && (
                                <TableHead className="h-10 w-[230px] text-center text-sm font-medium tracking-wider text-foreground">
                                    <SortPopupHeader column="status" label="Status" align="center" />
                                </TableHead>
                            )}

                            {visibleColumns.phone_number && (
                                <TableHead className="h-10 w-[180px] text-center text-sm font-medium tracking-wider text-foreground">
                                    <SortPopupHeader column="phone_number" label="No HP" align="center" />
                                </TableHead>
                            )}

                            <TableHead className="h-10 w-[80px] pr-6 text-right text-sm font-medium tracking-wider text-foreground" />
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-32 text-center text-sm italic text-muted-foreground">
                                    Tidak ada data user ditemukan.
                                </TableCell>
                            </TableRow>
                        ) : (
                            data.map((user, index) => (
                                <TableRow
                                    key={user.id}
                                    className="border-b transition-colors hover:bg-muted/50"
                                >
                                    <TableCell className="px-4 text-center text-xs font-medium text-foreground">
                                        {(pagination.current_page - 1) * pagination.per_page + index + 1}
                                    </TableCell>

                                    {visibleColumns.name && (
                                        <TableCell className="px-4 py-1.5">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-8 w-8 ring-2 ring-border/50 ring-offset-1 transition-all group-hover:ring-border">
                                                    <AvatarImage
                                                        src={user.avatar ? `/storage/${user.avatar}` : ''}
                                                    />
                                                    <AvatarFallback className="bg-muted font-bold text-muted-foreground">
                                                        {user.name.substring(0, 2).toUpperCase()}
                                                    </AvatarFallback>
                                                </Avatar>

                                                <div className="min-w-0 text-left">
                                                    <span className="block truncate font-semibold leading-tight text-foreground">
                                                        {user.name}
                                                    </span>
                                                    <span className="mt-0.5 block text-xs font-semibold capitalize leading-normal text-muted-foreground">
                                                        {user.role || '-'}
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>
                                    )}

                                    {visibleColumns.email && (
                                        <TableCell className="px-4 font-semibold text-muted-foreground">
                                            {user.email}
                                        </TableCell>
                                    )}

                                    {visibleColumns.status && (
                                        <TableCell className="text-center">
                                            <Badge
                                                variant="outline"
                                                className={cn(
                                                    'rounded-full border-none px-3 py-1 text-xs font-semibold shadow-none',
                                                    user.status
                                                        ? 'bg-green-500/10 text-green-500'
                                                        : 'bg-destructive/10 text-destructive'
                                                )}
                                            >
                                                {user.status ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                        </TableCell>
                                    )}

                                    {visibleColumns.phone_number && (
                                        <TableCell className="px-4 text-center text-foreground">
                                            {user.phone_number || '-'}
                                        </TableCell>
                                    )}

                                    <TableCell className="px-4 pr-6 text-right text-xs">
                                        <ActionsCell
                                            user={user}
                                            authUserId={authUserId}
                                            roles={roles}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="mt-2 flex flex-col items-center justify-between gap-4 py-4 sm:flex-row">
                <div className="text-sm font-medium text-muted-foreground">
                    Showing <span className="text-foreground">{pagination.from || 0}</span> to{' '}
                    <span className="text-foreground">{pagination.to || 0}</span> of{' '}
                    <span className="text-foreground">{pagination.total}</span> entries
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <span className="whitespace-nowrap text-sm font-medium text-foreground">
                            Rows per page
                        </span>
                        <Select
                            value={pagination.per_page.toString()}
                            onValueChange={handlePerPageChange}
                        >
                            <SelectTrigger className="h-8 w-[70px] rounded-md border-border bg-card text-sm shadow-none">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {[10, 20, 30, 40, 50].map((size) => (
                                    <SelectItem key={size} value={size.toString()} className="text-sm">
                                        {size}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="whitespace-nowrap text-sm font-medium text-foreground">
                        Page {pagination.current_page} of {pagination.last_page}
                    </div>

                    <div className="flex items-center gap-1">
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                            onClick={() => handlePageChange(pagination.links[0]?.url)}
                            disabled={!pagination.links[0]?.url}
                        >
                            <ChevronsLeft className="h-4 w-4 text-muted-foreground" />
                        </Button>

                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                            onClick={() => {
                                const prevLink = pagination.links.find((l) => l.label.includes('Previous'))
                                if (prevLink?.url) handlePageChange(prevLink.url)
                            }}
                            disabled={!pagination.links.find((l) => l.label.includes('Previous'))?.url}
                        >
                            <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                        </Button>

                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                            onClick={() => {
                                const nextLink = pagination.links.find((l) => l.label.includes('Next'))
                                if (nextLink?.url) handlePageChange(nextLink.url)
                            }}
                            disabled={!pagination.links.find((l) => l.label.includes('Next'))?.url}
                        >
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </Button>

                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                            onClick={() => handlePageChange(pagination.links[pagination.links.length - 1]?.url)}
                            disabled={!pagination.links[pagination.links.length - 1]?.url}
                        >
                            <ChevronsRight className="h-4 w-4 text-muted-foreground" />
                        </Button>
                    </div>
                </div>
            </div>

            <AddUserModal
                open={openAddUser}
                onClose={() => setOpenAddUser(false)}
                roles={roles}
            />
        </div>
    )
}
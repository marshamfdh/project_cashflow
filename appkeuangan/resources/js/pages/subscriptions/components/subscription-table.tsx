import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { formatCurrency } from '@/lib/utils';
import { router } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import {
    MoreHorizontal,
    Power,
    Trash2,
    Search,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    FilterX,
    PlusCircle,
    Plus,
    Check,
    X,
    Sliders,
    PencilIcon,
    CircleCheckBig,
    CircleX,
    Banknote
} from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { format, isWithinInterval, addDays, startOfDay, endOfDay } from 'date-fns';
import { id } from 'date-fns/locale';
import { useState, useMemo } from 'react';

interface SubscriptionTableProps {
    subscriptions: any[];
    onAdd: () => void;
    onEdit: (subscription: any) => void;
    onDelete: (subscription: any) => void;
    onPay: (subscription: any) => void;
}

export default function SubscriptionTable({ subscriptions, onAdd, onEdit, onDelete, onPay }: SubscriptionTableProps) {
    // State
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string[]>([]);
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' | null }>({
        key: 'next_billing_date',
        direction: 'asc',
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Column visibility state
    const [visibleColumns, setVisibleColumns] = useState({
        name: true,
        amount: true,
        cycle: true,
        next_billing: true,
        account: true,
        status: true,
    });

    const toggleColumn = (column: keyof typeof visibleColumns) => {
        setVisibleColumns(prev => ({ ...prev, [column]: !prev[column] }));
    }

    // Status counts
    const statusCounts = useMemo(() => {
        return {
            aktif: subscriptions.filter(s => s.is_active === 1).length,
            nonaktif: subscriptions.filter(s => s.is_active === 0).length,
        };
    }, [subscriptions]);

    // Sorting Logic
    const handleSort = (key: string) => {
        if (sortConfig.key === key) {
            setSortBy({ key, direction: sortConfig.direction === 'desc' ? 'asc' : 'desc' });
        } else {
            setSortBy({ key, direction: 'desc' });
        }
    };

    const setSortBy = (config: { key: string; direction: 'asc' | 'desc' }) => {
        setSortConfig(config);
    };

    const getSortIcon = (key: string) => {
        if (sortConfig.key !== key) return <ArrowUpDown className="h-3.5 w-3.5" />;
        return sortConfig.direction === 'asc'
            ? <ArrowUp className="h-3.5 w-3.5" />
            : <ArrowDown className="h-3.5 w-3.5" />;
    };

    // Derived Data: Filtered and Sorted
    const filteredAndSortedData = useMemo(() => {
        let result = [...subscriptions];

        // Search
        if (searchQuery) {
            result = result.filter((sub) =>
                sub.subscription_name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Filter status (Multi-select)
        if (statusFilter.length > 0) {
            result = result.filter((sub) => {
                const status = sub.is_active === 1 ? 'active' : 'inactive';
                return statusFilter.includes(status);
            });
        }

        // Sort
        if (sortConfig.key && sortConfig.direction) {
            result.sort((a, b) => {
                let aVal = a[sortConfig.key];
                let bVal = b[sortConfig.key];

                if (sortConfig.key === 'next_billing_date') {
                    aVal = aVal ? new Date(aVal).getTime() : 0;
                    bVal = bVal ? new Date(bVal).getTime() : 0;
                }

                if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return result;
    }, [subscriptions, searchQuery, statusFilter, sortConfig]);

    // Pagination Logic
    const totalEntries = filteredAndSortedData.length;
    const totalPages = Math.ceil(totalEntries / pageSize);
    const paginatedData = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredAndSortedData.slice(start, start + pageSize);
    }, [filteredAndSortedData, currentPage, pageSize]);

    const toggleStatusFilter = (status: string) => {
        setStatusFilter(prev =>
            prev.includes(status)
                ? prev.filter(s => s !== status)
                : [...prev, status]
        );
        setCurrentPage(1);
    }

    const toggleStatus = (id: number) => {
        router.patch(`/langganan/${id}/toggle`, {}, {
            preserveScroll: true,
        });
    };


    // Helper for "Due Soon"
    const isDueSoon = (dateStr: string) => {
        if (!dateStr) return false;
        const date = new Date(dateStr);
        const today = startOfDay(new Date());
        const threeDaysLater = endOfDay(addDays(today, 3));
        return isWithinInterval(date, { start: today, end: threeDaysLater });
    };

    return (
        <div className="flex flex-col gap-4">
            {/* Filters and Actions Bar (Matching Users style) */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                    <div className="relative w-[150px] lg:w-[250px]">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Cari nama..."
                            className="pl-8 h-9 border-border bg-card text-sm shadow-none focus-visible:ring-1 focus-visible:ring-ring"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" size="sm" className="h-9 border-dashed border-border bg-card hover:bg-muted/50 text-sm shadow-none">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Status
                                {statusFilter.length > 0 && (
                                    <>
                                        <Separator orientation="vertical" className="mx-2 h-4" />
                                        <Badge
                                            variant="secondary"
                                            className="rounded-sm px-1 font-semibold lg:hidden text-sm"
                                        >
                                            {statusFilter.length}
                                        </Badge>
                                        <div className="hidden space-x-1 lg:flex">
                                            {statusFilter.length > 1 ? (
                                                <Badge
                                                    variant="outline"
                                                    className="rounded-full border-none px-3 py-1 text-xs font-semibold shadow-none bg-muted text-muted-foreground"
                                                >
                                                    {statusFilter.length} selected
                                                </Badge>
                                            ) : (
                                                statusFilter.map((status) => (
                                                    <Badge
                                                        key={status}
                                                        variant="outline"
                                                        className={cn(
                                                            "px-3 py-1 rounded-full text-xs font-semibold border-none shadow-none",
                                                            status === 'active'
                                                                ? 'bg-green-500/10 text-green-500'
                                                                : 'bg-destructive/10 text-destructive'
                                                        )}
                                                    >
                                                        {status === 'active' ? 'Aktif' : 'Nonaktif'}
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
                                            onSelect={() => toggleStatusFilter('active')}
                                            className="flex items-center gap-2 px-2 py-1.5 cursor-pointer text-sm"
                                        >
                                            <div
                                                className={cn(
                                                    "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border transition-colors",
                                                    statusFilter.includes('active')
                                                        ? "bg-primary text-primary-foreground border-primary ring-1 ring-ring ring-offset-0"
                                                        : "border-border [&_svg]:invisible"
                                                )}
                                            >
                                                <Check className={cn("h-3 w-3 stroke-[3px] text-primary-foreground")} />
                                            </div>
                                            <CircleCheckBig className="mr-2 h-4 w-4 text-muted-foreground" />
                                            <span>Aktif</span>
                                            <span className="ml-auto flex h-4 w-4 items-center justify-center text-sm">
                                                {statusCounts.aktif}
                                            </span>
                                        </CommandItem>
                                        <CommandItem
                                            onSelect={() => toggleStatusFilter('inactive')}
                                            className="flex items-center gap-2 px-2 py-1.5 cursor-pointer text-sm"
                                        >
                                            <div
                                                className={cn(
                                                    "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border transition-colors",
                                                    statusFilter.includes('inactive')
                                                        ? "bg-primary text-primary-foreground border-primary ring-1 ring-ring ring-offset-0"
                                                        : "border-border [&_svg]:invisible"
                                                )}
                                            >
                                                <Check className={cn("h-3 w-3 stroke-[3px] text-primary-foreground")} />
                                            </div>
                                            <CircleX className="mr-2 h-4 w-4 text-muted-foreground" />
                                            <span>Nonaktif</span>
                                            <span className="ml-auto flex h-4 w-4 items-center justify-center text-sm">
                                                {statusCounts.nonaktif}
                                            </span>
                                        </CommandItem>
                                    </CommandGroup>
                                    {statusFilter.length > 0 && (
                                        <>
                                            <CommandSeparator />
                                            <CommandGroup>
                                                <CommandItem
                                                    onSelect={() => setStatusFilter([])}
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

                    {(searchQuery || statusFilter.length > 0) && (
                        <Button
                            variant="ghost"
                            onClick={() => {
                                setSearchQuery('');
                                setStatusFilter([]);
                            }}
                            className="h-9 px-2 lg:px-3 text-sm flex items-center gap-1 hover:bg-muted"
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
                            <div className="space-y-1">
                                <div
                                    className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted/50 rounded-md cursor-pointer text-sm"
                                    onClick={() => toggleColumn('name')}
                                >
                                    <Check className={cn("h-4 w-4", visibleColumns.name ? "opacity-100" : "opacity-0")} />
                                    Nama
                                </div>
                                <div
                                    className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted/50 rounded-md cursor-pointer text-sm"
                                    onClick={() => toggleColumn('amount')}
                                >
                                    <Check className={cn("h-4 w-4", visibleColumns.amount ? "opacity-100" : "opacity-0")} />
                                    Nominal
                                </div>
                                <div
                                    className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted/50 rounded-md cursor-pointer text-sm"
                                    onClick={() => toggleColumn('cycle')}
                                >
                                    <Check className={cn("h-4 w-4", visibleColumns.cycle ? "opacity-100" : "opacity-0")} />
                                    Siklus
                                </div>
                                <div
                                    className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted/50 rounded-md cursor-pointer text-sm"
                                    onClick={() => toggleColumn('next_billing')}
                                >
                                    <Check className={cn("h-4 w-4", visibleColumns.next_billing ? "opacity-100" : "opacity-0")} />
                                    Tagihan
                                </div>
                                <div
                                    className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted/50 rounded-md cursor-pointer text-sm"
                                    onClick={() => toggleColumn('account')}
                                >
                                    <Check className={cn("h-4 w-4", visibleColumns.account ? "opacity-100" : "opacity-0")} />
                                    Akun
                                </div>
                                <div
                                    className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted/50 rounded-md cursor-pointer text-sm"
                                    onClick={() => toggleColumn('status')}
                                >
                                    <Check className={cn("h-4 w-4", visibleColumns.status ? "opacity-100" : "opacity-0")} />
                                    Status
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>

                    <Button
                        size="sm"
                        onClick={onAdd}
                        className="h-9 bg-primary text-primary-foreground text-sm font-semibold px-4 shadow-sm hover:bg-primary/90 transition-all active:scale-95 flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah
                    </Button>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-md border bg-card overflow-hidden shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50 hover:bg-muted/50 border-b">
                            <TableHead className="w-[60px] h-10 text-sm font-medium text-foreground tracking-wider text-center">No</TableHead>

                            {visibleColumns.name && (
                                <TableHead className="h-10 text-sm font-medium text-foreground tracking-wider px-4">
                                    <button
                                        onClick={() => handleSort('subscription_name')}
                                        className="flex items-center gap-1 hover:text-muted-foreground transition-colors"
                                    >
                                        Nama Layanan {getSortIcon('subscription_name')}
                                    </button>
                                </TableHead>
                            )}

                            {visibleColumns.amount && (
                                <TableHead className="h-10 text-sm font-medium text-foreground tracking-wider px-4">
                                    <button
                                        onClick={() => handleSort('amount')}
                                        className="flex items-center gap-1 hover:text-muted-foreground transition-colors"
                                    >
                                        Nominal {getSortIcon('amount')}
                                    </button>
                                </TableHead>
                            )}

                            {visibleColumns.cycle && (
                                <TableHead className="h-10 text-sm font-medium text-foreground tracking-wider px-4">
                                    Siklus
                                </TableHead>
                            )}

                            {visibleColumns.next_billing && (
                                <TableHead className="h-10 text-sm font-medium text-foreground tracking-wider px-4">
                                    <button
                                        onClick={() => handleSort('next_billing_date')}
                                        className="flex items-center gap-1 hover:text-foreground transition-colors"
                                    >
                                        Tagihan Berikutnya {getSortIcon('next_billing_date')}
                                    </button>
                                </TableHead>
                            )}

                            {visibleColumns.account && (
                                <TableHead className="h-10 text-sm font-medium text-foreground tracking-wider px-4 text-center">
                                    Akun Pembayaran
                                </TableHead>
                            )}

                            {visibleColumns.status && (
                                <TableHead className="h-10 text-sm font-medium text-foreground tracking-wider px-4 text-center">
                                    <button
                                        onClick={() => handleSort('is_active')}
                                        className="flex items-center justify-center gap-1 w-full hover:text-foreground transition-colors"
                                    >
                                        Status {getSortIcon('is_active')}
                                    </button>
                                </TableHead>
                            )}

                            <TableHead className="h-10 w-[80px] text-right pr-6"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paginatedData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} className="h-32 text-center">
                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                        <FilterX className="h-8 w-8 opacity-20" />
                                        <p className="text-sm italic">Data tidak ditemukan.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedData.map((sub, index) => {
                                const dueSoon = isDueSoon(sub.next_billing_date);
                                return (
                                    <TableRow key={sub.id} className="transition-colors border-b hover:bg-muted/50">
                                        <TableCell className="text-center text-xs font-medium text-foreground px-4">
                                            {(currentPage - 1) * pageSize + index + 1}
                                        </TableCell>

                                        {visibleColumns.name && (
                                            <TableCell className="px-4 py-1.5 font-semibold text-foreground">
                                                {sub.subscription_name}
                                            </TableCell>
                                        )}

                                        {visibleColumns.amount && (
                                            <TableCell className="px-4 font-semibold text-muted-foreground">
                                                {formatCurrency(sub.amount)}
                                            </TableCell>
                                        )}

                                        {visibleColumns.cycle && (
                                            <TableCell className="px-4 capitalize">
                                                <Badge variant="outline" className="font-normal border-border bg-muted/50">
                                                    {sub.billing_cycle?.label}
                                                </Badge>
                                            </TableCell>
                                        )}

                                        {visibleColumns.next_billing && (
                                            <TableCell className="px-4">
                                                <div className="flex flex-col">
                                                    <span className="text-sm text-foreground">
                                                        {sub.next_billing_date ? format(new Date(sub.next_billing_date), 'dd MMM yyyy', { locale: id }) : '-'}
                                                    </span>
                                                    {dueSoon && sub.is_active === 1 && (
                                                        <span className="text-[10px] text-destructive font-bold animate-pulse">
                                                            Jatuh tempo dekat
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>
                                        )}

                                        {visibleColumns.account && (
                                            <TableCell className="px-4 text-center">
                                                <span className="text-sm font-medium text-foreground">{sub.account?.account_name}</span>
                                            </TableCell>
                                        )}

                                        {visibleColumns.status && (
                                            <TableCell className="text-center">
                                                <Badge
                                                    variant="outline"
                                                    className={cn(
                                                        "px-3 py-1 rounded-full text-xs font-semibold border-none shadow-none",
                                                        sub.is_active
                                                            ? 'bg-green-500/10 text-green-500'
                                                            : 'bg-destructive/10 text-destructive'
                                                    )}
                                                >
                                                    {sub.is_active ? 'Aktif' : 'Nonaktif'}
                                                </Badge>
                                            </TableCell>
                                        )}

                                        <TableCell className="text-right pr-6">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="h-8 w-8 p-0 rounded-full hover:bg-muted transition-all">
                                                        <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-40 rounded-xl border-border shadow-xl p-1 focus:ring-0">
                                                    <DropdownMenuItem
                                                        onClick={() => onEdit(sub)}
                                                        className="rounded-lg gap-2 cursor-pointer focus:bg-muted/50 focus:text-foreground group px-3"
                                                    >
                                                        <PencilIcon className="w-3.5 h-3.5 text-foreground" />
                                                        <span className="text-sm font-medium">Edit</span>
                                                    </DropdownMenuItem>

                                                    <DropdownMenuItem
                                                        onClick={() => onPay(sub)}
                                                        disabled={sub.is_active === 0}
                                                        className="rounded-lg gap-2 cursor-pointer focus:bg-primary/10 focus:text-primary group px-3 border-l-2 border-transparent hover:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <Banknote className="w-3.5 h-3.5 text-foreground" />
                                                        <span className="text-sm font-medium text-foreground">Bayar Sekarang</span>
                                                    </DropdownMenuItem>

                                                    <DropdownMenuItem
                                                        onClick={() => toggleStatus(sub.id)}
                                                        className="rounded-lg gap-2 cursor-pointer focus:bg-muted/50 focus:text-foreground group px-3"
                                                    >
                                                        <Power className="w-3.5 h-3.5 text-foreground" />
                                                        <span className="text-sm font-medium">
                                                            {sub.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                        </span>
                                                    </DropdownMenuItem>

                                                    <DropdownMenuSeparator className="bg-muted/50 my-1" />

                                                    <DropdownMenuItem
                                                        onClick={() => onDelete(sub)}
                                                        className="rounded-lg gap-2 cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10 group px-3"
                                                    >
                                                        <Trash2 className="h-4 w-4 text-destructive transition-colors" />
                                                        <span className="text-sm font-medium">Hapus</span>
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Controls - Matching Users style */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 mt-2">
                <div className="text-sm font-medium text-muted-foreground">
                    Showing <span className="text-foreground">{totalEntries > 0 ? (currentPage - 1) * pageSize + 1 : 0}</span> to <span className="text-foreground">{Math.min(currentPage * pageSize, totalEntries)}</span> of <span className="text-foreground">{totalEntries}</span> entries
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground whitespace-nowrap">Rows per page</span>
                        <Select
                            value={pageSize.toString()}
                            onValueChange={(v) => {
                                setPageSize(parseInt(v));
                                setCurrentPage(1);
                            }}
                        >
                            <SelectTrigger className="w-[70px] h-8 rounded-md border-border bg-card text-sm shadow-none focus:ring-0">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent side="top">
                                {[10, 20, 50, 100].map((size) => (
                                    <SelectItem key={size} value={size.toString()} className="text-sm">
                                        {size}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="text-sm font-medium text-foreground whitespace-nowrap">
                        Page {currentPage} of {totalPages || 1}
                    </div>

                    <div className="flex items-center gap-1">
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                            onClick={() => setCurrentPage(1)}
                            disabled={currentPage === 1}
                        >
                            <ChevronsLeft className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                        >
                            <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages || totalPages === 0}
                        >
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                            onClick={() => setCurrentPage(totalPages)}
                            disabled={currentPage === totalPages || totalPages === 0}
                        >
                            <ChevronsRight className="h-4 w-4 text-muted-foreground" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

import { Head, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { useMemo } from 'react';
import {
    Plus,
    MoreHorizontal,
    Search,
    ChevronDown,
    ChevronRight,
    Wallet,
    Users,
    ArrowUpDown,
    Settings,
    Edit,
    SearchIcon,
    LayoutGrid,
    X,
    Settings2,
    PencilIcon,
    Trash2
} from 'lucide-react';
import * as Icons from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    SidebarGroup,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { IconSelector } from '@/components/icon-selector';
import { cn } from '@/lib/utils';
import AddModal from './components/add-modal';
import EditModal from './components/edit-modal';
import { router } from '@inertiajs/react';

/* =========================
   TYPES & WORKING DATA
========================= */

type ColumnConfig = {
    key: string;
    label: string;
    width?: string;
    render?: (row: any) => React.ReactNode;
}

export const MASTER_COLUMNS: Record<string, ColumnConfig[]> = {
    DEFAULT: [
        { key: 'label', label: 'Label' },
        { key: 'icon', label: 'Icon' },
        { key: 'value1', label: 'Value 1' },
        { key: 'value2', label: 'Value 2' },
        { key: 'value3', label: 'Value 3' },
        { key: 'description', label: 'Description' },
        { key: 'order_number', label: 'Order' },
        { key: 'status_info', label: 'Status' },
    ],
    USER_STATUS: [
        { key: 'label', label: 'Status' },
        { key: 'icon', label: 'Icon' },
        { key: 'value1', label: 'Value 1' },
        { key: 'description', label: 'Description' },
        { key: 'order_number', label: 'Order' },
        { key: 'status_info', label: 'Info' },
    ],
    USER_ROLE: [
        { key: 'label', label: 'Role Name' },
        { key: 'icon', label: 'Icon' },
        { key: 'description', label: 'Description' },
        { key: 'order_number', label: 'Order' },
        { key: 'status_info', label: 'Info' },
    ],
    TRANSACTION_TYPE: [
        { key: 'label', label: 'Type Name' },
        { key: 'icon', label: 'Icon' },
        { key: 'value1', label: 'Value 1' },
        { key: 'value2', label: 'Color' },
        { key: 'order_number', label: 'Order' },
        { key: 'status_info', label: 'Info' },
    ],
    CATEGORY: [
        { key: 'label', label: 'Category' },
        { key: 'icon', label: 'Icon' },
        { key: 'value1', label: 'Value 1' },
        { key: 'value2', label: 'Color' },
        { key: 'value3', label: 'Background' },
        { key: 'order_number', label: 'Order' },
        { key: 'status_info', label: 'Info' },
    ],
    ACCOUNT_TYPE: [
        { key: 'label', label: 'Account Name' },
        { key: 'icon', label: 'Icon' },
        { key: 'value1', label: 'Value 1' },
        { key: 'value2', label: 'Value 2' },
        { key: 'order_number', label: 'Order' },
        { key: 'status_info', label: 'Info' },
    ],
    SAVING_ROLE: [
        { key: 'label', label: 'Saving Role' },
        { key: 'icon', label: 'Icon' },
        { key: 'value1', label: 'Limit' },
        { key: 'value2', label: 'Color' },
        { key: 'value3', label: 'Value 3' },
        { key: 'order_number', label: 'Order' },
        { key: 'status_info', label: 'Info' },
    ],
}

interface ParentOption {
    id: number;
    label: string;
}


interface ParameterDetail {
    id: number;
    parameter_master_id: number;
    parent_id: number | null;
    code: string | null;
    label: string;
    icon: string | null;
    value1: string | null;
    value2: string | null;
    value3: string | null;
    description: string | null;
    order_number: number;
    is_default: boolean;
    is_main: boolean;
}

interface MasterCategory {
    id: number;
    group: string;
    icon: React.ReactNode;
    items: { id: number; name: string; label: string }[];
}

const formatLabel = (name: string) =>
    name
        .toLowerCase()
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase())



/* ========================= */

export default function MasterDataIndex({ masterData, parentOptions }: { masterData: any[], parentOptions: ParentOption[] }) {
    // Transform masterData into the expected format if needed
    // The activeMaster should be the first master from props
    const [activeMaster, setActiveMaster] = useState(masterData[0] || { id: 0, name: '', label: '', details: [] });
    const [searchQuery, setSearchQuery] = useState('');

    // Modal states
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selectedDetail, setSelectedDetail] = useState<ParameterDetail | null>(null);

    // Modal konfirmasi
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmTitle, setConfirmTitle] = useState("");
    const [confirmDesc, setConfirmDesc] = useState("");
    const [confirmAction, setConfirmAction] = useState<() => void>(() => { });

    // Grouping logic for Sidebar (Simple Categorization)
    const categorizedData = useMemo(() => {
        const result: Record<string, any[]> = {
            Financial: [],
            Management: [],
            System: [],
            General: [],
        };

        masterData.forEach((master: any) => {
            let category = 'General';

            if (/ACCOUNT|TRANSACTION|DEBT|SAVINGS|BILLING/i.test(master.name)) {
                category = 'Financial';
            } else if (/USER|ROLE|PERMISSION|STATUS/i.test(master.name)) {
                category = 'Management';
            } else if (/TYPE|SYSTEM|CONFIG/i.test(master.name)) {
                category = 'System';
            }

            // ❗ pastikan tidak duplikat
            if (!result[category].some(m => m.id === master.id)) {
                result[category].push(master);
            }
        });

        return result;
    }, [masterData]);

    // Sync activeMaster when masterData prop updates (e.g. after reorder)
    useEffect(() => {
        if (activeMaster.id) {
            const updated = masterData.find(m => m.id === activeMaster.id);
            if (updated) {
                setActiveMaster(updated);
            }
        }
    }, [masterData]);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Sorting/Auto-reorder logic
    const handleOrderChange = (rowId: number, newOrder: string) => {
        const orderNum = parseInt(newOrder);
        if (isNaN(orderNum)) return;

        router.put(route('master-data.update', rowId), {
            order_number: orderNum
        }, {
            preserveScroll: true,
            onSuccess: () => {
                // Sorting will be handled by the server or by the rows filter
            }
        });
    };

    const openConfirm = (title: string, desc: string, action: () => void) => {
        setConfirmTitle(title);
        setConfirmDesc(desc);
        setConfirmAction(() => action);
        setConfirmOpen(true);
    };

    const allRows = (activeMaster.details ?? []).filter((r: any) =>
        !r.deleted_at && ( // Filter out soft-deleted records from UI as requested
            (r.label || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (r.code && r.code.toLowerCase().includes(searchQuery.toLowerCase()))
        )
    ).sort((a: any, b: any) => a.order_number - b.order_number);

    // Calculate pagination
    const totalItems = allRows.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const rows = allRows.slice(startIndex, endIndex);

    useEffect(() => {
        setCurrentPage(1);
    }, [activeMaster, searchQuery]);


    const handleAdd = () => {
        setIsAddOpen(true);
    };

    const handleEdit = (detail: ParameterDetail) => {
        setSelectedDetail(detail);
        setIsEditOpen(true);
    };

    const handleDelete = (row: ParameterDetail) => {
        openConfirm(
            `Hapus detail "${row.label}"?`,
            "Tindakan ini tidak bisa dibatalkan.",
            () => router.delete(route('master-data.destroy', row.id))
        );
    };

    const renderIcon = (iconName: string | null) => {
        if (!iconName) return null;
        const IconComponent = (Icons as any)[iconName];
        return IconComponent ? <IconComponent className="h-4 w-4" /> : null;
    };

    const cols = MASTER_COLUMNS[activeMaster.name] || MASTER_COLUMNS['DEFAULT'];

    return (
        <AppLayout
            breadcrumbs={[
                { title: "Dashboard", href: "/dashboard" },
                { title: "Configuration", href: "#" },
                { title: "Master Data", href: "/configuration/master-data" },
            ]}
        >
            <Head title="Master Data" />

            <div className="px-4 py-6 md:px-8">
                <Heading
                    title="Master Data"
                    description="Kelola parameter dasar sistem dan konfigurasi keuangan."
                />

                <div className="flex flex-col lg:flex-row lg:space-x-12 mt-6">
                    {/* SIDEBAR: EXACT SYSTEM SIDEBAR STYLE */}
                    <aside className="w-full lg:w-64 shrink-0 px-2 lg:px-0">
                        <SidebarGroup className="p-0">
                            <SidebarMenu className="gap-1">
                                {Object.entries(categorizedData).map(([category, items]) => (
                                    items.length > 0 && (
                                        <Collapsible key={category} defaultOpen className="group/collapsible">
                                            <SidebarMenuItem>
                                                <CollapsibleTrigger asChild>
                                                    <SidebarMenuButton className="hover:bg-sidebar-accent text-sm font-semibold h-9 px-2">
                                                        <span>{category}</span>
                                                        <ChevronRight className="ml-auto h-3.5 w-3.5 group-data-[state=open]/collapsible:rotate-90" />
                                                    </SidebarMenuButton>
                                                </CollapsibleTrigger>

                                                <CollapsibleContent>
                                                    <SidebarMenuSub className="ml-3.5 border-l">
                                                        {items.map((item: any) => (
                                                            <SidebarMenuSubItem key={item.id}>
                                                                <SidebarMenuSubButton
                                                                    isActive={activeMaster.id === item.id}
                                                                    onClick={() => setActiveMaster(item)}
                                                                >
                                                                    {item.label ?? formatLabel(item.name)}
                                                                </SidebarMenuSubButton>
                                                            </SidebarMenuSubItem>
                                                        ))}
                                                    </SidebarMenuSub>
                                                </CollapsibleContent>
                                            </SidebarMenuItem>
                                        </Collapsible>
                                    )
                                ))}

                            </SidebarMenu>
                        </SidebarGroup>
                    </aside>

                    <Separator className="my-6 lg:hidden" />

                    {/* MAIN CONTENT */}
                    <div className="flex-1 space-y-6">
                        {/* TOOLBAR */}
                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                            <div className="flex flex-1 items-center space-x-2">
                                <div className="relative bg-card">
                                    <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder={`Cari detail...`}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="h-9 w-[150px] lg:w-[250px] pl-8"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
                                <Button
                                    size="sm"
                                    className="h-9 bg-primary text-primary-foreground px-4 font-medium flex items-center gap-2"
                                    onClick={handleAdd}
                                >
                                    <Plus className="h-4 w-4" />
                                    Tambah
                                </Button>
                            </div>
                        </div>

                        {/* TABLE WITHOUT CARD WRAPPER */}
                        <div className="rounded-md border bg-card overflow-hidden">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                                        <TableHead className="w-[60px] text-center text-foreground font-medium tracking-wider">
                                            No
                                        </TableHead>

                                        {cols.map(col => (
                                            <TableHead
                                                key={col.key}
                                                className={cn(
                                                    "text-foreground font-medium tracking-wider",
                                                    (col.key === 'status_info' || col.key === 'order_number' || col.key === 'icon') && "text-center"
                                                )}
                                            >
                                                {col.label}
                                            </TableHead>
                                        ))}

                                        <TableHead className="text-right pr-6 text-foreground font-medium tracking-wider">
                                            Aksi
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>


                                <TableBody>
                                    {rows.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={cols.length + 2}
                                                className="h-32 text-center text-muted-foreground italic"
                                            >
                                                Tidak ada data ditemukan.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        rows.map((row: any, index: number) => {
                                            return (
                                                <TableRow
                                                    key={row.id}
                                                    className="transition-colors border-b hover:bg-muted/50"
                                                >

                                                    {/* No */}
                                                    <TableCell className="text-center text-xs font-medium">
                                                        {startIndex + index + 1}
                                                    </TableCell>

                                                    {/* Dynamic Columns */}
                                                    {cols.map(col => (
                                                        <TableCell
                                                            key={col.key}
                                                            className={cn(
                                                                (col.key === 'status_info' || col.key === 'order_number' || col.key === 'icon') && "text-center"
                                                            )}
                                                        >
                                                            {col.key === 'icon' ? (
                                                                <div className="flex items-center justify-center">
                                                                    {row.icon ? (
                                                                        renderIcon(row.icon)
                                                                    ) : (
                                                                        <span className="text-muted-foreground/50">-</span>
                                                                    )}
                                                                </div>
                                                            ) : col.key === 'label' ? (
                                                                <div className="flex items-center gap-2">
                                                                    {/* {row.icon && renderIcon(row.icon)} */}
                                                                    <span
                                                                        className="font-semibold text-foreground px-1 py-0.5 rounded"
                                                                        style={{
                                                                            color: row.value2 && activeMaster.name === 'CATEGORY' ? row.value2 : undefined,
                                                                            backgroundColor: row.value3 && activeMaster.name === 'CATEGORY' ? row.value3 : undefined,
                                                                        }}
                                                                    >
                                                                        {row.label}
                                                                    </span>
                                                                </div>
                                                            ) : col.key === 'code' ? (
                                                                <code className="px-1.5 py-0.5 bg-muted text-muted-foreground rounded border">
                                                                    {row.code || "-"}
                                                                </code>
                                                            ) : col.key === 'order_number' ? (
                                                                <div className="flex justify-center items-center">
                                                                    <Input
                                                                        key={row.id + '-' + row.order_number}
                                                                        type="number"
                                                                        defaultValue={row.order_number}
                                                                        onBlur={(e) => handleOrderChange(row.id, e.target.value)}
                                                                        onKeyDown={(e) => {
                                                                            if (e.key === 'Enter') {
                                                                                handleOrderChange(row.id, e.currentTarget.value);
                                                                                e.currentTarget.blur();
                                                                            }
                                                                        }}
                                                                        className="h-7 text-center text-xs font-medium w-16 show-spinners"
                                                                    />
                                                                </div>
                                                            ) : col.key === 'description' ? (
                                                                <span
                                                                    className="text-xs text-muted-foreground line-clamp-1 max-w-[150px] inline-block"
                                                                    title={row.description || ""}
                                                                >
                                                                    {row.description || <span className="text-muted-foreground/50">-</span>}
                                                                </span>
                                                            ) : col.key === 'status_info' ? (
                                                                <div className="flex flex-col items-center justify-center gap-1">
                                                                    {row.is_default && (
                                                                        <Badge className="bg-primary/20 text-primary hover:bg-primary/20 border-none text-[8px] font-black leading-none py-0.5 px-1">
                                                                            DEFAULT
                                                                        </Badge>
                                                                    )}

                                                                    {row.is_main ? (
                                                                        <Badge className="bg-chart-2/20 text-chart-2 hover:bg-chart-2/20 border-none text-[8px] font-black leading-none py-0.5 px-1">
                                                                            SYSTEM
                                                                        </Badge>
                                                                    ) : (
                                                                        <Badge
                                                                            variant="outline"
                                                                            className="border-border text-muted-foreground text-[8px] font-black leading-none py-0.5 px-1"
                                                                        >
                                                                            CUSTOM
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                            ) : (col.key === 'value2' || col.key === 'value3') && (row[col.key]?.startsWith('#') || row[col.key]?.startsWith('rgba')) ? (
                                                                <div className="flex items-center gap-1.5">
                                                                    <div
                                                                        className="w-4 h-4 rounded border border-border shadow-sm"
                                                                        style={{ backgroundColor: row[col.key] }}
                                                                    />
                                                                    <span className="font-mono text-[10px] text-muted-foreground uppercase">
                                                                        {row[col.key]}
                                                                    </span>
                                                                </div>
                                                            ) : (
                                                                <span className="text-xs text-muted-foreground">
                                                                    {row[col.key] || <span className="text-muted-foreground/50">-</span>}
                                                                </span>
                                                            )}
                                                        </TableCell>
                                                    ))}

                                                    {/* Actions */}
                                                    <TableCell className="text-right pr-6">
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button
                                                                    variant="ghost"
                                                                    className="h-8 w-8 p-0 hover:bg-muted"
                                                                >
                                                                    <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                                                                </Button>
                                                            </DropdownMenuTrigger>

                                                            <DropdownMenuContent
                                                                align="end"
                                                                className="w-40"
                                                            >
                                                                <DropdownMenuItem
                                                                    className="flex items-center gap-2 cursor-pointer"
                                                                    onClick={() => handleEdit(row)}
                                                                >
                                                                    <PencilIcon className="w-3.5 h-3.5 text-foreground" />
                                                                    <span className="text-sm font-medium">Edit</span>
                                                                </DropdownMenuItem>

                                                                <DropdownMenuSeparator />

                                                                <DropdownMenuItem
                                                                    className="flex items-center gap-2 text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                                                                    onClick={() => handleDelete(row)}
                                                                >
                                                                    <Trash2 className="h-4 w-4 text-destructive group-hover:text-destructive transition-colors" />
                                                                    <span className="text-sm font-medium">Hapus</span>
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })
                                    )}
                                </TableBody>

                            </Table>

                            <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 border-t bg-muted/50/30 gap-4">
                                <span className="text-sm text-muted-foreground font-medium whitespace-nowrap">
                                    Showing <span className="text-foreground">{startIndex + 1}</span> to <span className="text-foreground">{endIndex}</span> of <span className="text-foreground">{totalItems}</span> entries
                                </span>

                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 px-3 text-xs font-semibold"
                                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                        disabled={currentPage === 1}
                                    >
                                        Previous
                                    </Button>
                                    <div className="flex items-center gap-1">
                                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                            <Button
                                                key={page}
                                                variant={currentPage === page ? "default" : "outline"}
                                                size="sm"
                                                className={cn(
                                                    "h-8 w-8 p-0 text-xs font-semibold",
                                                    currentPage === page ? "bg-primary" : ""
                                                )}
                                                onClick={() => setCurrentPage(page)}
                                            >
                                                {page}
                                            </Button>
                                        ))}
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 px-3 text-xs font-semibold"
                                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                        disabled={currentPage === totalPages || totalPages === 0}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>

            {/* DIALOG FORM */}
            <AddModal
                isOpen={isAddOpen}
                setIsOpen={setIsAddOpen}
                parameterMasterId={activeMaster.id}
                nextOrderNumber={totalItems + 1}
                activeMasterName={activeMaster.name}
                parentOptions={parentOptions}
            />

            <EditModal
                isOpen={isEditOpen}
                setIsOpen={setIsEditOpen}
                detail={selectedDetail}
                activeMasterName={activeMaster.name}
                parentOptions={parentOptions}
            />

            {/* Modal konfirmasi */}
            <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <AlertDialogContent className="sm:max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle>{confirmTitle}</AlertDialogTitle>
                        <AlertDialogDescription>
                            {confirmDesc}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="mt-4 sm:space-x-2">
                        <AlertDialogCancel className="bg-card text-foreground hover:bg-muted/50 border-border">
                            Batal
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => {
                                confirmAction()
                                setConfirmOpen(false)
                            }}
                            className="bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                            Ya, Lanjutkan
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

        </AppLayout>
    );
}
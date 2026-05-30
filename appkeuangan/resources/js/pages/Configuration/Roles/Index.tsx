import { Role } from '@/types'
import { Head, Link, router } from '@inertiajs/react'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import AppLayout from '@/layouts/app-layout'
import Heading from '@/components/heading'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { MoreHorizontal, PencilIcon, TrashIcon, Plus, SearchIcon } from 'lucide-react'

interface IndexProps {
    roles: Role[]
}

export default function Index({ roles }: IndexProps) {
    const [searchQuery, setSearchQuery] = useState('')
    const [deleteConfirm, setDeleteConfirm] = useState<Role | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    const confirmDelete = () => {
        if (!deleteConfirm) return
        setIsDeleting(true)
        router.delete(route('roles.destroy', deleteConfirm.id), {
            onSuccess: () => {
                setDeleteConfirm(null)
                setIsDeleting(false)
            },
            onError: () => setIsDeleting(false)
        })
    }

    const filteredRoles = roles.filter(role =>
        role.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 10

    // Reset page when search changes
    useEffect(() => {
        setCurrentPage(1)
    }, [searchQuery])

    const totalItems = filteredRoles.length
    const totalPages = Math.ceil(totalItems / itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems)
    const paginatedRoles = filteredRoles.slice(startIndex, endIndex)

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Configuration', href: '#' },
                { title: 'Roles', href: '/configuration/roles' },
            ]}
        >
            <Head title="Roles" />

            <div className="px-4 py-6 md:px-8">
                <Heading
                    title="Roles"
                    description="Managemen roles dan permission dalam aplikasi."
                />

                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mt-6">
                    <div className="flex flex-1 items-center space-x-2">
                        <div className="relative">
                            <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Cari role..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-9 w-[150px] lg:w-[250px] pl-8 bg-card"
                            />
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        <Link href={route('roles.create')}>
                            <Button
                                size="sm"
                                className="h-9 bg-primary text-primary-foreground px-4 font-medium flex items-center gap-2"
                            >
                                <Plus className="h-4 w-4" />
                                Tambah
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="rounded-md border bg-card overflow-hidden mt-6">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/50 hover:bg-muted/50 ">
                                <TableHead className="w-[60px] text-center text-foreground font-medium tracking-wider">
                                    No
                                </TableHead>
                                <TableHead className="text-foreground font-medium tracking-wider">
                                    Nama Role
                                </TableHead>
                                <TableHead className="text-center text-foreground font-medium tracking-wider">
                                    Jumlah Permission
                                </TableHead>
                                <TableHead className="text-right pr-6 text-foreground font-medium tracking-wider">
                                    Aksi
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody className="text-sm font-semibold text-foreground">
                            {filteredRoles.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={4}
                                        className="h-32 text-center text-foreground font-medium"
                                    >
                                        Tidak ada data ditemukan.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedRoles.map((role, index) => (
                                    <TableRow
                                        key={role.id}
                                        className="transition-colors border-b hover:bg-muted/50"
                                    >
                                        <TableCell className="text-center text-foreground text-xs font-medium">
                                            {startIndex + index + 1}
                                        </TableCell>
                                        <TableCell className="font-semibold text-foreground">
                                            {role.name}
                                        </TableCell>
                                        <TableCell className="text-center text-foreground text-xs font-medium">
                                            <span className="inline-flex items-center justify-center px-2 py-1 rounded-full bg-muted text-foreground font-medium">
                                                {role.permissions_count} Permissions
                                            </span>
                                        </TableCell>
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
                                                <DropdownMenuContent align="end" className="w-40">
                                                    <DropdownMenuItem asChild>
                                                        <Link
                                                            href={route('roles.edit', role.id)}
                                                            className="flex items-center gap-2 cursor-pointer"
                                                        >
                                                            <PencilIcon className="w-3.5 h-3.5 text-muted-foreground" />
                                                            <span className="text-sm">Edit</span>
                                                        </Link>
                                                    </DropdownMenuItem>

                                                    <DropdownMenuSeparator />

                                                    <DropdownMenuItem
                                                        disabled={role.name === 'admin'}
                                                        className="flex items-center gap-2 text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                                                        onClick={() => setDeleteConfirm(role)}
                                                    >
                                                        <TrashIcon className="w-3.5 h-3.5" />
                                                        <span className="text-sm font-medium">Hapus</span>
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>

                    <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 border-t bg-muted/50/30 gap-4">
                        <span className="text-sm text-muted-foreground font-medium whitespace-nowrap">
                            Showing <span className="text-foreground">{totalItems === 0 ? 0 : startIndex + 1}</span> to <span className="text-foreground">{endIndex}</span> of <span className="text-foreground">{totalItems}</span> entries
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

            <AlertDialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
                <AlertDialogContent className="sm:max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus data?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Data role <strong>{deleteConfirm?.name}</strong> akan dihapus permanen.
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
        </AppLayout>
    )
}

import { useState } from 'react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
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
import { Button } from '@/components/ui/button'
import {
    MoreHorizontal,
    PencilIcon,
    Trash2,
    RotateCcw,
    ShieldAlert,
    UserCheck,
    UserX,
} from 'lucide-react'
import { router } from '@inertiajs/react'
import { toast } from 'sonner'

import { User } from './columns'
import EditUserModal from './edit-user-modal'

interface ActionsCellProps {
    user: User
    authUserId: number
    roles: { id: number; name: string }[]
}

export function ActionsCell({ user, authUserId, roles }: ActionsCellProps) {
    const [openEditModal, setOpenEditModal] = useState(false)
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const confirmDelete = () => {
        setIsDeleting(true)
        router.delete(route('users.destroy', user.id), {
            onSuccess: () => {
                setDeleteConfirmOpen(false)
                setIsDeleting(false)
            },
            onError: (errors) => {
                setIsDeleting(false)
                toast.error(Object.values(errors)[0] as string)
            },
        })
    }

    const isDeleted = !!user.deleted_at
    const isCurrentUser = user.id === authUserId

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0 rounded-full hover:bg-muted transition-all">
                        <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40 rounded-xl border-border shadow-xl p-1 focus:ring-0">
                    <DropdownMenuItem
                        onClick={() => setOpenEditModal(true)}
                        className="rounded-lg gap-2 cursor-pointer focus:bg-muted/50 focus:text-foreground group px-3 "
                    >
                        <PencilIcon className="w-3.5 h-3.5 text-foreground" />
                        <span className="text-sm font-medium">Edit</span>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="bg-muted/50 my-1" />

                    <DropdownMenuItem
                        onClick={() => setDeleteConfirmOpen(true)}
                        disabled={isCurrentUser}
                        className={cn(
                            "rounded-lg gap-2 cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10 group px-3",
                            isCurrentUser && "opacity-50 cursor-not-allowed"
                        )}
                    >
                        <Trash2 className="h-4 w-4 text-destructive group-hover:text-destructive transition-colors" />
                        <span className="text-sm font-medium">Hapus</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <EditUserModal
                open={openEditModal}
                onClose={() => setOpenEditModal(false)}
                user={user}
                roles={roles}
            />

            <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
                <AlertDialogContent className="sm:max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus data?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Data user <strong>{user.name}</strong> akan dihapus permanen.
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
        </>
    )
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(' ')
}

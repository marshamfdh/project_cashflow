import { Permission } from "@/types"
import { Head, router, useForm } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import { PlusIcon, TrashIcon } from "lucide-react"
import { useState } from "react"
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

interface IndexProps {
    permissions: Permission[]
}

export default function Index({ permissions }: IndexProps) {
    const [deleteConfirm, setDeleteConfirm] = useState<Permission | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    const confirmDelete = () => {
        if (!deleteConfirm) return
        setIsDeleting(true)
        router.delete(`/configuration/permissions/${deleteConfirm.id}`, {
            onSuccess: () => {
                setDeleteConfirm(null)
                setIsDeleting(false)
            },
            onError: () => setIsDeleting(false)
        })
    }

    const { data, setData, post, processing, reset } = useForm({
        name: "",
    })

    const submit = (e: React.FormEvent) => {
        e.preventDefault()
        post("/configuration/permissions", {
            onSuccess: () => reset(),
        })
    }

    const groupedPermissions = permissions.reduce(
        (groups: Record<string, Permission[]>, permission) => {
            const category = permission.name.split(".")[0].toUpperCase()

            if (!groups[category]) {
                groups[category] = []
            }

            groups[category].push(permission)
            return groups
        },
        {}
    )

    return (
        <AppLayout
            breadcrumbs={[
                { title: "Dashboard", href: "/dashboard" },
                { title: "Configuration", href: "#" },
                { title: "Permissions", href: "/configuration/permissions" },
            ]}
        >
            <Head title="Permissions" />

            <div className="hidden h-full flex-1 flex-col gap-6 p-6 md:flex">

                <Card>
                    <CardHeader>
                        <CardTitle>Daftar Permission</CardTitle>
                        <CardDescription>
                            Permission yang tersedia
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-6">

                        <div>
                            <CardHeader className="px-0 pt-0">
                                <CardTitle className="text-base">
                                    Tambah Permission
                                </CardTitle>
                            </CardHeader>

                            <form onSubmit={submit} className="flex gap-2">
                                <Input
                                    placeholder="contoh: permission.name"
                                    value={data.name}
                                    onChange={(e) => setData("name", e.target.value)}
                                />
                                <Button type="submit" disabled={processing}>
                                    <PlusIcon className="w-4 h-4 mr-1" />
                                    Tambah
                                </Button>
                            </form>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {Object.entries(groupedPermissions).map(
                                ([category, items]) => (
                                    <Card key={category} className="gap-0">
                                        <CardHeader className="px-6 pb-0">
                                            <CardTitle className="text-sm font-semibold uppercase text-foreground">
                                                {category}
                                            </CardTitle>
                                        </CardHeader>

                                        <CardContent className="px-6 pt-0 grid gap-1">
                                            {items.map((permission) => (
                                                <div
                                                    key={permission.id}
                                                    className="flex items-center justify-between"
                                                >
                                                    <span className="text-sm text-foreground">
                                                        {permission.name}
                                                    </span>

                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="text-destructive hover:bg-destructive/10"
                                                        onClick={() => setDeleteConfirm(permission)}
                                                    >
                                                        <TrashIcon className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </CardContent>
                                    </Card>
                                )
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <AlertDialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
                <AlertDialogContent className="sm:max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus data?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Data permission <strong>{deleteConfirm?.name}</strong> akan dihapus permanen.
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

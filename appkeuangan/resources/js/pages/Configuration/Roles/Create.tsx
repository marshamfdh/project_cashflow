import { Permission } from '@/types'
import { Head, Link, useForm } from '@inertiajs/react'
import AppLayout from '@/layouts/app-layout'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { useState, useEffect } from 'react'

interface CreateProps {
    permissions: Record<string, Permission[]>
}

export default function Create({ permissions }: CreateProps) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        permissions: [] as string[],
    })

    const [allChecked, setAllChecked] = useState(false)

    // Toggle single permission
    const togglePermission = (name: string) => {
        const updated = data.permissions.includes(name)
            ? data.permissions.filter((p) => p !== name)
            : [...data.permissions, name]
        setData('permissions', updated)
    }

    // Toggle all permissions
    const toggleAll = (checked: boolean) => {
        if (checked) {
            const allPerms = Object.values(permissions)
                .flat()
                .map((p) => p.name)
            setData('permissions', allPerms)
        } else {
            setData('permissions', [])
        }
        setAllChecked(checked)
    }

    // Sync allChecked jika data.permissions berubah
    useEffect(() => {
        const allPerms = Object.values(permissions)
            .flat()
            .map((p) => p.name)
        setAllChecked(allPerms.every((p) => data.permissions.includes(p)))
    }, [data.permissions, permissions])

    const submit = (e: React.FormEvent) => {
        e.preventDefault()
        post(route('roles.store'))
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Configuration', href: '#' },
                { title: 'Roles', href: '/configuration/roles' },
                { title: 'Tambah Role', href: '#' },
            ]}
        >
            <Head title="Tambah Role" />

            <div className="p-6 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Buat Role Baru</CardTitle>
                        <CardDescription>
                            Tentukan nama role dan pilih permission yang sesuai.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-8">
                            {/* Nama Role */}
                            <div className="space-y-2 max-w-md">
                                <Label htmlFor="name">Nama Role</Label>
                                <Input
                                    id="name"
                                    placeholder="ex: admin, manager, staff"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                />
                                {errors.name && (
                                    <p className="text-sm text-destructive">{errors.name}</p>
                                )}
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="font-medium">Permissions</h3>
                                    {/* Select All */}
                                    <div className="flex items-center gap-2 mb-2">
                                        <Checkbox
                                            checked={allChecked}
                                            onCheckedChange={toggleAll}
                                        />
                                        <span className="text-sm font-medium">Pilih Semua</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {Object.entries(permissions).map(([group, groupPermissions]) => (
                                        <Card key={group} className="gap-0 border shadow-sm">
                                            <CardHeader className="px-6 pb-0">
                                                <CardTitle className="text-sm font-semibold uppercase text-foreground">
                                                    {group}
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="px-6 pt-0 grid gap-1">
                                                {groupPermissions.map((p) => (
                                                    <label
                                                        key={p.id}
                                                        className="flex items-center gap-3 cursor-pointer group py-1"
                                                    >
                                                        <Checkbox
                                                            checked={data.permissions.includes(p.name)}
                                                            onCheckedChange={() => togglePermission(p.name)}
                                                        />
                                                        <span className="text-sm group-hover:text-primary transition-colors">
                                                            {p.name}
                                                        </span>
                                                    </label>
                                                ))}
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                                {errors.permissions && (
                                    <p className="text-sm text-destructive">{errors.permissions}</p>
                                )}
                            </div>

                            <div className="flex justify-end pt-4 border-t gap-3">
                                <Link href={route('roles.index')}>
                                    <Button variant="outline" type="button">Batal</Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Menyimpan...' : 'Simpan'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    )
}

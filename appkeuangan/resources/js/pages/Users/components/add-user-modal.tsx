import { useForm } from '@inertiajs/react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { CalendarIcon, Plus, X } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { format } from 'date-fns'
import { Calendar } from '@/components/ui/calendar'
import { useRef, useState, useEffect } from 'react'

interface Props {
    open: boolean
    onClose: () => void
    roles: { id: number; name: string }[]
}

export default function AddUserModal({ open, onClose, roles }: Props) {
    const { data, setData, post, processing, reset, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        gender: '',
        tanggal_lahir: '',
        phone_number: '',
        role: 'user',
        status: true,
        is_verified: true,
        avatar: null as File | null,
    })

    const fileInputRef = useRef<HTMLInputElement>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [fileError, setFileError] = useState<string | null>(null)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        setFileError(null)

        if (!file) {
            setData('avatar', null)
            setPreviewUrl(null)
            if (fileInputRef.current) fileInputRef.current.value = ''
            return
        }

        const validTypes = ['image/jpeg', 'image/png', 'image/webp']
        if (!validTypes.includes(file.type)) {
            setFileError('Format file harus JPG, PNG, atau WEBP.')
            if (fileInputRef.current) fileInputRef.current.value = ''
            return
        }

        if (file.size > 2 * 1024 * 1024) {
            setFileError('Ukuran file maksimal 2MB.')
            if (fileInputRef.current) fileInputRef.current.value = ''
            return
        }

        setData('avatar', file)
        setPreviewUrl(URL.createObjectURL(file))
    }

    useEffect(() => {
        return () => {
            if (previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl)
            }
        }
    }, [previewUrl])

    const getInitials = (name: string) => {
        if (!name) return 'U'
        const parts = name.split(' ').filter(Boolean)
        if (parts.length === 0) return 'U'
        if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (fileError) return

        post(route('users.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset()
                setPreviewUrl(null)
                setFileError(null)
                onClose()
            },
        })
    }

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent showCloseButton={false} className="sm:max-w-lg p-0 overflow-hidden gap-0">
                {/* 🔒 STICKY HEADER */}
                <div className="flex items-start justify-between sticky top-0 z-10 bg-background border-b px-6 py-4 shadow-[inset_0_-1px_4px_rgba(0,0,0,0.12)]">
                    <DialogHeader>
                        <DialogTitle>Tambah User</DialogTitle>
                        <DialogDescription>
                            Buat akun user baru sesuai data yang dibutuhkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogClose className="rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground mt-1">
                        <X className="h-5 w-5" />
                        <span className="sr-only">Close</span>
                    </DialogClose>
                </div>

                {/* BODY */}
                <div className="max-h-[70vh] overflow-y-auto px-6 py-4">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="flex flex-col items-center justify-center">
                            <Label className="mb-3 text-foreground font-medium"></Label>
                            <div className="relative group mb-3">
                                <div
                                    className="w-24 h-24 rounded-full overflow-hidden bg-muted flex items-center justify-center border-2 border-border shrink-0 cursor-pointer"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Preview" className="w-full relative z-0 h-full object-cover" />
                                    ) : (
                                        <span className="text-3xl font-medium text-muted-foreground">
                                            {getInitials(data.name)}
                                        </span>
                                    )}
                                    <div className="absolute inset-0 bg-primary/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full z-10">
                                        <Plus className="w-6 h-6 text-primary-foreground" />
                                    </div>
                                </div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/jpeg, image/png, image/webp"
                                    onChange={handleFileChange}
                                />
                            </div>
                            <div className="text-center">
                                {fileError ? (
                                    <p className="text-xs text-destructive">{fileError}</p>
                                ) : errors.avatar ? (
                                    <p className="text-xs text-destructive">{errors.avatar}</p>
                                ) : (
                                    <p className="text-xs text-muted-foreground">Klik untuk upload foto</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="name">Nama</Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Masukkan nama lengkap"
                                className="h-10 rounded-xl"
                            />
                            {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="contoh@email.com"
                                className="h-10 rounded-xl"
                            />
                            {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label htmlFor="password">
                                    Password <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="********"
                                    className="h-10 rounded-xl"
                                />
                                {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="password_confirmation">
                                    Konfirmasi Password <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="password_confirmation"
                                    type="password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    placeholder="********"
                                    className="h-10 rounded-xl"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label>Jenis Kelamin</Label>
                                <Select
                                    value={data.gender}
                                    onValueChange={(val) => setData('gender', val)}
                                >
                                    <SelectTrigger className="w-full h-10 rounded-xl">
                                        <SelectValue placeholder="Pilih gender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="male">Laki-laki</SelectItem>
                                        <SelectItem value="female">Perempuan</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1">
                                <Label>Tanggal Lahir</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full h-10 justify-start text-left font-normal rounded-xl",
                                                !data.tanggal_lahir && "text-muted-foreground"
                                            )}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {data.tanggal_lahir ? format(new Date(data.tanggal_lahir), "dd/MM/yyyy") : (
                                                <span>Pilih tanggal</span>
                                            )}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={data.tanggal_lahir ? new Date(data.tanggal_lahir) : undefined}
                                            onSelect={(date) => setData('tanggal_lahir', date ? format(date, 'yyyy-MM-dd') : '')}
                                            initialFocus
                                            captionLayout="dropdown"
                                            fromYear={1900}
                                            toYear={new Date().getFullYear()}
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="phone_number">No HP</Label>
                            <Input
                                id="phone_number"
                                value={data.phone_number}
                                onChange={(e) => setData('phone_number', e.target.value)}
                                placeholder="08xxxxxxxxxx"
                                className="h-10 rounded-xl"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Role</Label>
                            <div className="grid grid-cols-2 gap-3">
                                {roles.map((role) => (
                                    <button
                                        key={role.id}
                                        type="button"
                                        onClick={() => setData('role', role.name)}
                                        className={cn(
                                            "flex items-center justify-between px-3 py-2 rounded-lg border transition-all",
                                            data.role === role.name
                                                ? "bg-muted/50 border-primary ring-1 ring-ring"
                                                : "bg-card border-border text-muted-foreground hover:border-border"
                                        )}
                                    >
                                        <span className="text-sm font-medium capitalize">{role.name}</span>
                                        <div className={cn(
                                            "w-4 h-4 rounded-full border flex items-center justify-center transition-all",
                                            data.role === role.name
                                                ? "border-primary bg-card"
                                                : "border-border"
                                        )}>
                                            {data.role === role.name && (
                                                <div className="w-2 h-2 rounded-full bg-primary" />
                                            )}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="p-3 rounded-lg border border-border bg-card">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label className="text-sm font-semibold">Status User</Label>
                                    <p className="text-sm text-muted-foreground ">
                                        {data.status ? 'Aktif' : 'Nonaktif'}
                                    </p>
                                </div>
                                <Switch
                                    checked={data.status}
                                    onCheckedChange={(val) => setData('status', val)}
                                    className="data-[state=checked]:bg-muted bg-card border-border [&>span]:data-[state=checked]:bg-primary [&>span]:bg-muted-foreground/50"
                                />
                            </div>
                        </div>

                        <DialogFooter className="pt-4">
                             <Button
                                 type="button"
                                 variant="outline"
                                 onClick={onClose}
                                 className="h-10 rounded-md"
                             >
                                 Batal
                             </Button>
                             <Button
                                 type="submit"
                                 disabled={processing}
                                 className="h-10 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
                             >
                                 {processing ? 'Menyimpan...' : 'Simpan'}
                             </Button>
                        </DialogFooter>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    )
}

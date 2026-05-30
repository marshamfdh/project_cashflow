import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { IconSelector } from '@/components/icon-selector';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import { MASTER_COLUMNS } from '../Index';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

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

interface Props {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    detail: ParameterDetail | null;
    activeMasterName: string;
    parentOptions: ParentOption[];
}

export default function EditModal({
    isOpen,
    setIsOpen,
    detail,
    activeMasterName,
    parentOptions
}: Props) {
    const { data, setData, put, processing, reset, errors } = useForm({
        parent_id: '' as string | number,
        code: '',
        label: '',
        icon: '',
        value1: '',
        value2: '',
        value3: '',
        description: '',
        order_number: 0,
        is_default: false,
        is_main: false
    });

    useEffect(() => {
        if (isOpen && detail) {
            setData({
                parent_id: detail.parent_id || '',
                code: detail.code || '',
                label: detail.label || '',
                icon: detail.icon || '',
                value1: detail.value1 || '',
                value2: detail.value2 || '',
                value3: detail.value3 || '',
                description: detail.description || '',
                order_number: detail.order_number || 0,
                is_default: !!detail.is_default,
                is_main: !!detail.is_main
            });
        }
    }, [isOpen, detail]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!detail) return;

        put(route('master-data.update', detail.id), {
            onSuccess: () => {
                setIsOpen(false);
            }
        });
    };

    const config = MASTER_COLUMNS[activeMasterName] || MASTER_COLUMNS.DEFAULT
    const getValueLabel = (key: string, defaultLabel: string) => {
        const col = config.find(c => c.key === key)
        return col ? col.label : defaultLabel
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-lg p-0 overflow-hidden gap-0">
                {/* 🔒 STICKY HEADER */}
                <div className="
                    sticky top-0 z-10
                    bg-background
                    border-b
                    px-6 py-4
                    shadow-[inset_0_-1px_4px_rgba(0,0,0,0.12)]
                ">
                    <DialogHeader>
                        <DialogTitle>Ubah Detail Parameter</DialogTitle>
                        <DialogDescription>
                            Ubah data parameter yang sudah ada.
                        </DialogDescription>
                    </DialogHeader>
                </div>

                <div className="max-h-[70vh] overflow-y-auto px-6 py-4">
                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* KODE */}
                        {config.some(c => c.key === 'code') && (
                            <div className="space-y-1">
                                <Label>Kode</Label>
                                <Input
                                    value={data.code}
                                    onChange={(e) => setData('code', e.target.value.toUpperCase())}
                                    placeholder="Contoh: KAS, AKTIF"
                                />
                                {errors.code && (
                                    <p className="text-sm text-destructive">{errors.code}</p>
                                )}
                            </div>
                        )}

                        {/* LABEL */}
                        <div className="space-y-1">
                            <Label>Label</Label>
                            <Input
                                value={data.label}
                                onChange={(e) => setData('label', e.target.value)}
                                placeholder="Contoh: Tunai, Aktif"
                                required
                            />
                            {errors.label && (
                                <p className="text-sm text-destructive">{errors.label}</p>
                            )}
                        </div>

                        {/* PARENT ID */}
                        <div className="space-y-1">
                            <Label>Parent Parameter</Label>
                            <Select
                                value={data.parent_id?.toString()}
                                onValueChange={(val) => setData("parent_id", val)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih parent (opsional)..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {parentOptions.map((opt) => (
                                        <SelectItem key={opt.id} value={opt.id.toString()}>
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-[10px] text-muted-foreground">
                                Pilih parent jika data ini merupakan sub-bagian dari data lain (misal: Kategori Bonus -{">"} Parent: Pemasukan).
                            </p>
                            {errors.parent_id && (
                                <p className="text-sm text-destructive">{errors.parent_id}</p>
                            )}
                        </div>

                        {/* ICON */}
                        {config.some(c => c.key === 'icon') && (
                            <div className="space-y-1">
                                <Label>Ikon</Label>
                                <IconSelector
                                    value={data.icon || ''}
                                    onChange={(val) => setData('icon', val)}
                                />
                                <Separator />
                            </div>
                        )}

                        {/* VALUE 1–3 */}
                        {(config.some(c => c.key === 'value1') || config.some(c => c.key === 'value2') || config.some(c => c.key === 'value3')) && (
                            <>
                                <div className="grid grid-cols-3 gap-3">
                                    {config.some(c => c.key === 'value1') && (
                                        <div className="space-y-1">
                                            <Label>{getValueLabel('value1', 'Value 1')}</Label>
                                            <Input
                                                value={data.value1}
                                                onChange={(e) => setData('value1', e.target.value)}
                                                placeholder="Input Value 1"
                                            />
                                        </div>
                                    )}
                                    {config.some(c => c.key === 'value2') && (
                                        <div className="space-y-1">
                                            <Label>{getValueLabel('value2', 'Value 2')}</Label>
                                            <Input
                                                value={data.value2}
                                                onChange={(e) => setData('value2', e.target.value)}
                                                placeholder="Input Value 2"
                                            />
                                        </div>
                                    )}
                                    {config.some(c => c.key === 'value3') && (
                                        <div className="space-y-1">
                                            <Label>{getValueLabel('value3', 'Value 3')}</Label>
                                            <Input
                                                value={data.value3}
                                                onChange={(e) => setData('value3', e.target.value)}
                                                placeholder="Input Value 3"
                                            />
                                        </div>
                                    )}
                                </div>
                                <Separator />
                            </>
                        )}

                        <div className="grid grid-cols-2 gap-3">
                            {/* Urutan */}
                            <div className="space-y-1 border rounded-md p-3">
                                <Label className="text-sm mr-2">Urutan</Label>
                                <Input
                                    type="number"
                                    className="text-center w-24 border rounded-md p-3 shadow-none focus-visible:ring-0 px-0"
                                    value={data.order_number}
                                    onChange={(e) =>
                                        setData("order_number", Number(e.target.value) || 0)
                                    }
                                />
                            </div>

                            {/* Default */}
                            <div className="flex items-center gap-2 border rounded-md p-3">
                                <Checkbox
                                    id="is_default"
                                    checked={data.is_default}
                                    onCheckedChange={(val) =>
                                        setData("is_default", Boolean(val))
                                    }
                                />
                                <Label
                                    htmlFor="is_default"
                                    className="text-sm text-muted-foreground cursor-pointer"
                                >
                                    Default
                                </Label>
                            </div>
                        </div>


                        {/* KETERANGAN */}
                        {config.some(c => c.key === 'description') && (
                            <div className="space-y-1">
                                <Label>Keterangan</Label>
                                <Textarea
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Keterangan tambahan..."
                                    className="resize-none"
                                />
                            </div>
                        )}

                        <DialogFooter className="pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing ? "Menyimpan..." : "Simpan Perubahan"}
                            </Button>
                        </DialogFooter>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}

import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import type { Account, Category, TransactionType } from '../types';

interface EditCategoryModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  category: Category | null;
  accounts: Account[];
  transactionTypes: TransactionType[];
}

export default function EditCategoryModal({
  isOpen,
  onOpenChange,
  category,
  accounts,
  transactionTypes,
}: EditCategoryModalProps) {
  const { data, setData, put, processing, errors, reset } = useForm({
    category_name: '',
    transaction_type_id: '',
  });

  useEffect(() => {
    if (category && isOpen) {
      setData({
        category_name: category.category_name,
        transaction_type_id: category.transaction_type_id.toString(),
      });
    }
  }, [category, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category) return;

    put(route('categories.update', category.id), {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (errors) => {
          if (errors.category_name) {
              toast.error(errors.category_name);
          }
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Kategori</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit_category_name">Nama Kategori</Label>
              <Input
                id="edit_category_name"
                value={data.category_name}
                onChange={(e) => setData('category_name', e.target.value)}
                placeholder="Misal: Makan Siang, Service Motor"
              />
              {errors.category_name && (
                <p className="text-xs text-destructive">{errors.category_name}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="type">Tipe Transaksi</Label>
              <Select
                value={data.transaction_type_id}
                onValueChange={(val) => setData('transaction_type_id', val)}
              >
                <SelectTrigger id="type">
                  <SelectValue placeholder="Pilih Tipe" />
                </SelectTrigger>
                <SelectContent>
                  {transactionTypes
                    .filter((t) => t.code !== 'TRANSFER')
                    .map((type) => (
                      <SelectItem key={type.id} value={type.id.toString()}>
                        {type.label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {errors.transaction_type_id && (
                <p className="text-xs text-destructive">{errors.transaction_type_id}</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={processing}
            >
              Batal
            </Button>
            <Button type="submit" disabled={processing}>
              {processing ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

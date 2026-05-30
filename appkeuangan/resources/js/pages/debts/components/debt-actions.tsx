import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Debt } from '@/types/debts';
import { Pencil, Trash2, MoreHorizontal, Plus } from 'lucide-react';
import { AddPaymentModal } from './add-payment-modal';
import { EditDebtModal } from './edit-debt-modal';

interface DebtType {
    id: number;
    label: string;
}

interface ActionsCellProps {
    debt: Debt;
    onDelete: (id: number) => void;
    isDeleting: boolean;
    debtTypes: DebtType[];
}

export default function DebtActions({
    debt,
    onDelete,
    isDeleting,
    debtTypes,
}: ActionsCellProps) {
    return (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <AlertDialog>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            className="h-8 w-8 p-0 hover:bg-muted"
                        >
                            <span className="sr-only">Buka menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <AddPaymentModal
                            debtId={debt.id}
                            remainingAmount={debt.remaining_amount}
                            trigger={
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Pembayaran
                                </DropdownMenuItem>
                            }
                        />
                        <EditDebtModal 
                            debt={debt} 
                            debtTypes={debtTypes} 
                            trigger={
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Edit
                                </DropdownMenuItem>
                            }
                        />
                        <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4 text-destructive group-hover:text-destructive transition-colors" />
                                Hapus
                            </DropdownMenuItem>
                        </AlertDialogTrigger>
                    </DropdownMenuContent>
                </DropdownMenu>

                <AlertDialogContent className="sm:max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus data?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Data <strong>{debt.debt_name}</strong> akan dihapus permanen.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter className="mt-4 sm:space-x-2">
                        <AlertDialogCancel disabled={isDeleting} className="bg-card text-foreground hover:bg-muted/50 border-border">
                            Batal
                        </AlertDialogCancel>
                        <AlertDialogAction
                            disabled={isDeleting}
                            onClick={() => onDelete(debt.id)}
                            className="bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                            {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
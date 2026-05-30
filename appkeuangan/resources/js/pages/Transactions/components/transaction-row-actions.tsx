import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Eye, Pencil, Trash2, MoreHorizontal } from 'lucide-react';

type Props = {
    onView: () => void;
    onEdit: () => void;
    onDelete: () => void;
};

export default function TransactionRowActions({ onView, onEdit, onDelete }: Props) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0 rounded-full hover:bg-muted transition-all">
                    <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 rounded-xl border-border shadow-xl p-1 focus:ring-0">
                <DropdownMenuItem
                    onClick={onView}
                    className="rounded-lg gap-2 cursor-pointer focus:bg-muted/50 focus:text-foreground group px-3"
                >
                    <Eye className="w-3.5 h-3.5 text-foreground" />
                    <span className="text-sm font-medium">Lihat</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                    onClick={onEdit}
                    className="rounded-lg gap-2 cursor-pointer focus:bg-muted/50 focus:text-foreground group px-3"
                >
                    <Pencil className="w-3.5 h-3.5 text-foreground" />
                    <span className="text-sm font-medium">Edit</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="bg-muted/50 my-1" />

                <DropdownMenuItem
                    onClick={onDelete}
                    className="rounded-lg gap-2 cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10 group px-3"
                >
                    <Trash2 className="h-4 w-4 text-destructive group-hover:text-destructive transition-colors" />
                    <span className="text-sm font-medium">Hapus</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
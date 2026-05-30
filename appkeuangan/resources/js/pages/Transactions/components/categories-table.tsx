import React from 'react';
import { Pencil, MoreHorizontal, Trash2, ShieldCheck, User, ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight, Search, LayoutGrid, Filter } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import type { Category } from '../types';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface CategoriesTableProps {
  categories: Category[];
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

export default function CategoriesTable({
  categories,
  onEdit,
  onDelete,
}: CategoriesTableProps) {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState('all');
  const [sourceFilter, setSourceFilter] = React.useState('all');

  // Filtering logic
  const filteredCategories = React.useMemo(() => {
    return categories.filter((cat) => {
      const matchesSearch = cat.category_name.toLowerCase().includes(search.toLowerCase());

      const matchesType = typeFilter === 'all' ||
        (typeFilter === 'INCOME' && cat.transaction_type?.code === 'INCOME') ||
        (typeFilter === 'EXPENSE' && cat.transaction_type?.code === 'EXPENSE');

      const matchesSource = sourceFilter === 'all' ||
        (sourceFilter === 'system' && !!cat.parameter_detail_id) ||
        (sourceFilter === 'custom' && !cat.parameter_detail_id);

      return matchesSearch && matchesType && matchesSource;
    });
  }, [categories, search, typeFilter, sourceFilter]);

  const totalPages = Math.ceil(filteredCategories.length / pageSize) || 1;
  const pagedCategories = filteredCategories.slice((page - 1) * pageSize, page * pageSize);

  React.useEffect(() => {
    setPage(1);
  }, [search, typeFilter, sourceFilter]);

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-foreground">Daftar Kategori</h2>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative w-full max-w-xs group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-foreground" />
            <Input
              placeholder="Cari kategori..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 w-full rounded-md bg-card border-border shadow-xs transition-all focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>

          {/* Type Filter */}
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-9 w-full sm:w-[160px] rounded-md bg-card border-border shadow-xs">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="Semua Tipe" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="all">Semua Tipe</SelectItem>
              <SelectItem value="INCOME">Pemasukan</SelectItem>
              <SelectItem value="EXPENSE">Pengeluaran</SelectItem>
            </SelectContent>
          </Select>

          {/* Source Filter */}
          <Select value={sourceFilter} onValueChange={setSourceFilter}>
            <SelectTrigger className="h-9 w-full sm:w-[200px] rounded-md bg-card border-border shadow-xs">
              <div className="flex items-center gap-2">
                <LayoutGrid className="h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="Semua Sumber" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="all">Semua Sumber</SelectItem>
              <SelectItem value="system">Sistem (Bawaan)</SelectItem>
              <SelectItem value="custom">User (Kustom)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="overflow-hidden rounded-md border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50/70">
              <TableHead className="w-[60px] h-10 text-sm font-medium text-foreground tracking-wider text-center">
                No
              </TableHead>
              <TableHead className="px-4 text-sm font-medium text-foreground tracking-wider">
                Nama Kategori
              </TableHead>
              <TableHead className="px-4 text-sm font-medium text-foreground tracking-wider">
                Tipe
              </TableHead>
              <TableHead className="px-4 text-sm font-medium text-foreground tracking-wider">
                Sumber / Status
              </TableHead>
              <TableHead className="text-right pr-6"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedCategories.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  Tidak ada kategori ditemukan.
                </TableCell>
              </TableRow>
            ) : (
              pagedCategories.map((category, index) => (
                <TableRow key={category.id} className="transition-colors border-b hover:bg-muted/50">
                  <TableCell className="text-center text-xs font-medium text-foreground px-4">
                    {(page - 1) * pageSize + index + 1}
                  </TableCell>
                  <TableCell className="px-4 font-medium text-sm">
                    {category.category_name}
                  </TableCell>
                  <TableCell className="px-4">
                    <Badge variant="outline" className="capitalize text-xs">
                      {category.transaction_type?.label || '-'}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4">
                    {category.parameter_detail_id ? (
                      <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">Sistem (Bawaan)</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                        <User className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">User (Kustom)</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    {category.parameter_detail_id ? (
                      <span className="text-xs text-muted-foreground italic px-2">Read-only</span>
                    ) : (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onEdit(category)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => onDelete(category)}
                            className="rounded-lg gap-2 cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10 group px-3"
                          >
                            <Trash2 className="h-4 w-4 text-destructive group-hover:text-destructive transition-colors" />
                            <span className="text-sm font-medium">Hapus</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 mt-2 px-4 border-t bg-card">
          <div className="text-sm font-medium text-muted-foreground">
            Showing <span className="text-foreground">{(page - 1) * pageSize + 1}</span> to <span className="text-foreground">{Math.min(page * pageSize, filteredCategories.length)}</span> of <span className="text-foreground">{filteredCategories.length}</span> entries
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground whitespace-nowrap">Rows per page</span>
              <Select
                value={pageSize.toString()}
                onValueChange={(v) => {
                  setPageSize(Number(v));
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-[70px] h-8 rounded-md border-border bg-card text-sm shadow-none focus:ring-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[10, 20, 30, 40, 50].map((size) => (
                    <SelectItem key={size} value={size.toString()} className="text-sm">
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="text-sm font-medium text-foreground whitespace-nowrap">
              Page {page} of {totalPages}
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                onClick={() => setPage(1)}
                disabled={page === 1}
              >
                <ChevronsLeft className="h-4 w-4 text-muted-foreground" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4 text-muted-foreground" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={page === totalPages}
              >
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-md border-border shadow-none disabled:opacity-30"
                onClick={() => setPage(totalPages)}
                disabled={page === totalPages}
              >
                <ChevronsRight className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

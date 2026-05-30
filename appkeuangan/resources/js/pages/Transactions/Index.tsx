import React, { useMemo, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { Filter, Plus, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

import AppLayout from '@/layouts/app-layout';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

import type { Account, Category, Transaction, TransactionType } from './types';
import { isSenderTransfer, sumByType } from './utils';
import { useTransactionFilters } from './hooks/use-transaction-filters';

import SummaryCards from './components/summary-cards';
import { TransactionActionsCell } from './components/transaction-actions-cell';
import TransactionTable from './components/transactions-table';
import ViewTransactionModal from './components/view-transaction-modal';
import EditTransactionModal from './components/edit-transaction-modal';
import AddTransactionModal from './components/add-transaction-modal';
import AccountCards from './components/account-cards';
import CreateAccountModal from './components/create-account-modal';
import EditAccountModal from './components/edit-account-modal';
import CategoriesTable from './components/categories-table';
import CreateCategoryModal from './components/create-category-modal';
import EditCategoryModal from './components/edit-category-modal';

type PageProps = {
  accounts?: Account[];
  accountTypes?: { id: number; code: string; label: string }[];
  categories?: Category[];
  transactionTypes?: TransactionType[];
  transactions?: Transaction[];
  cardColors?: { id: number; value1: string; label: string }[];
};

export default function Transaksi() {
  const { props } = usePage<PageProps>();

  const accounts: Account[] = props.accounts ?? [];
  const accountTypes = props.accountTypes ?? [];
  const categories: Category[] = props.categories ?? [];
  const transactionTypes: TransactionType[] = props.transactionTypes ?? [];
  const transactions: Transaction[] = props.transactions ?? [];
  const cardColors = props.cardColors ?? [];

  const [openAddModal, setOpenAddModal] = useState(false);
  const [openCreateAccountModal, setOpenCreateAccountModal] = useState(false);
  const [openEditAccountModal, setOpenEditAccountModal] = useState(false);
  const [openFilter, setOpenFilter] = useState(false);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [openCreateCategoryModal, setOpenCreateCategoryModal] = useState(false);
  const [openEditCategoryModal, setOpenEditCategoryModal] = useState(false);

  const [transactionTypeUI, setTransactionTypeUI] = useState<'expense' | 'income' | 'transfer'>(
    'expense'
  );

  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);

  const [deleteTransactionConfirm, setDeleteTransactionConfirm] = useState<Transaction | null>(null);
  const [deleteAccountConfirm, setDeleteAccountConfirm] = useState<Account | null>(null);
  const [deleteCategoryConfirm, setDeleteCategoryConfirm] = useState<Category | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isDeletingTx, setIsDeletingTx] = useState(false);
  const [isDeletingAcct, setIsDeletingAcct] = useState(false);
  const [isDeletingCat, setIsDeletingCat] = useState(false);

  const {
    q,
    setQ,
    typeFilter,
    setTypeFilter,
    accountFilter,
    setAccountFilter,
    categoryFilter,
    setCategoryFilter,
    range,
    setRange,
    sortBy,
    setSortBy,
    page,
    setPage,
    totalPages,
    pageSize,
    setPageSize,
    filteredByRange,
    tableTxs,
    pagedTxs,
    resetFilters,
  } = useTransactionFilters(transactions, categories);

  const incomeTotal = useMemo(() => sumByType(filteredByRange, 'INCOME'), [filteredByRange]);
  const expenseTotal = useMemo(() => sumByType(filteredByRange, 'EXPENSE'), [filteredByRange]);
  const transferTotal = useMemo(() => sumByType(filteredByRange, 'TRANSFER'), [filteredByRange]);
  const transferCount = useMemo(() => {
    return filteredByRange.filter((t) => isSenderTransfer(t)).length;
  }, [filteredByRange]);
  const net = incomeTotal - expenseTotal;

  function handleResetFilters() {
    resetFilters();
    toast.message('Filter direset');
  }

  function handleViewTransaction(transaction: Transaction) {
    setSelectedTransaction(transaction);
    setOpenViewModal(true);
  }

  function handleEditTransaction(transaction: Transaction) {
    setSelectedTransaction(transaction);
    setOpenEditModal(true);
  }

  function handleDeleteTransaction(transaction: Transaction) {
    setDeleteTransactionConfirm(transaction);
  }

  function confirmDeleteTransaction() {
    if (!deleteTransactionConfirm) return;
    setIsDeletingTx(true);
    router.delete(route('transaksi.destroy', deleteTransactionConfirm.id), {
      preserveScroll: true,
      onSuccess: () => {
        setDeleteTransactionConfirm(null);
        setIsDeletingTx(false);
      },
      onError: () => {
        setIsDeletingTx(false);
        toast.error('Gagal menghapus transaksi');
      },
    });
  }

  function handleEditAccount(account: Account) {
    setSelectedAccount(account);
    setOpenEditAccountModal(true);
  }

  function handleDeleteAccount(account: Account) {
    setDeleteAccountConfirm(account);
  }

  function confirmDeleteAccount() {
    if (!deleteAccountConfirm) return;
    setIsDeletingAcct(true);
    router.delete(route('accounts.destroy', deleteAccountConfirm.id), {
      preserveScroll: true,
      onSuccess: () => {
        setDeleteAccountConfirm(null);
        setIsDeletingAcct(false);
      },
      onError: () => {
        setIsDeletingAcct(false);
        toast.error('Gagal menghapus akun');
      },
    });
  }

  function handleEditCategory(category: Category) {
    setSelectedCategory(category);
    setOpenEditCategoryModal(true);
  }

  function handleDeleteCategory(category: Category) {
    setDeleteCategoryConfirm(category);
  }

  function confirmDeleteCategory() {
    if (!deleteCategoryConfirm) return;
    setIsDeletingCat(true);
    router.delete(route('categories.destroy', deleteCategoryConfirm.id), {
      preserveScroll: true,
      onSuccess: () => {
        setDeleteCategoryConfirm(null);
        setIsDeletingCat(false);
      },
      onError: () => {
        setIsDeletingCat(false);
        // Toast error handled in controller if needed, but here we can catch it
      },
    });
  }

  return (
    <AppLayout
      breadcrumbs={[
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Transaksi', href: '/transaksi' },
      ]}
    >
      <Head title="Transaksi" />

      <div className="flex flex-col gap-6 p-2 md:p-4">
       <CardContent className="md:p-4">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center px-1">
            <Heading
              title="Transaksi"
              description="Kelola akun, pantau cashflow, dan kontrol semua transaksi Anda."
            />

            <div className="flex flex-wrap items-center gap-3">
              <CreateAccountModal
                isOpen={openCreateAccountModal}
                onOpenChange={setOpenCreateAccountModal}
                accountTypes={accountTypes}
                cardColors={cardColors}
              />
              <EditAccountModal
                isOpen={openEditAccountModal}
                onOpenChange={setOpenEditAccountModal}
                accountTypes={accountTypes}
                account={selectedAccount}
                cardColors={cardColors}
              />
            </div>
          </div>

         <Tabs defaultValue="transactions" className="w-full">
  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between px-1 mb-4">
    <TabsList className="bg-muted/80 p-1 h-11 w-full md:w-auto">
      <TabsTrigger
        value="transactions"
        className="rounded-md px-4 py-2 text-sm font-medium transition-all data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm"
      >
        Riwayat Transaksi
      </TabsTrigger>
      <TabsTrigger
        value="accounts"
        className="rounded-md px-4 py-2 text-sm font-medium transition-all data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm"
      >
        Daftar Akun
      </TabsTrigger>
      <TabsTrigger
        value="categories"
        className="rounded-md px-4 py-2 text-sm font-medium transition-all data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm"
      >
        Daftar Kategori
      </TabsTrigger>
    </TabsList>

    <div className="flex items-center gap-2 self-end">
      <TabsContent value="transactions" className="m-0 border-0 p-0 shadow-none">
        <Button
          onClick={() => setOpenAddModal(true)}
          className="gap-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all h-9 px-4"
        >
          <Plus className="h-4 w-4" />
          Tambah
        </Button>
      </TabsContent>
      <TabsContent value="accounts" className="m-0 border-0 p-0 shadow-none">
        <Button
          className="gap-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all h-9 px-4"
          onClick={() => setOpenCreateAccountModal(true)}
        >
          <Plus className="h-4 w-4" />
          Tambah
        </Button>
      </TabsContent>
      <TabsContent value="categories" className="m-0 border-0 p-0 shadow-none">
        <Button
          className="gap-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all h-9 px-4"
          onClick={() => setOpenCreateCategoryModal(true)}
        >
          <Plus className="h-4 w-4" />
          Tambah
        </Button>
      </TabsContent>
    </div>
  </div>

            <TabsContent value="transactions" className="space-y-6 outline-none">
              <div className="space-y-6">
                <SummaryCards
                  incomeTotal={incomeTotal}
                  expenseTotal={expenseTotal}
                  transferTotal={transferTotal}
                  transactionCount={transferCount}
                />

                <TransactionActionsCell
                  q={q}
                  setQ={setQ}
                  range={range}
                  setRange={setRange}
                  typeFilter={typeFilter}
                  setTypeFilter={setTypeFilter}
                  accountFilter={accountFilter}
                  setAccountFilter={setAccountFilter}
                  categoryFilter={categoryFilter}
                  setCategoryFilter={setCategoryFilter}
                  accounts={accounts}
                  categories={categories}
                />

                <TransactionTable
                  pagedTxs={pagedTxs}
                  tableTxs={tableTxs}
                  page={page}
                  totalPages={totalPages}
                  setPage={setPage}
                  pageSize={pageSize}
                  setPageSize={setPageSize}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  accounts={accounts}
                  categories={categories}
                  onResetFilters={handleResetFilters}
                  onView={handleViewTransaction}
                  onEdit={handleEditTransaction}
                  onDelete={handleDeleteTransaction}
                />
              </div>
            </TabsContent>

            <TabsContent value="accounts" className="outline-none">
              <AccountCards
                accounts={accounts}
                accountTypes={accountTypes}
                onCreateAccount={() => setOpenCreateAccountModal(true)}
                onEditAccount={handleEditAccount}
                onDeleteAccount={handleDeleteAccount}
                cardColors={cardColors}
              />
            </TabsContent>

            <TabsContent value="categories" className="outline-none">
              <CategoriesTable
                categories={categories}
                onEdit={handleEditCategory}
                onDelete={handleDeleteCategory}
              />
            </TabsContent>
          </Tabs>



          <AddTransactionModal
            open={openAddModal}
            onOpenChange={setOpenAddModal}
            transactionTypeUI={transactionTypeUI}
            setTransactionTypeUI={setTransactionTypeUI}
            accounts={accounts}
            categories={categories}
            transactionTypes={transactionTypes}
          />

          <ViewTransactionModal
            open={openViewModal}
            onOpenChange={setOpenViewModal}
            transaction={selectedTransaction}
            accounts={accounts}
            categories={categories}
          />

          <EditTransactionModal
            open={openEditModal}
            onOpenChange={setOpenEditModal}
            transaction={selectedTransaction}
            accounts={accounts}
            categories={categories}
            transactionTypes={transactionTypes}
          />

          {/* Delete Confirmations */}
          <AlertDialog open={!!deleteTransactionConfirm} onOpenChange={(open) => !open && setDeleteTransactionConfirm(null)}>
            <AlertDialogContent className="sm:max-w-md">
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus data?</AlertDialogTitle>
                <AlertDialogDescription>
                  Data transaksi <strong>#{deleteTransactionConfirm?.id}</strong> akan dihapus permanen.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-4 sm:space-x-2">
                <AlertDialogCancel disabled={isDeletingTx} className="bg-card text-foreground hover:bg-muted/50 border-border">
                  Batal
                </AlertDialogCancel>
                <AlertDialogAction
                  disabled={isDeletingTx}
                  onClick={confirmDeleteTransaction}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {isDeletingTx ? 'Menghapus...' : 'Ya, Hapus'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog open={!!deleteAccountConfirm} onOpenChange={(open) => !open && setDeleteAccountConfirm(null)}>
            <AlertDialogContent className="sm:max-w-md">
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus data?</AlertDialogTitle>
                <AlertDialogDescription>
                  Data akun <strong>{deleteAccountConfirm?.account_name}</strong> akan dihapus permanen.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-4 sm:space-x-2">
                <AlertDialogCancel disabled={isDeletingAcct} className="bg-card text-foreground hover:bg-muted/50 border-border">
                  Batal
                </AlertDialogCancel>
                <AlertDialogAction
                  disabled={isDeletingAcct}
                  onClick={confirmDeleteAccount}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {isDeletingAcct ? 'Menghapus...' : 'Ya, Hapus'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog open={!!deleteCategoryConfirm} onOpenChange={(open) => !open && setDeleteCategoryConfirm(null)}>
            <AlertDialogContent className="sm:max-w-md">
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus data?</AlertDialogTitle>
                <AlertDialogDescription>
                  Data kategori <strong>{deleteCategoryConfirm?.category_name}</strong> akan dihapus permanen.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-4 sm:space-x-2">
                <AlertDialogCancel disabled={isDeletingCat} className="bg-card text-foreground hover:bg-muted/50 border-border">
                  Batal
                </AlertDialogCancel>
                <AlertDialogAction
                  disabled={isDeletingCat}
                  onClick={confirmDeleteCategory}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {isDeletingCat ? 'Menghapus...' : 'Ya, Hapus'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <CreateCategoryModal
            isOpen={openCreateCategoryModal}
            onOpenChange={setOpenCreateCategoryModal}
            accounts={accounts}
            transactionTypes={transactionTypes}
          />

          <EditCategoryModal
            isOpen={openEditCategoryModal}
            onOpenChange={setOpenEditCategoryModal}
            category={selectedCategory}
            accounts={accounts}
            transactionTypes={transactionTypes}
          />
        </CardContent>
      </div>
    </AppLayout>
  );
}
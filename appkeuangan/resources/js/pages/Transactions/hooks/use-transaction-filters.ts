import { useEffect, useMemo, useState } from 'react';
import { Category, RangeFilter, SortOption, Transaction, TxCode } from '../types';
import { filterTransactionsByRange, getCategoryNameById, sortTransactions } from '../utils';

export function useTransactionFilters(transactions: Transaction[], categories: Category[]) {
  const [q, setQ] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TxCode>('all');
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [range, setRange] = useState<RangeFilter>('thisMonth');
  const [sortBy, setSortBy] = useState<SortOption>({ column: 'transaction_date', direction: 'desc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredByRange = useMemo(() => filterTransactionsByRange(transactions, range), [transactions, range]);

  const tableTxs = useMemo(() => {
    const qq = q.trim().toLowerCase();

    const filtered = filteredByRange.filter((t) => {
      const matchQ =
        qq === '' ||
        String(t.id).toLowerCase().includes(qq) ||
        (t.description ?? '').toLowerCase().includes(qq) ||
        getCategoryNameById(categories, t.financial_category_id).toLowerCase().includes(qq);

      const matchType = typeFilter === 'all' || t.transaction_type_code === typeFilter;
      const matchAcc =
        accountFilter === 'all' ||
        String(t.financial_account_id ?? t.from_financial_account_id ?? '') === accountFilter ||
        String(t.to_financial_account_id ?? '') === accountFilter;
      const matchCat = categoryFilter === 'all' || String(t.financial_category_id ?? '') === categoryFilter;

      return matchQ && matchType && matchAcc && matchCat;
    });

    return sortTransactions(filtered, sortBy);
  }, [filteredByRange, q, typeFilter, accountFilter, categoryFilter, sortBy, categories]);

  useEffect(() => {
    setPage(1);
  }, [q, typeFilter, accountFilter, categoryFilter, range, sortBy]);

  const totalPages = Math.max(1, Math.ceil(tableTxs.length / pageSize));
  const pagedTxs = tableTxs.slice((page - 1) * pageSize, page * pageSize);

  function resetFilters() {
    setQ('');
    setTypeFilter('all');
    setAccountFilter('all');
    setCategoryFilter('all');
    setRange('thisMonth');
    setSortBy({ column: 'transaction_date', direction: 'desc' });
  }

  return {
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
  };
}
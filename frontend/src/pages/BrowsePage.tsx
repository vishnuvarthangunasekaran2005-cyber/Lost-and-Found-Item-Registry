import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Filter, Search, X } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { itemService } from '../services/itemService';
import { useDebounce } from '../hooks/useDebounce';
import { CATEGORIES, CATEGORY_LABELS } from '../utils/constants';
import { ItemCategory, ItemStatus, ItemType } from '../types';
import { ItemCard } from '../components/common/ItemCard';
import { ItemCardSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export const BrowsePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [type, setType] = useState<ItemType | ''>((searchParams.get('type') as ItemType) || '');
  const [category, setCategory] = useState<ItemCategory | ''>(
    (searchParams.get('category') as ItemCategory) || ''
  );
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [status, setStatus] = useState<ItemStatus | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(0);

  const debouncedQ = useDebounce(q, 300);
  const debouncedCity = useDebounce(city, 300);

  const { data, isLoading } = useQuery({
    queryKey: ['items', debouncedQ, type, category, debouncedCity, status, dateFrom, dateTo, sortBy, sortDir, page],
    queryFn: () =>
      itemService.searchItems({
        q: debouncedQ,
        type,
        category,
        city: debouncedCity,
        status,
        dateFrom,
        dateTo,
        sortBy,
        sortDir,
        page,
        size: 12,
      }),
  });

  const resetFilters = () => {
    setQ('');
    setType('');
    setCategory('');
    setCity('');
    setStatus('');
    setDateFrom('');
    setDateTo('');
    setSortBy('createdAt');
    setSortDir('desc');
    setPage(0);
    setSearchParams({});
  };

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#172033]">Browse Lost &amp; Found Registry</h1>
          <p className="text-sm text-slate-500 mt-1">
            Search verified reports by keyword, category, city, and incident date.
          </p>
        </div>

        {/* Filter Bar */}
        <Card className="p-5 mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Input
              label="Keyword search"
              placeholder="Item name, brand, description..."
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(0);
              }}
            />

            <Select
              label="Report Type"
              value={type}
              onChange={(e) => {
                setType(e.target.value as ItemType | '');
                setPage(0);
              }}
            >
              <option value="">All (Lost &amp; Found)</option>
              <option value="LOST">Lost Items</option>
              <option value="FOUND">Found Items</option>
            </Select>

            <Select
              label="Category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as ItemCategory | '');
                setPage(0);
              }}
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </Select>

            <Input
              label="City"
              placeholder="e.g. San Francisco"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setPage(0);
              }}
            />

            <Select
              label="Status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as ItemStatus | '');
                setPage(0);
              }}
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="MATCHED">Matched</option>
              <option value="CLAIMED">Claimed</option>
              <option value="RECOVERED">Recovered</option>
            </Select>

            <Input
              label="Date From"
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(0);
              }}
            />

            <Input
              label="Date To"
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(0);
              }}
            />

            <Select
              label="Sort By"
              value={`${sortBy}:${sortDir}`}
              onChange={(e) => {
                const [field, dir] = e.target.value.split(':');
                setSortBy(field);
                setSortDir(dir as 'asc' | 'desc');
                setPage(0);
              }}
            >
              <option value="createdAt:desc">Newest Reported</option>
              <option value="createdAt:asc">Oldest Reported</option>
              <option value="incidentDate:desc">Latest Incident Date</option>
              <option value="incidentDate:asc">Earliest Incident Date</option>
            </Select>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500 flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5" />
              {data ? `${data.totalElements} matching report(s)` : 'Searching...'}
            </span>
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <X className="h-3.5 w-3.5" />
              Reset filters
            </Button>
          </div>
        </Card>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <ItemCardSkeleton key={i} />
            ))}
          </div>
        ) : data && data.content.length > 0 ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.content.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
            <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
          </div>
        ) : (
          <EmptyState
            icon={Search}
            title="No matching items found"
            description="Try adjusting your search keywords, city, or date range."
            action={
              <Button variant="outline" onClick={resetFilters}>
                Clear all filters
              </Button>
            }
          />
        )}
      </div>
    </PublicLayout>
  );
};

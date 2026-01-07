'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useHistoryInfinite, useDeleteHistory, useHistoryItem } from '@/lib/hooks/useHistory';
import { HistoryFilter, HttpMethod, HistoryDetail } from '@/lib/types';
import HistoryItem from './HistoryItem';

interface HistoryListProps {
    onSelectHistory: (detail: HistoryDetail) => void;
    selectedId?: string | null;
}

const HTTP_METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];

export default function HistoryList({ onSelectHistory, selectedId }: HistoryListProps) {
    const [filters, setFilters] = useState<HistoryFilter>({});
    const [showFilters, setShowFilters] = useState(false);
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
    const observerRef = useRef<IntersectionObserver | null>(null);
    const loadMoreRef = useRef<HTMLDivElement>(null);

    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading,
        isError,
        error,
        refetch,
    } = useHistoryInfinite(filters);

    const deleteHistory = useDeleteHistory();
    const { data: selectedItemDetail } = useHistoryItem(selectedItemId);

    // When selected item detail loads, notify parent
    useEffect(() => {
        if (selectedItemDetail) {
            onSelectHistory(selectedItemDetail);
        }
    }, [selectedItemDetail, onSelectHistory]);

    // Infinite scroll observer
    const lastItemRef = useCallback(
        (node: HTMLDivElement | null) => {
            if (isFetchingNextPage) return;
            if (observerRef.current) observerRef.current.disconnect();

            observerRef.current = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting && hasNextPage) {
                    fetchNextPage();
                }
            });

            if (node) observerRef.current.observe(node);
        },
        [isFetchingNextPage, hasNextPage, fetchNextPage]
    );

    const handleFilterChange = (key: keyof HistoryFilter, value: string | undefined) => {
        setFilters((prev) => ({
            ...prev,
            [key]: value || undefined,
        }));
    };

    const clearFilters = () => {
        setFilters({});
    };

    const handleItemClick = (id: string) => {
        setSelectedItemId(id);
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteHistory.mutateAsync(id);
            if (selectedItemId === id) {
                setSelectedItemId(null);
            }
        } catch (err) {
            console.error('Failed to delete:', err);
        }
    };

    const allItems = data?.pages.flatMap((page) => page.items) ?? [];
    const hasActiveFilters = Object.values(filters).some(Boolean);

    return (
        <div className="flex flex-col h-full bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-slate-700 bg-slate-900/50">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        History
                    </h2>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`p-2 rounded-lg transition-colors ${showFilters || hasActiveFilters
                                ? 'bg-blue-500/20 text-blue-400'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                            }`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                        </svg>
                    </button>
                </div>

                {/* Search */}
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search by URL..."
                        value={filters.search || ''}
                        onChange={(e) => handleFilterChange('search', e.target.value)}
                        className="w-full bg-slate-900 text-white px-4 py-2 pl-10 rounded-lg border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-500 text-sm"
                    />
                    <svg
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>

                {/* Filters Panel */}
                {showFilters && (
                    <div className="mt-3 space-y-3 p-3 bg-slate-900/50 rounded-lg border border-slate-700">
                        {/* Method Filter */}
                        <div>
                            <label className="text-xs text-slate-400 mb-1 block">Method</label>
                            <select
                                value={filters.method || ''}
                                onChange={(e) => handleFilterChange('method', e.target.value as HttpMethod)}
                                className="w-full bg-slate-800 text-white px-3 py-2 rounded-lg border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            >
                                <option value="">All Methods</option>
                                {HTTP_METHODS.map((method) => (
                                    <option key={method} value={method}>
                                        {method}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Date Range */}
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="text-xs text-slate-400 mb-1 block">From</label>
                                <input
                                    type="date"
                                    value={filters.startDate || ''}
                                    onChange={(e) => handleFilterChange('startDate', e.target.value)}
                                    className="w-full bg-slate-800 text-white px-3 py-2 rounded-lg border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-slate-400 mb-1 block">To</label>
                                <input
                                    type="date"
                                    value={filters.endDate || ''}
                                    onChange={(e) => handleFilterChange('endDate', e.target.value)}
                                    className="w-full bg-slate-800 text-white px-3 py-2 rounded-lg border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                />
                            </div>
                        </div>

                        {hasActiveFilters && (
                            <button
                                onClick={clearFilters}
                                className="text-sm text-red-400 hover:text-red-300 transition-colors"
                            >
                                Clear all filters
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* History List */}
            <div className="flex-1 overflow-y-auto p-2">
                {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                        <div className="w-8 h-8 border-2 border-slate-600 rounded-full border-t-blue-500 animate-spin" />
                    </div>
                ) : isError ? (
                    <div className="text-center py-8">
                        <p className="text-red-400 mb-2">Failed to load history</p>
                        <p className="text-sm text-slate-500">{error?.message}</p>
                        <button
                            onClick={() => refetch()}
                            className="mt-2 text-blue-400 hover:text-blue-300 text-sm"
                        >
                            Try again
                        </button>
                    </div>
                ) : allItems.length === 0 ? (
                    <div className="text-center py-8">
                        <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-3">
                            <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <p className="text-slate-400">No history yet</p>
                        <p className="text-sm text-slate-500">Send a request to get started</p>
                    </div>
                ) : (
                    <div className="space-y-1">
                        {allItems.map((item, index) => {
                            const isLast = index === allItems.length - 1;
                            return (
                                <div key={item.id} ref={isLast ? lastItemRef : null}>
                                    <HistoryItem
                                        {...item}
                                        isSelected={selectedId === item.id || selectedItemId === item.id}
                                        onClick={() => handleItemClick(item.id)}
                                        onDelete={() => handleDelete(item.id)}
                                    />
                                </div>
                            );
                        })}

                        {/* Loading more indicator */}
                        {isFetchingNextPage && (
                            <div className="flex items-center justify-center py-4">
                                <div className="w-6 h-6 border-2 border-slate-600 rounded-full border-t-blue-500 animate-spin" />
                            </div>
                        )}

                        {/* Load more trigger */}
                        <div ref={loadMoreRef} className="h-1" />
                    </div>
                )}
            </div>

            {/* Stats Footer */}
            {data && (
                <div className="p-3 border-t border-slate-700 bg-slate-900/50">
                    <p className="text-xs text-slate-500 text-center">
                        {allItems.length} of {data.pages[0]?.total || 0} requests
                    </p>
                </div>
            )}
        </div>
    );
}

'use client';

import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
    PaginatedResponse,
    HistoryItemData,
    HistoryDetail,
    HistoryFilter,
    ExecuteRequestPayload,
    ExecuteRequestResponse
} from '@/lib/types';

// Fetch paginated history
async function fetchHistory(
    page: number = 1,
    limit: number = 20,
    filters: HistoryFilter = {}
): Promise<PaginatedResponse<HistoryItemData>> {
    const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
    });

    if (filters.method) params.set('method', filters.method);
    if (filters.search) params.set('search', filters.search);
    if (filters.startDate) params.set('startDate', filters.startDate);
    if (filters.endDate) params.set('endDate', filters.endDate);

    const response = await axios.get<PaginatedResponse<HistoryItemData>>(
        `/api/history?${params.toString()}`
    );
    return response.data;
}

// Infinite scroll hook for history
export function useHistoryInfinite(filters: HistoryFilter = {}, limit: number = 20) {
    return useInfiniteQuery({
        queryKey: ['history', 'infinite', filters],
        queryFn: ({ pageParam = 1 }) => fetchHistory(pageParam, limit, filters),
        getNextPageParam: (lastPage) => {
            if (lastPage.page < lastPage.pages) {
                return lastPage.page + 1;
            }
            return undefined;
        },
        initialPageParam: 1,
        staleTime: 30000, // 30 seconds
        gcTime: 5 * 60 * 1000, // 5 minutes (formerly cacheTime)
    });
}

// Regular paginated history hook
export function useHistory(page: number = 1, limit: number = 20, filters: HistoryFilter = {}) {
    return useQuery({
        queryKey: ['history', page, limit, filters],
        queryFn: () => fetchHistory(page, limit, filters),
        staleTime: 30000,
        gcTime: 5 * 60 * 1000,
    });
}

// Single history item hook
export function useHistoryItem(id: string | null) {
    return useQuery({
        queryKey: ['history', 'item', id],
        queryFn: async (): Promise<HistoryDetail> => {
            const response = await axios.get<HistoryDetail>(`/api/history/${id}`);
            return response.data;
        },
        enabled: !!id,
        staleTime: 60000, // 1 minute
        gcTime: 5 * 60 * 1000,
    });
}

// Delete history item mutation
export function useDeleteHistory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            const response = await axios.delete(`/api/history/${id}`);
            return response.data;
        },
        onSuccess: () => {
            // Invalidate all history queries
            queryClient.invalidateQueries({ queryKey: ['history'] });
        },
    });
}

// Execute request mutation
export function useExecuteRequest() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload: ExecuteRequestPayload): Promise<ExecuteRequestResponse> => {
            const response = await axios.post<ExecuteRequestResponse>('/api/request', payload);
            return response.data;
        },
        onSuccess: () => {
            // Invalidate history queries to show new entry
            queryClient.invalidateQueries({ queryKey: ['history'] });
        },
    });
}

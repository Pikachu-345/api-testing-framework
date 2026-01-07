// HTTP Method types
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

// Request form data structure
export interface RequestFormData {
    url: string;
    method: HttpMethod;
    headers: HeaderItem[];
    body: string;
}

// Header key-value pair
export interface HeaderItem {
    id: string;
    key: string;
    value: string;
    enabled: boolean;
}

// API response structure
export interface ApiResponse {
    statusCode: number;
    headers: Record<string, string>;
    body: unknown;
    responseTime: number;
    error?: string;
}

// History filter options
export interface HistoryFilter {
    method?: HttpMethod;
    startDate?: string;
    endDate?: string;
    search?: string;
}

// Paginated response wrapper
export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    pages: number;
}

// History item for display (simplified)
export interface HistoryItemData {
    id: string;
    url: string;
    method: HttpMethod;
    statusCode?: number;
    timestamp: string;
    responseTime?: number;
}

// Full history detail
export interface HistoryDetail extends HistoryItemData {
    headers?: Record<string, string>;
    body?: unknown;
    response?: unknown;
    errorMessage?: string;
}

// Execute request payload
export interface ExecuteRequestPayload {
    url: string;
    method: HttpMethod;
    headers?: Record<string, string>;
    body?: unknown;
}

// Execute request response
export interface ExecuteRequestResponse {
    success: boolean;
    historyId: string;
    statusCode?: number;
    headers?: Record<string, string>;
    body?: unknown;
    responseTime: number;
    error?: string;
}

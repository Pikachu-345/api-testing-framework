'use client';

import { HttpMethod } from '@/lib/types';

interface HistoryItemProps {
    id: string;
    url: string;
    method: HttpMethod;
    statusCode?: number;
    timestamp: string;
    responseTime?: number;
    isSelected?: boolean;
    onClick: () => void;
    onDelete: () => void;
}

const METHOD_COLORS: Record<HttpMethod, { bg: string; text: string }> = {
    GET: { bg: 'bg-emerald-500/20', text: 'text-emerald-400' },
    POST: { bg: 'bg-blue-500/20', text: 'text-blue-400' },
    PUT: { bg: 'bg-amber-500/20', text: 'text-amber-400' },
    DELETE: { bg: 'bg-red-500/20', text: 'text-red-400' },
    PATCH: { bg: 'bg-purple-500/20', text: 'text-purple-400' },
};

const STATUS_COLORS: Record<string, string> = {
    '2': 'text-emerald-400',
    '3': 'text-blue-400',
    '4': 'text-amber-400',
    '5': 'text-red-400',
};

const getStatusColor = (code?: number) => {
    if (!code) return 'text-slate-400';
    const prefix = String(code)[0];
    return STATUS_COLORS[prefix] || 'text-slate-400';
};

const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    });
};

const truncateUrl = (url: string, maxLength: number = 40) => {
    try {
        const urlObj = new URL(url);
        const path = urlObj.pathname + urlObj.search;
        const display = urlObj.host + path;
        if (display.length <= maxLength) return display;
        return display.substring(0, maxLength - 3) + '...';
    } catch {
        if (url.length <= maxLength) return url;
        return url.substring(0, maxLength - 3) + '...';
    }
};

export default function HistoryItem({
    id,
    url,
    method,
    statusCode,
    timestamp,
    responseTime,
    isSelected,
    onClick,
    onDelete,
}: HistoryItemProps) {
    const methodStyle = METHOD_COLORS[method] || METHOD_COLORS.GET;

    return (
        <div
            onClick={onClick}
            className={`group p-3 rounded-lg cursor-pointer transition-all hover:bg-slate-700/50 ${isSelected
                    ? 'bg-slate-700 border-l-2 border-blue-500'
                    : 'hover:border-l-2 hover:border-slate-500'
                }`}
        >
            <div className="flex items-center justify-between mb-2">
                <span
                    className={`text-xs font-bold px-2 py-0.5 rounded ${methodStyle.bg} ${methodStyle.text}`}
                >
                    {method}
                </span>
                <div className="flex items-center gap-2">
                    {statusCode && (
                        <span className={`text-xs font-medium ${getStatusColor(statusCode)}`}>
                            {statusCode}
                        </span>
                    )}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete();
                        }}
                        className="p-1 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                        </svg>
                    </button>
                </div>
            </div>
            <p className="text-slate-300 text-sm font-mono truncate mb-1" title={url}>
                {truncateUrl(url)}
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-500">
                <span>{formatTimestamp(timestamp)}</span>
                {responseTime && (
                    <span className="flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                        {responseTime}ms
                    </span>
                )}
            </div>
        </div>
    );
}

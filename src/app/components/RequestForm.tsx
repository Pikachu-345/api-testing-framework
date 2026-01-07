'use client';

import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import json from 'react-syntax-highlighter/dist/esm/languages/hljs/json';
import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import { RequestFormData, HeaderItem, HttpMethod, HistoryDetail } from '@/lib/types';
import { useExecuteRequest } from '@/lib/hooks/useHistory';

SyntaxHighlighter.registerLanguage('json', json);

interface RequestFormProps {
    onResponse: (response: {
        statusCode?: number;
        headers?: Record<string, string>;
        body?: unknown;
        responseTime: number;
        error?: string;
    }) => void;
    initialData?: HistoryDetail | null;
}

const HTTP_METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];

const METHOD_COLORS: Record<HttpMethod, string> = {
    GET: 'bg-emerald-500',
    POST: 'bg-blue-500',
    PUT: 'bg-amber-500',
    DELETE: 'bg-red-500',
    PATCH: 'bg-purple-500',
};

export default function RequestForm({ onResponse, initialData }: RequestFormProps) {
    const [formData, setFormData] = useState<RequestFormData>(() => ({
        url: initialData?.url || '',
        method: (initialData?.method as HttpMethod) || 'GET',
        headers: initialData?.headers
            ? Object.entries(initialData.headers).map(([key, value]) => ({
                id: uuidv4(),
                key,
                value,
                enabled: true,
            }))
            : [{ id: uuidv4(), key: '', value: '', enabled: true }],
        body: initialData?.body ? JSON.stringify(initialData.body, null, 2) : '',
    }));

    const [activeTab, setActiveTab] = useState<'headers' | 'body'>('headers');
    const executeRequest = useExecuteRequest();

    // Update form when initialData changes
    const loadFromHistory = useCallback((data: HistoryDetail) => {
        setFormData({
            url: data.url,
            method: data.method,
            headers: data.headers
                ? Object.entries(data.headers).map(([key, value]) => ({
                    id: uuidv4(),
                    key,
                    value,
                    enabled: true,
                }))
                : [{ id: uuidv4(), key: '', value: '', enabled: true }],
            body: data.body ? JSON.stringify(data.body, null, 2) : '',
        });
    }, []);

    // Expose loadFromHistory
    if (initialData && formData.url !== initialData.url) {
        loadFromHistory(initialData);
    }

    const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData((prev) => ({ ...prev, url: e.target.value }));
    };

    const handleMethodChange = (method: HttpMethod) => {
        setFormData((prev) => ({ ...prev, method }));
    };

    const handleHeaderChange = (id: string, field: 'key' | 'value', value: string) => {
        setFormData((prev) => ({
            ...prev,
            headers: prev.headers.map((h) =>
                h.id === id ? { ...h, [field]: value } : h
            ),
        }));
    };

    const handleHeaderToggle = (id: string) => {
        setFormData((prev) => ({
            ...prev,
            headers: prev.headers.map((h) =>
                h.id === id ? { ...h, enabled: !h.enabled } : h
            ),
        }));
    };

    const addHeader = () => {
        setFormData((prev) => ({
            ...prev,
            headers: [...prev.headers, { id: uuidv4(), key: '', value: '', enabled: true }],
        }));
    };

    const removeHeader = (id: string) => {
        setFormData((prev) => ({
            ...prev,
            headers: prev.headers.filter((h) => h.id !== id),
        }));
    };

    const handleBodyChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setFormData((prev) => ({ ...prev, body: e.target.value }));
    };

    const formatBody = () => {
        try {
            const parsed = JSON.parse(formData.body);
            setFormData((prev) => ({
                ...prev,
                body: JSON.stringify(parsed, null, 2),
            }));
        } catch {
            // Invalid JSON, don't format
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Build headers object from enabled headers
        const headers: Record<string, string> = {};
        formData.headers
            .filter((h) => h.enabled && h.key.trim())
            .forEach((h) => {
                headers[h.key.trim()] = h.value;
            });

        // Parse body if present
        let body: unknown = undefined;
        if (formData.body.trim() && ['POST', 'PUT', 'PATCH'].includes(formData.method)) {
            try {
                body = JSON.parse(formData.body);
            } catch {
                onResponse({
                    responseTime: 0,
                    error: 'Invalid JSON in request body',
                });
                return;
            }
        }

        try {
            const result = await executeRequest.mutateAsync({
                url: formData.url,
                method: formData.method,
                headers: Object.keys(headers).length > 0 ? headers : undefined,
                body,
            });

            onResponse({
                statusCode: result.statusCode,
                headers: result.headers,
                body: result.body,
                responseTime: result.responseTime,
                error: result.error,
            });
        } catch (error) {
            onResponse({
                responseTime: 0,
                error: error instanceof Error ? error.message : 'Request failed',
            });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-slate-800 rounded-xl p-6 shadow-2xl border border-slate-700">
            {/* URL Bar */}
            <div className="flex gap-2 mb-6">
                {/* Method Dropdown */}
                <div className="relative">
                    <select
                        value={formData.method}
                        onChange={(e) => handleMethodChange(e.target.value as HttpMethod)}
                        className={`${METHOD_COLORS[formData.method]} text-white font-bold px-4 py-3 rounded-lg appearance-none cursor-pointer pr-8 focus:outline-none focus:ring-2 focus:ring-white/30 transition-colors`}
                    >
                        {HTTP_METHODS.map((method) => (
                            <option key={method} value={method} className="bg-slate-800">
                                {method}
                            </option>
                        ))}
                    </select>
                    <div className="absolute inset-y-0 right-2 flex items-center pointer-events-none">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </div>

                {/* URL Input */}
                <input
                    type="text"
                    value={formData.url}
                    onChange={handleUrlChange}
                    placeholder="Enter request URL"
                    className="flex-1 bg-slate-900 text-white px-4 py-3 rounded-lg border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-slate-400 transition-all"
                />

                {/* Send Button */}
                <button
                    type="submit"
                    disabled={executeRequest.isPending || !formData.url.trim()}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold px-8 py-3 rounded-lg hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
                >
                    {executeRequest.isPending ? (
                        <>
                            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Sending...
                        </>
                    ) : (
                        <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                            Send
                        </>
                    )}
                </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-600 mb-4">
                <button
                    type="button"
                    onClick={() => setActiveTab('headers')}
                    className={`px-6 py-3 font-medium transition-colors relative ${activeTab === 'headers'
                            ? 'text-blue-400'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                >
                    Headers
                    {formData.headers.filter((h) => h.enabled && h.key.trim()).length > 0 && (
                        <span className="ml-2 bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full">
                            {formData.headers.filter((h) => h.enabled && h.key.trim()).length}
                        </span>
                    )}
                    {activeTab === 'headers' && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
                    )}
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('body')}
                    className={`px-6 py-3 font-medium transition-colors relative ${activeTab === 'body'
                            ? 'text-blue-400'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                >
                    Body
                    {activeTab === 'body' && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
                    )}
                </button>
            </div>

            {/* Tab Content */}
            <div className="min-h-[200px]">
                {activeTab === 'headers' && (
                    <div className="space-y-3">
                        {formData.headers.map((header, index) => (
                            <div key={header.id} className="flex gap-2 items-center group">
                                <input
                                    type="checkbox"
                                    checked={header.enabled}
                                    onChange={() => handleHeaderToggle(header.id)}
                                    className="w-4 h-4 rounded bg-slate-700 border-slate-500 text-blue-500 focus:ring-blue-500 focus:ring-offset-slate-800"
                                />
                                <input
                                    type="text"
                                    value={header.key}
                                    onChange={(e) => handleHeaderChange(header.id, 'key', e.target.value)}
                                    placeholder="Header name"
                                    className="flex-1 bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-500 text-sm"
                                />
                                <input
                                    type="text"
                                    value={header.value}
                                    onChange={(e) => handleHeaderChange(header.id, 'value', e.target.value)}
                                    placeholder="Value"
                                    className="flex-1 bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-500 text-sm"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeHeader(header.id)}
                                    className="p-2 text-slate-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={addHeader}
                            className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add Header
                        </button>
                    </div>
                )}

                {activeTab === 'body' && (
                    <div className="relative">
                        <div className="flex justify-end mb-2">
                            <button
                                type="button"
                                onClick={formatBody}
                                className="text-sm text-slate-400 hover:text-blue-400 transition-colors"
                            >
                                Format JSON
                            </button>
                        </div>
                        <textarea
                            value={formData.body}
                            onChange={handleBodyChange}
                            placeholder='{"key": "value"}'
                            rows={10}
                            className="w-full bg-slate-900 text-white px-4 py-3 rounded-lg border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-500 font-mono text-sm resize-none"
                        />
                    </div>
                )}
            </div>
        </form>
    );
}

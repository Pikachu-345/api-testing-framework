'use client';

import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import json from 'react-syntax-highlighter/dist/esm/languages/hljs/json';
import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import { useState } from 'react';

SyntaxHighlighter.registerLanguage('json', json);

interface ResponseDisplayProps {
    statusCode?: number;
    headers?: Record<string, string>;
    body?: unknown;
    responseTime: number;
    error?: string;
    isLoading?: boolean;
}

const STATUS_COLORS: Record<string, string> = {
    '2': 'bg-emerald-500 text-white',
    '3': 'bg-blue-500 text-white',
    '4': 'bg-amber-500 text-white',
    '5': 'bg-red-500 text-white',
};

const getStatusColor = (code: number) => {
    const prefix = String(code)[0];
    return STATUS_COLORS[prefix] || 'bg-slate-500 text-white';
};

const getStatusText = (code: number) => {
    const statusTexts: Record<number, string> = {
        200: 'OK',
        201: 'Created',
        204: 'No Content',
        301: 'Moved Permanently',
        302: 'Found',
        304: 'Not Modified',
        400: 'Bad Request',
        401: 'Unauthorized',
        403: 'Forbidden',
        404: 'Not Found',
        405: 'Method Not Allowed',
        409: 'Conflict',
        422: 'Unprocessable Entity',
        429: 'Too Many Requests',
        500: 'Internal Server Error',
        502: 'Bad Gateway',
        503: 'Service Unavailable',
        504: 'Gateway Timeout',
    };
    return statusTexts[code] || '';
};

export default function ResponseDisplay({
    statusCode,
    headers,
    body,
    responseTime,
    error,
    isLoading,
}: ResponseDisplayProps) {
    const [activeTab, setActiveTab] = useState<'body' | 'headers'>('body');
    const [showRaw, setShowRaw] = useState(false);

    if (isLoading) {
        return (
            <div className="bg-slate-800 rounded-xl p-8 shadow-2xl border border-slate-700 flex items-center justify-center min-h-[300px]">
                <div className="flex flex-col items-center gap-4">
                    <div className="relative">
                        <div className="w-16 h-16 border-4 border-slate-600 rounded-full" />
                        <div className="absolute top-0 w-16 h-16 border-4 border-blue-500 rounded-full border-t-transparent animate-spin" />
                    </div>
                    <p className="text-slate-400 font-medium">Sending request...</p>
                </div>
            </div>
        );
    }

    if (error && !statusCode) {
        return (
            <div className="bg-slate-800 rounded-xl p-6 shadow-2xl border border-red-500/50">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-red-400 font-bold text-lg">Request Failed</h3>
                        <p className="text-slate-400 text-sm">{responseTime}ms</p>
                    </div>
                </div>
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                    <p className="text-red-300 font-mono text-sm">{error}</p>
                </div>
            </div>
        );
    }

    if (!statusCode && !body) {
        return (
            <div className="bg-slate-800 rounded-xl p-8 shadow-2xl border border-slate-700 flex items-center justify-center min-h-[300px]">
                <div className="text-center">
                    <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                    </div>
                    <p className="text-slate-400 font-medium">Send a request to see the response</p>
                </div>
            </div>
        );
    }

    const bodyString = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
    const isJson = typeof body === 'object' && body !== null;

    return (
        <div className="bg-slate-800 rounded-xl shadow-2xl border border-slate-700 overflow-hidden">
            {/* Status Bar */}
            <div className="flex items-center justify-between px-6 py-4 bg-slate-900/50 border-b border-slate-700">
                <div className="flex items-center gap-4">
                    {statusCode && (
                        <span className={`px-3 py-1.5 rounded-lg font-bold ${getStatusColor(statusCode)}`}>
                            {statusCode} {getStatusText(statusCode)}
                        </span>
                    )}
                    <span className="text-slate-400 text-sm flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {responseTime}ms
                    </span>
                    {bodyString && (
                        <span className="text-slate-400 text-sm">
                            {(bodyString.length / 1024).toFixed(2)} KB
                        </span>
                    )}
                </div>
                {error && (
                    <span className="text-amber-400 text-sm flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        {error}
                    </span>
                )}
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-700 px-4">
                <button
                    onClick={() => setActiveTab('body')}
                    className={`px-4 py-3 font-medium transition-colors relative ${activeTab === 'body'
                            ? 'text-blue-400'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                >
                    Body
                    {activeTab === 'body' && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
                    )}
                </button>
                <button
                    onClick={() => setActiveTab('headers')}
                    className={`px-4 py-3 font-medium transition-colors relative ${activeTab === 'headers'
                            ? 'text-blue-400'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                >
                    Headers
                    {headers && Object.keys(headers).length > 0 && (
                        <span className="ml-2 bg-slate-600 text-slate-200 text-xs px-2 py-0.5 rounded-full">
                            {Object.keys(headers).length}
                        </span>
                    )}
                    {activeTab === 'headers' && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
                    )}
                </button>

                {/* Toggle for body tab */}
                {activeTab === 'body' && isJson && (
                    <div className="ml-auto flex items-center">
                        <button
                            onClick={() => setShowRaw(!showRaw)}
                            className="text-sm text-slate-400 hover:text-blue-400 transition-colors"
                        >
                            {showRaw ? 'Pretty' : 'Raw'}
                        </button>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-4 max-h-[500px] overflow-auto">
                {activeTab === 'body' && (
                    <>
                        {isJson && !showRaw ? (
                            <SyntaxHighlighter
                                language="json"
                                style={atomOneDark}
                                customStyle={{
                                    background: 'transparent',
                                    padding: 0,
                                    margin: 0,
                                    fontSize: '14px',
                                }}
                            >
                                {bodyString || ''}
                            </SyntaxHighlighter>
                        ) : (
                            <pre className="text-slate-200 font-mono text-sm whitespace-pre-wrap break-words">
                                {bodyString || 'No response body'}
                            </pre>
                        )}
                    </>
                )}

                {activeTab === 'headers' && (
                    <div className="space-y-2">
                        {headers && Object.entries(headers).length > 0 ? (
                            Object.entries(headers).map(([key, value]) => (
                                <div
                                    key={key}
                                    className="flex items-start gap-4 py-2 border-b border-slate-700/50 last:border-0"
                                >
                                    <span className="text-blue-400 font-mono text-sm min-w-[200px] font-medium">
                                        {key}
                                    </span>
                                    <span className="text-slate-300 font-mono text-sm break-all">
                                        {value}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="text-slate-400 text-center py-4">No headers</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

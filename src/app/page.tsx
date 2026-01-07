'use client';

import { useState, useCallback } from 'react';
import RequestForm from './components/RequestForm';
import ResponseDisplay from './components/ResponseDisplay';
import HistoryList from './components/HistoryList';
import { HistoryDetail } from '@/lib/types';

interface ResponseState {
  statusCode?: number;
  headers?: Record<string, string>;
  body?: unknown;
  responseTime: number;
  error?: string;
}

export default function Home() {
  const [response, setResponse] = useState<ResponseState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState<HistoryDetail | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleResponse = useCallback((newResponse: ResponseState) => {
    setIsLoading(false);
    setResponse(newResponse);
  }, []);

  const handleHistorySelect = useCallback((detail: HistoryDetail) => {
    setSelectedHistory(detail);
    // Also load the response from history
    setResponse({
      statusCode: detail.statusCode,
      body: detail.response,
      responseTime: detail.responseTime || 0,
      errorMessage: detail.errorMessage,
    } as ResponseState);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">API Tester</h1>
                <p className="text-xs text-slate-400">REST API Client</p>
              </div>
            </div>

            {/* Mobile sidebar toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 text-slate-400 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="flex gap-6 relative">
          {/* Sidebar - History */}
          <aside
            className={`
              ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
              fixed lg:relative left-0 top-0 lg:top-auto w-80 h-screen lg:h-[calc(100vh-140px)]
              bg-slate-900 lg:bg-transparent z-40 lg:z-0
              transition-transform duration-300 ease-in-out
              pt-20 lg:pt-0 px-4 lg:px-0
            `}
          >
            <div className="h-full">
              <HistoryList
                onSelectHistory={handleHistorySelect}
                selectedId={selectedHistory?.id}
              />
            </div>
          </aside>

          {/* Overlay for mobile */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black/50 z-30 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          {/* Main Content Area */}
          <div className="flex-1 space-y-6 w-full lg:w-auto">
            {/* Request Form */}
            <section>
              <RequestForm
                onResponse={(res) => {
                  setIsLoading(true);
                  // Small delay to show loading state
                  setTimeout(() => handleResponse(res), 100);
                }}
                initialData={selectedHistory}
              />
            </section>

            {/* Response Display */}
            <section>
              <ResponseDisplay
                statusCode={response?.statusCode}
                headers={response?.headers}
                body={response?.body}
                responseTime={response?.responseTime || 0}
                error={response?.error}
                isLoading={isLoading}
              />
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700/50 py-4 mt-8">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm text-slate-500">
            API Tester • Built with Next.js, MikroORM, and Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}

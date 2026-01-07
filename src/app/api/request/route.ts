import { NextRequest, NextResponse } from 'next/server';
import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { getEntityManager } from '@/lib/db';
import { RequestHistory } from '@/entities/RequestHistory.entity';
import { ExecuteRequestPayload, ExecuteRequestResponse, HttpMethod } from '@/lib/types';

export async function POST(request: NextRequest) {
    const startTime = performance.now();

    try {
        const payload: ExecuteRequestPayload = await request.json();

        // Validate required fields
        if (!payload.url || !payload.method) {
            return NextResponse.json(
                { error: 'URL and method are required' },
                { status: 400 }
            );
        }

        // Validate URL format
        try {
            new URL(payload.url);
        } catch {
            return NextResponse.json(
                { error: 'Invalid URL format' },
                { status: 400 }
            );
        }

        // Validate HTTP method
        const validMethods: HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
        if (!validMethods.includes(payload.method)) {
            return NextResponse.json(
                { error: 'Invalid HTTP method' },
                { status: 400 }
            );
        }

        // Prepare axios request config
        const axiosConfig: AxiosRequestConfig = {
            url: payload.url,
            method: payload.method,
            headers: payload.headers || {},
            timeout: 30000, // 30 second timeout
            validateStatus: () => true, // Accept all status codes
        };

        // Add body for methods that support it
        if (['POST', 'PUT', 'PATCH'].includes(payload.method) && payload.body) {
            axiosConfig.data = payload.body;
            // Set Content-Type if not provided
            if (!axiosConfig.headers?.['Content-Type']) {
                axiosConfig.headers = {
                    ...axiosConfig.headers,
                    'Content-Type': 'application/json',
                };
            }
        }

        // Execute the HTTP request
        const requestStartTime = performance.now();
        let responseData: ExecuteRequestResponse;

        try {
            const axiosResponse = await axios(axiosConfig);
            const responseTime = performance.now() - requestStartTime;

            // Convert headers to plain object
            const responseHeaders: Record<string, string> = {};
            Object.entries(axiosResponse.headers).forEach(([key, value]) => {
                if (typeof value === 'string') {
                    responseHeaders[key] = value;
                } else if (Array.isArray(value)) {
                    responseHeaders[key] = value.join(', ');
                }
            });

            // Get entity manager and save to database
            const em = await getEntityManager();

            const historyEntry = new RequestHistory();
            historyEntry.url = payload.url;
            historyEntry.method = payload.method;
            historyEntry.headers = payload.headers;
            historyEntry.body = payload.body;
            historyEntry.response = axiosResponse.data;
            historyEntry.statusCode = axiosResponse.status;
            historyEntry.responseTime = Math.round(responseTime);
            historyEntry.timestamp = new Date();

            await em.persistAndFlush(historyEntry);

            responseData = {
                success: true,
                historyId: historyEntry.id,
                statusCode: axiosResponse.status,
                headers: responseHeaders,
                body: axiosResponse.data,
                responseTime: Math.round(responseTime),
            };

        } catch (error) {
            const responseTime = performance.now() - requestStartTime;
            const axiosError = error as AxiosError;

            // Save failed request to database
            const em = await getEntityManager();

            const historyEntry = new RequestHistory();
            historyEntry.url = payload.url;
            historyEntry.method = payload.method;
            historyEntry.headers = payload.headers;
            historyEntry.body = payload.body;
            historyEntry.responseTime = Math.round(responseTime);
            historyEntry.timestamp = new Date();
            historyEntry.errorMessage = axiosError.message || 'Request failed';

            if (axiosError.response) {
                historyEntry.statusCode = axiosError.response.status;
                historyEntry.response = axiosError.response.data;
            }

            await em.persistAndFlush(historyEntry);

            responseData = {
                success: false,
                historyId: historyEntry.id,
                statusCode: axiosError.response?.status,
                body: axiosError.response?.data,
                responseTime: Math.round(responseTime),
                error: axiosError.message || 'Request failed',
            };
        }

        return NextResponse.json(responseData);

    } catch (error) {
        console.error('Request execution error:', error);
        const responseTime = performance.now() - startTime;

        return NextResponse.json(
            {
                success: false,
                historyId: '',
                responseTime: Math.round(responseTime),
                error: error instanceof Error ? error.message : 'Internal server error',
            } as ExecuteRequestResponse,
            { status: 500 }
        );
    }
}

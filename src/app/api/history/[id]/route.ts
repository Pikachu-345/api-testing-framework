import { NextRequest, NextResponse } from 'next/server';
import { getEntityManager } from '@/lib/db';
import { RequestHistory } from '@/entities/RequestHistory.entity';
import { HistoryDetail, HttpMethod } from '@/lib/types';

type RouteParams = { params: Promise<{ id: string }> };

// GET /api/history/:id - Get single history item
export async function GET(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        const { id } = await params;

        if (!id) {
            return NextResponse.json(
                { error: 'History ID is required' },
                { status: 400 }
            );
        }

        const em = await getEntityManager();
        const historyItem = await em.findOne(RequestHistory, { id });

        if (!historyItem) {
            return NextResponse.json(
                { error: 'History item not found' },
                { status: 404 }
            );
        }

        const response: HistoryDetail = {
            id: historyItem.id,
            url: historyItem.url,
            method: historyItem.method as HttpMethod,
            statusCode: historyItem.statusCode,
            timestamp: historyItem.timestamp.toISOString(),
            responseTime: historyItem.responseTime,
            headers: historyItem.headers,
            body: historyItem.body,
            response: historyItem.response,
            errorMessage: historyItem.errorMessage,
        };

        return NextResponse.json(response);

    } catch (error) {
        console.error('History item fetch error:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to fetch history item' },
            { status: 500 }
        );
    }
}

// DELETE /api/history/:id - Delete history item
export async function DELETE(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        const { id } = await params;

        if (!id) {
            return NextResponse.json(
                { error: 'History ID is required' },
                { status: 400 }
            );
        }

        const em = await getEntityManager();
        const historyItem = await em.findOne(RequestHistory, { id });

        if (!historyItem) {
            return NextResponse.json(
                { error: 'History item not found' },
                { status: 404 }
            );
        }

        await em.removeAndFlush(historyItem);

        return NextResponse.json({ success: true, id });

    } catch (error) {
        console.error('History item delete error:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to delete history item' },
            { status: 500 }
        );
    }
}

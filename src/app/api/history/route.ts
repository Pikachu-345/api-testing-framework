import { NextRequest, NextResponse } from 'next/server';
import { getEntityManager } from '@/lib/db';
import { RequestHistory } from '@/entities/RequestHistory.entity';
import { PaginatedResponse, HistoryItemData, HttpMethod } from '@/lib/types';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;

        // Parse pagination params
        const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
        const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
        const offset = (page - 1) * limit;

        // Parse filter params
        const method = searchParams.get('method') as HttpMethod | null;
        const search = searchParams.get('search') || '';
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        // Get entity manager
        const em = await getEntityManager();

        // Build query with filters
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where: any = {};

        if (method) {
            where.method = method;
        }

        if (search) {
            where.url = { $like: `%${search}%` };
        }

        if (startDate || endDate) {
            where.timestamp = {};
            if (startDate) {
                where.timestamp.$gte = new Date(startDate);
            }
            if (endDate) {
                where.timestamp.$lte = new Date(endDate);
            }
        }

        // Fetch paginated results
        const [items, total] = await em.findAndCount(
            RequestHistory,
            where,
            {
                orderBy: { timestamp: 'DESC' },
                limit,
                offset,
                fields: ['id', 'url', 'method', 'statusCode', 'timestamp', 'responseTime'],
            }
        );

        // Map to response format
        const historyItems: HistoryItemData[] = items.map((item) => ({
            id: item.id,
            url: item.url,
            method: item.method as HttpMethod,
            statusCode: item.statusCode,
            timestamp: item.timestamp.toISOString(),
            responseTime: item.responseTime,
        }));

        const response: PaginatedResponse<HistoryItemData> = {
            items: historyItems,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit),
        };

        return NextResponse.json(response);

    } catch (error) {
        console.error('History fetch error:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to fetch history' },
            { status: 500 }
        );
    }
}

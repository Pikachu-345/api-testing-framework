# API Tester - REST API Client

A powerful REST API client application similar to Postman, built with Next.js 14+, TypeScript, MikroORM, PostgreSQL, and Tailwind CSS.

![API Tester](https://via.placeholder.com/800x400?text=API+Tester+Screenshot)

## Features

- 🚀 **Send API Requests**: Support for GET, POST, PUT, DELETE, and PATCH methods
- 📝 **Request Builder**: URL input, headers management, and JSON body editor with syntax highlighting
- 📊 **Response Display**: Status codes with color coding, response headers, formatted JSON body, and response time
- 📜 **Request History**: Automatically saves all requests to PostgreSQL database
- 🔍 **Search & Filter**: Filter history by method, date range, or search by URL
- ♾️ **Infinite Scroll**: Lazy loading with React Query for optimal performance
- 🎨 **Modern UI**: Dark theme with smooth animations and responsive design
- ⚡ **Caching**: React Query caching for frequently accessed history

## Tech Stack

- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **Database**: PostgreSQL with MikroORM
- **Styling**: Tailwind CSS
- **State Management**: React Query (TanStack Query)
- **HTTP Client**: Axios

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
cd api-test-framework
npm install
```

### 2. Configure Database

Create a PostgreSQL database:

```sql
CREATE DATABASE api_client;
```

Copy the environment example and configure your database connection:

```bash
# Create .env.local file with your database credentials
echo "DATABASE_URL=postgresql://postgres:postgres@localhost:5432/api_client" > .env.local
```

### 3. Run Database Migrations

```bash
# Create initial migration
npm run migration:create --initial

# Apply migrations
npm run migration:up
```

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
d:/projects/api_test/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── request/
│   │   │   │   └── route.ts          # Execute HTTP requests
│   │   │   └── history/
│   │   │       ├── route.ts          # Paginated history list
│   │   │       └── [id]/
│   │   │           └── route.ts      # Single history item CRUD
│   │   ├── components/
│   │   │   ├── RequestForm.tsx       # Request builder UI
│   │   │   ├── ResponseDisplay.tsx   # Response viewer
│   │   │   ├── HistoryList.tsx       # History sidebar
│   │   │   └── HistoryItem.tsx       # Single history entry
│   │   ├── providers.tsx             # React Query provider
│   │   ├── layout.tsx                # Root layout
│   │   ├── page.tsx                  # Main page
│   │   └── globals.css               # Global styles
│   ├── entities/
│   │   └── RequestHistory.entity.ts  # MikroORM entity
│   ├── lib/
│   │   ├── db/
│   │   │   └── index.ts              # Database connection
│   │   ├── hooks/
│   │   │   └── useHistory.ts         # React Query hooks
│   │   └── types.ts                  # TypeScript types
│   └── migrations/                   # Database migrations
├── mikro-orm.config.ts               # MikroORM configuration
├── package.json
├── tsconfig.json
└── README.md
```

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/request` | Execute an HTTP request and save to history |
| GET | `/api/history` | Fetch paginated history with filters |
| GET | `/api/history/:id` | Get single history item details |
| DELETE | `/api/history/:id` | Delete a history item |

### Query Parameters for `/api/history`

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 50)
- `method` - Filter by HTTP method (GET, POST, PUT, DELETE, PATCH)
- `search` - Search by URL
- `startDate` - Filter from date (ISO format)
- `endDate` - Filter to date (ISO format)

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run migration:create  # Create new migration
npm run migration:up      # Apply pending migrations
npm run migration:down    # Rollback last migration
```

## Usage

1. **Send a Request**:
   - Enter the API URL in the input field
   - Select the HTTP method (GET, POST, PUT, DELETE, PATCH)
   - Add headers if needed (key-value pairs)
   - Add request body for POST/PUT/PATCH requests (JSON format)
   - Click "Send" to execute the request

2. **View Response**:
   - Status code with color coding (green=2xx, blue=3xx, yellow=4xx, red=5xx)
   - Response headers in a collapsible section
   - Formatted JSON body with syntax highlighting
   - Response time in milliseconds

3. **Browse History**:
   - All requests are automatically saved
   - Use filters to find specific requests
   - Click on a history item to load it into the form
   - Delete unwanted history entries

## License

MIT

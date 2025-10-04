# Finassi - Personal Finance Assistant

A modern, full-stack personal finance tracking application built with Next.js 15, TypeScript, and Tailwind CSS.


## 🌟 Features

- ✅ **Authentication**: Secure multi-provider authentication with Clerk (email/password, Google, GitHub, etc.)
- ✅ **Transaction Management**: Complete CRUD operations for income and expense entries with intuitive forms
- ✅ **Smart Category System**: Organize transactions with customizable categories and pre-defined templates
- ✅ **Advanced Data Visualization**: Interactive charts and graphs for spending pattern analysis
- ✅ **Intelligent Filtering**: Filter transactions by date ranges, categories, and custom time periods
- ✅ **AI Receipt Processing**: Upload and automatically extract transaction data from receipt images/PDFs using Google Gemini AI
- ✅ **Real-time Analytics**: Summary cards with income, expenses, and net balance calculations
- ✅ **Responsive Design**: Fully responsive UI that works seamlessly across desktop, tablet, and mobile devices

## 🚀 Tech Stack

### Frontend

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui & Radix UI** - High-quality accessible UI components
- **Recharts** - Interactive data visualization library

### Backend

- **Next.js API Routes** - Serverless API endpoints
- **Prisma ORM** - Type-safe database client
- **PostgreSQL** - Robust relational database

### Authentication & Services

- **Clerk** - Complete authentication solution
- **Google Gemini AI** - AI-powered receipt text extraction
- **Vercel** - Deployment and hosting platform

### ✅ 1. Create Income/Expense Entries

- **Complete CRUD Operations**: Create, read, update, and delete transactions
- **Intuitive Forms**: User-friendly transaction forms with validation
- **Category Integration**: Assign categories to organize transactions
- **Type Management**: Separate handling for income and expense entries
- **Real-time Updates**: Immediate UI updates after transaction operations

### ✅ 2. List Transactions by Time Range

- **Flexible Filtering**: Multiple predefined time ranges (7 days, 30 days, 90 days, 1 year)
- **Custom Date Ranges**: User-defined start and end date selection
- **Pagination**: Efficient handling of large transaction lists
- **Search & Sort**: Transaction search and sorting capabilities
- **Export Options**: Data export functionality for external analysis

### ✅ 3. Data Visualization

- **Trend Charts**: Line charts showing income vs expenses over time
- **Category Pie Charts**: Visual breakdown of spending by category
- **Spending Analytics**: Bar charts for top spending categories
- **Summary Cards**: Key financial metrics at a glance
- **Interactive Elements**: Hover tooltips and responsive chart interactions

### ✅ 4. Receipt Processing (Bonus Feature)

- **AI-Powered OCR**: Google Gemini AI integration for text extraction
- **Multi-Format Support**: Process images (JPEG, PNG, WebP) and PDF receipts
- **Smart Data Extraction**: Automatically extract amount, date, description, and suggest categories
- **Validation & Error Handling**: Comprehensive file validation and user feedback
- **Seamless Integration**: One-click receipt scanning within transaction forms

### ✅ 5. Separate APIs

- **RESTful Architecture**: Clean separation between frontend and backend
- **Modular API Design**: Organized endpoints for different functionalities
- **Authentication Middleware**: Secure API access with user authentication
- **Error Handling**: Consistent error responses and status codes
- **Type Safety**: Full TypeScript coverage for API contracts

### ✅ 6. Database Persistence

- **PostgreSQL Database**: Robust and scalable data storage
- **Prisma ORM**: Type-safe database operations with migrations
- **Relational Design**: Proper relationships between users, transactions, and categories
- **Data Integrity**: Database constraints and validation rules
- **Performance Optimization**: Efficient queries and indexing

## 📁 Project Structure

```
finassi/
├── prisma/
│   └── schema.prisma           # Database schema and models
├── public/
│   └── finassi-icon.svg       # Application assets
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── api/              # API routes
│   │   │   ├── categories/   # Category management
│   │   │   ├── receipt/      # Receipt processing
│   │   │   ├── summary/      # Analytics summary
│   │   │   └── transactions/ # Transaction CRUD
│   │   ├── analytics/        # Analytics dashboard
│   │   ├── globals.css       # Global styles
│   │   ├── layout.tsx        # Root layout
│   │   └── page.tsx          # Home dashboard
│   ├── components/           # Reusable UI components
│   │   ├── analytics/        # Analytics-specific components
│   │   ├── form/            # Form components
│   │   ├── transaction/     # Transaction components
│   │   └── ui/              # Base UI components
│   ├── constants/           # Application constants
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Utility libraries
│   ├── services/            # Business logic services
│   ├── types/               # TypeScript type definitions
│   └── utils/               # Helper utilities
├── package.json
├── next.config.ts
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites

Before running this application, ensure you have:

- **Node.js 18+** installed on your system
- **PostgreSQL database** (local installation or cloud service like Vercel Postgres)
- **Clerk account** for authentication setup
- **Google Cloud account** with Gemini API access (optional, for receipt processing)

### Step-by-Step Installation

1. **Clone the Repository**

   ```bash
   git clone https://github.com/krchx/finassi.git
   cd finassi
   ```

2. **Install Dependencies**

   ```bash
   npm install
   ```

3. **Environment Configuration**

   Create a `.env.local` file in the root directory with the following variables:

   ```env
   # Database Configuration
   DATABASE_URL="postgresql://username:password@localhost:5432/finassi"

   # Clerk Authentication (Required)
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key
   CLERK_SECRET_KEY=sk_test_your_secret_key

   # Google Gemini AI (Optional - for receipt processing)
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Database Setup**

   Generate Prisma client and create database tables:

   ```bash
   npx prisma generate
   npx prisma db push
   ```

   Optional: Seed the database with default categories:

   ```bash
   # The app automatically creates default categories on first user signup
   ```

5. **Run Development Server**

   ```bash
   npm run dev
   ```

6. **Access the Application**

   Open [http://localhost:3000](http://localhost:3000) in your browser

### Production Deployment

For production deployment on Vercel:

1. **Connect Repository**: Link your GitHub repository to Vercel
2. **Environment Variables**: Add all environment variables in Vercel dashboard
3. **Database**: Use Vercel Postgres or your preferred PostgreSQL provider
4. **Deploy**: Vercel automatically deploys on git push

## 📊 Key Features Walkthrough

### Dashboard

- **Financial Overview**: Quick summary of income, expenses, and net balance
- **Recent Transactions**: Latest transaction entries with quick actions
- **Visual Indicators**: Color-coded transaction types and status indicators

### Transaction Management

- **Smart Forms**: Intelligent form validation
- **Category Auto-suggestion**: AI-powered category recommendations
- **Receipt Integration**: One-click receipt scanning for automatic data entry

### Analytics Dashboard

- **Comprehensive Charts**: Multiple visualization types for different insights
- **Time-based Analysis**: Trend analysis across various time periods
- **Category Breakdown**: Detailed spending analysis by category

### Receipt Processing

- **AI-Powered Extraction**: Advanced OCR using Google Gemini AI
- **Multi-format Support**: Images (JPEG, PNG, WebP) and PDF documents
- **Smart Validation**: Automatic data validation and error correction

## 🔧 Configuration Options

### Database Configuration

```typescript
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### Authentication Setup

```typescript
// Clerk configuration in src/app/layout.tsx
import { ClerkProvider } from "@clerk/nextjs";
```

### AI Service Configuration

```typescript
// src/constants/index.ts
export const AI_CONSTANTS = {
  GEMINI_MODEL: "gemini-1.5-flash",
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  SUPPORTED_FORMATS: ["image/*", "application/pdf"],
};
```

## 🧪 Available Scripts

```bash
# Development
npm run dev          # Start development server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint

# Database
npx prisma generate  # Generate Prisma client
npx prisma db push   # Push schema changes to database
npx prisma studio    # Open Prisma Studio GUI
```

## 🚀 Performance Features

- **Server-Side Rendering**: Fast initial page loads with Next.js SSR
- **API Route Optimization**: Efficient database queries with Prisma

## 🔒 Security Features

- **Authentication**: Secure multi-provider authentication with Clerk
- **Authorization**: User-based data isolation and access control
- **Input Validation**: Comprehensive server-side validation using Zod
- **SQL Injection Protection**: Prisma ORM prevents SQL injection attacks
- **File Upload Security**: Strict file type and size validation

## 📸 screeshots
<img width="1920" height="960" alt="image" src="https://github.com/user-attachments/assets/358a0b35-664d-4dd1-a3ce-61c67d5d23cb" />
<img width="1920" height="960" alt="image" src="https://github.com/user-attachments/assets/9e7a5690-8d47-45ee-86ea-105f8f51d998" />
<img width="1920" height="960" alt="image" src="https://github.com/user-attachments/assets/72a7e68d-e38a-44cb-91a2-17d09d1b4990" />
<img width="1920" height="960" alt="image" src="https://github.com/user-attachments/assets/d033046a-67ce-44a0-a582-75962d15df7b" />
<img width="1920" height="559" alt="image" src="https://github.com/user-attachments/assets/8065f335-e282-4eda-81cb-60039e576bd3" />
<img width="1920" height="655" alt="image" src="https://github.com/user-attachments/assets/b3fd03c9-251e-46e3-9ffc-17537b49095b" />

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🙏 Acknowledgments

- **Clerk** for providing excellent authentication services
- **Google** for Gemini AI capabilities
- **Vercel** for seamless deployment experience
- **shadcn/ui** for beautiful and accessible UI components

---

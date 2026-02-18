# EduCore Library Management System - Complete Setup Guide

## Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Supabase Setup](#supabase-setup)
4. [Local Development Setup](#local-development-setup)
5. [Authentication System](#authentication-system)
6. [Database Schema](#database-schema)
7. [Features Overview](#features-overview)
8. [Deployment](#deployment)
9. [Troubleshooting](#troubleshooting)

---

## Project Overview

**EduCore** is a modern, fully-functional Library Management System built for universities. It provides:

- **For Students**: Search books, issue/return books, view borrowing history, track fines
- **For Librarians**: Manage books, handle student accounts, monitor transactions, upload book covers
- **Modern UI**: Beautiful animations, responsive design, professional aesthetics
- **Console Logging**: Every action is logged to the browser console for debugging

---

## Technology Stack

### Frontend
- **React 18** - UI framework
- **React Router v6** - Client-side routing
- **Framer Motion** - Smooth animations
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

### Backend
- **Supabase** - Backend-as-a-Service (PostgreSQL database + Authentication)
- **PostgreSQL** - Relational database

### Tools
- **Vite** - Fast build tool
- **Node.js/npm** - Package management

### Deployment
- **Vercel** (frontend)
- **Supabase** (backend)

---

## Supabase Setup (CRITICAL - Follow Carefully)

### Step 1: Create Supabase Account
1. Go to [https://supabase.com](https://supabase.com)
2. Click "Sign Up" (use your email)
3. Create a new project:
   - Project name: `educore-library`
   - Database password: Create a strong password
   - Region: Choose closest to your location

### Step 2: Get API Credentials
1. Go to Settings → API in your Supabase project
2. Copy these values:
   - **Project URL** (Supabase URL)
   - **anon public key** (Anon Key)

### Step 3: Create Environment File
Create `.env.local` in project root:
```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### Step 4: Set Up Auth
1. Go to Authentication → Providers
2. Enable "Email" provider
3. Go to Email Templates → Confirm signup
4. Optional: Configure email verification

### Step 5: Create Database Tables
1. Go to SQL Editor in Supabase
2. Create new query
3. Copy entire content from `docs/DATABASE_SCHEMA.sql`
4. Paste in SQL editor and run
5. Wait for all tables to be created

### Step 6: Create Storage Bucket
1. Go to Storage in Supabase
2. Create new bucket: `book-covers`
3. Set to Public (for image access)
4. Save

---

## Local Development Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation Steps

```bash
# Navigate to project directory
cd library_demo

# Install dependencies
npm install

# Create .env.local file with Supabase credentials
echo "VITE_SUPABASE_URL=https://your-project.supabase.co" > .env.local
echo "VITE_SUPABASE_ANON_KEY=your-anon-key-here" >> .env.local

# Start development server
npm run dev
```

The app will open at `http://localhost:3000`

### Building for Production
```bash
npm run build
npm run preview
```

---

## Authentication System

### User Roles

#### 1. Admin/Head Librarian
- Can add/edit/delete books
- Can add new librarians
- Can manage student accounts
- Can view all transactions

#### 2. Librarian
- Full book management
- Can add new librarians
- View all transactions
- Monitor overdue books
- Upload book covers

#### 3. Student
- Search and browse books
- Issue and return books
- View borrowing history
- Track fines

### Demo Credentials

```
LIBRARIAN LOGIN:
Email: librarian@college.ac.in
Password: librarian123

STUDENT LOGIN:
Email: student@college.ac.in
Password: student123
```

**Note**: These are automatically created by the schema. For production, change these credentials immediately!

### Authentication Flow

```
1. User enters email and password
2. Supabase verifies credentials
3. App fetches user role from 'users' table
4. Route protection based on role
5. Session persists across page reloads
6. Auto-logout after inactivity (optional)
```

---

## Database Schema

### Core Tables

#### `users` Table
Stores all user information
```sql
id (UUID) - Primary key
email (VARCHAR) - Unique email
full_name (VARCHAR) - User's full name
role (VARCHAR) - student | librarian | admin
college_id (VARCHAR) - Student ID
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

#### `books` Table
Stores book information
```sql
id (UUID) - Primary key
title (VARCHAR) - Book title
author (VARCHAR) - Author name
isbn (VARCHAR) - Unique ISBN
category (VARCHAR) - Book category
cover_url (TEXT) - S3 URL to book cover
total_count (INT) - Total copies
available_count (INT) - Currently available
description (TEXT) - Book description
created_at (TIMESTAMP)
```

#### `book_issues` Table
Tracks all borrowing transactions
```sql
id (UUID) - Primary key
student_id (UUID) - Foreign key to users
book_id (UUID) - Foreign key to books
issue_date (TIMESTAMP) - When issued
due_date (TIMESTAMP) - When due back
return_date (TIMESTAMP) - When returned (NULL if pending)
fine_amount (DECIMAL) - Calculated fine
created_at (TIMESTAMP)
```

#### `librarians` Table
Extended data for librarians
```sql
id (UUID) - Primary key
user_id (UUID) - Foreign key to users
employee_id (VARCHAR) - Librarian ID
created_by (UUID) - Who created this librarian
created_at (TIMESTAMP)
```

### Relationships

```
users (1) ──→ (Many) book_issues
         ──→ (One)  librarians

books (1) ──→ (Many) book_issues
```

---

## Features Overview

### Student Dashboard

#### 1. Search Books
- Search by title, author, ISBN, category
- Real-time search results
- Shows availability
- Click to issue book

#### 2. My Books
- View currently issued books
- Due date tracking
- Return book button
- Fine calculation

#### 3. Borrowing History
- Complete history of borrowed books
- Issue and return dates
- Fine amounts paid
- Export history (optional)

### Librarian Dashboard

#### 1. Dashboard Tab
- Statistics cards (total books, students, issued books, overdue count)
- Quick actions (add book, add librarian)
- Recent transactions

#### 2. Manage Books
- View all books in grid
- Add new book with form
- Edit book details
- Delete book
- Upload custom book cover
- Bulk import (optional)

#### 3. Manage Students
- View all students
- Search students
- View student statistics
- Issue history

#### 4. Transactions
- View all transactions
- Filter by status
- Sort by date

#### 5. Overdue Books
- List of overdue books
- Days late calculation
- Fine amount display
- Contact student (future feature)

---

## Console Logging Guide

Every action in the app is logged to console. Check browser console (F12) for:

### Auth Logs
```
[AUTH] Starting student signup
[AUTH] User signed in
[AUTH] Librarian authenticated successfully
[AUTH ERROR] Sign in failed
```

### Book Logs
```
[BOOKS] Fetching all books
[BOOKS] Adding new book
[BOOKS] Uploading cover
[BOOKS ERROR] Failed to delete book
```

### Issue Logs
```
[ISSUE] Issuing book
[ISSUE] Returning book
[ISSUE] Fine calculated: ₹100 for 10 days late
```

### User Logs
```
[USERS] Fetching all students
[USERS] Searching students
```

---

## Deployment

### Option 1: Deploy on Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Set environment variables in Vercel dashboard
# Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
```

### Option 2: Deploy on Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase init
firebase deploy
```

### Option 3: Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

Build and run:
```bash
docker build -t educore .
docker run -p 3000:3000 educore
```

---

## Environment Variables

### Required Variables
```bash
VITE_SUPABASE_URL=https://[project-id].supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Optional Variables (for future use)
```bash
VITE_API_TIMEOUT=30000
VITE_MAX_FILE_SIZE=10485760
VITE_ENABLE_ANALYTICS=true
```

---

## Troubleshooting

### Issue: "Supabase connection fails"
**Solution**:
1. Check `.env.local` has correct credentials
2. Verify Supabase project exists and is active
3. Check network connectivity
4. Ensure Supabase URL is accessible

### Issue: "Tables don't exist"
**Solution**:
1. Go to Supabase → SQL Editor
2. Run the DATABASE_SCHEMA.sql script completely
3. Check for errors in the SQL output
4. Verify all tables are created in "Table Editor"

### Issue: "Can't upload book covers"
**Solution**:
1. Check `book-covers` bucket exists in Storage
2. Ensure bucket is set to Public
3. Check file size limits
4. Verify file format is image

### Issue: "Authentication fails"
**Solution**:
1. Verify user exists in `users` table
2. Check password is correct
3. Ensure user role is set properly
4. Check browser console for error messages
5. Try clearing browser cache

### Issue: "Fine calculation is wrong"
**Solution**:
1. Fine is calculated as: (days overdue) × 10 rupees
2. Check due_date in database
3. Ensure system time is correct
4. Review `calculateFine()` function in issueService.js

---

## Database Maintenance

### Regular Tasks

#### 1. Backup Database
```bash
# Supabase automatically backs up daily
# Manual backup: Export in Supabase → Database → Backups
```

#### 2. Monitor Performance
- Use Supabase → Analytics
- Check query performance
- Review slow queries

#### 3. Clean Old Data
```sql
-- Archive old transactions (optional)
DELETE FROM book_issues 
WHERE return_date < NOW() - INTERVAL '2 years';
```

---

## Security Best Practices

1. **Change Demo Credentials**
   - Update librarian@college.ac.in password
   - Create new admin users

2. **Enable HTTPS**
   - Supabase uses HTTPS by default
   - Use HTTPS in production

3. **Regular Backups**
   - Enable Supabase automated backups
   - Schedule weekly manual exports

4. **Monitor Access**
   - Review Supabase activity logs
   - Check for unusual account activity

5. **Rate Limiting**
   - Implement in future versions
   - Protect API endpoints

---

## Performance Optimization

### Database Indexes
All critical columns are indexed:
- users.email
- books.title, books.author
- book_issues.student_id, book_issues.book_id

### Caching
- Browser caching enabled
- React component optimization
- Memoized selectors

### Query Optimization
- Use pagination for large datasets
- Filter at database level
- Minimize data transfer

---

## Future Enhancements

- [ ] Email notifications for due dates
- [ ] SMS reminders
- [ ] Fine payment integration
- [ ] Reservation system
- [ ] QR code scanning for books
- [ ] Mobile app version
- [ ] Advanced analytics
- [ ] Review and rating system
- [ ] Recommendation engine
- [ ] Multi-language support

---

## Contact & Support

For issues or questions:
1. Check console logs (F12)
2. Review this documentation
3. Check Supabase status page
4. Review code comments

---

## License

This project is built for educational purposes.

---

**Last Updated**: February 16, 2024
**Version**: 1.0.0

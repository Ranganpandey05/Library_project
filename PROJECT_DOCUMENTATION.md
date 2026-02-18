# EduCore - Online Library Management System
## Complete Project Documentation

**Author:** Educational Technology Department  
**Version:** 1.0.0  
**Date:** February 2026  
**Status:** Production Ready

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [System Architecture](#system-architecture)
3. [Use Case Diagram](#use-case-diagram)
4. [Requirements Analysis](#requirements-analysis)
5. [Data Design & Class Diagram](#data-design--class-diagram)
6. [Sequence Diagrams](#sequence-diagrams)
7. [Authentication & Login Flow](#authentication--login-flow)
8. [Module Documentation with Pseudocode](#module-documentation-with-pseudocode)
9. [API Reference](#api-reference)
10. [Technology Stack](#technology-stack)
11. [Installation & Deployment](#installation--deployment)

---

## Executive Summary

**EduCore** is a modern, cloud-based Online Library Management System designed to automate and streamline core library operations in educational institutions. The system serves two primary user roles - **Students** (borrowers) and **Librarians** (administrators) - with features for book discovery, issue/return transactions, fine management, and inventory tracking.

### Key Features
- **Student Portal**: Book search, borrowing, fine tracking, transaction history
- **Librarian Portal**: Book management, student management, transaction monitoring, fine calculation
- **Real-time Updates**: Live book availability status
- **Comprehensive Logging**: Every action is logged for audit trails
- **Mobile-Friendly**: Responsive design works on all devices

---

## System Architecture

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER (Browser)                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │      React Frontend (React 18, Vite, Tailwind)       │   │
│  │  ┌─────────────┐  ┌──────────────┐  ┌────────────┐  │   │
│  │  │  Landing    │  │   Login      │  │  Dashboard │  │   │
│  │  │   Page      │  │   Pages      │  │  (Student/ │  │   │
│  │  │             │  │              │  │ Librarian) │  │   │
│  │  └─────────────┘  └──────────────┘  └────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                   HTTP/HTTPS │ REST API Calls
                              │
┌─────────────────────────────────────────────────────────────┐
│                   API GATEWAY & SERVICES LAYER               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │    Service Layer (JavaScript/Node.js)                │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────┐ │   │
│  │  │authService   │  │bookService   │  │issueService│ │   │
│  │  │   .js        │  │   .js        │  │   .js      │ │   │
│  │  └──────────────┘  └──────────────┘  └────────────┘ │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                   Realtime  │ PostgreSQL Query
                  Websocket  │ Commands
                              │
┌─────────────────────────────────────────────────────────────┐
│                  BACKEND - SUPABASE (BaaS)                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  🔐 Authentication Service                           │   │
│  │     • JWT Token Generation & Management              │   │
│  │     • Email/Password Authentication                  │   │
│  │     • Session Management                             │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  📊 PostgreSQL Database                              │   │
│  │     • users table (students, librarians)             │   │
│  │     • books table (catalog)                          │   │
│  │     • book_issues table (transactions)               │   │
│  │     • fine_records table (fines)                     │   │
│  │     • notifications table (alerts)                   │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  💾 Cloud Storage                                    │   │
│  │     • Book cover images                              │   │
│  │     • Document uploads                               │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  🔄 Realtime Updates (Supabase Realtime)             │   │
│  │     • Websocket subscriptions for live data          │   │
│  │     • Broadcast changes across clients               │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Architecture Layers Explained

#### 1. **Presentation Layer (Frontend)**
- **Technology**: React 18, Vite, Tailwind CSS, Framer Motion
- **Components**: Landing Page, Login Pages, Student Dashboard, Librarian Dashboard
- **Responsibility**: User Interface, Form Handling, UI State Management

#### 2. **Service/Application Layer**
- **Technology**: JavaScript/Node.js Services
- **Components**: 
  - `authService.js` - Authentication & Authorization
  - `bookService.js` - Book Management Operations
  - `issueService.js` - Book Issue/Return Management
  - `userService.js` - User Management
- **Responsibility**: Business Logic, API Communication, Data Validation

#### 3. **Backend Layer (Supabase)**
- **Authentication Service**: JWT-based authentication, session management
- **Database Service**: PostgreSQL relational database
- **Storage Service**: Cloud storage for files
- **Realtime Service**: WebSocket-based real-time subscriptions
- **Responsibility**: Data Persistence, Authentication, Real-time Updates

---

## Use Case Diagram

### System Actors
- **Student**: Regular user who borrows and returns books
- **Librarian**: Administrator who manages books and monitors transactions
- **System**: Automated fine calculation and notification engine

### Use Cases

#### Student Use Cases
1. **Register/Login** - Create account and authenticate
2. **Search Books** - Find books by title, author, ISBN, category
3. **View Book Details** - See complete book information
4. **Issue Book** - Borrow a book from library
5. **Return Book** - Return borrowed book
6. **View Borrowing History** - Check past transactions
7. **View Fines** - Check due fines for late returns
8. **View Notifications** - Receive alerts about due dates

#### Librarian Use Cases
1. **Login** - Authenticate with librarian credentials
2. **Add Book** - Add new book to catalog
3. **Edit Book** - Modify book information
4. **Delete Book** - Remove book from system
5. **Upload Cover** - Add book cover image
6. **View All Books** - Browse complete catalog
7. **View Students** - See list of all students
8. **Monitor Issues** - Track current book issues
9. **Generate Reports** - View statistics and trends
10. **Calculate Fines** - Automatic fine generation
11. **Add Librarian** - Create new librarian account

#### System Use Cases
1. **Calculate Fines** - Automatically compute fines for overdue books (₹10/day)
2. **Send Notifications** - Alert users about due dates and return reminders
3. **Update Availability** - Reflect book availability based on issues/returns

---

## Requirements Analysis

### Functional Requirements (FR)

#### User Authentication & Authorization
- **FR-1.1**: System should support email/password authentication for students and librarians
- **FR-1.2**: System should maintain separate login endpoints for student and librarian
- **FR-1.3**: System should enforce role-based access control (RBAC)
- **FR-1.4**: System should maintain user session with JWT tokens
- **FR-1.5**: System should support logout functionality

#### Book Management (Librarian Only)
- **FR-2.1**: Librarian can add new books with details (title, author, ISBN, category, description)
- **FR-2.2**: Librarian can edit existing book information
- **FR-2.3**: Librarian can delete books from catalog
- **FR-2.4**: Librarian can upload custom book cover images
- **FR-2.5**: System should track total and available book counts
- **FR-2.6**: System should show real-time availability status

#### Book Search & Discovery (Student & Librarian)
- **FR-3.1**: Users can search books by title (partial match)
- **FR-3.2**: Users can search books by author name
- **FR-3.3**: Users can search books by ISBN
- **FR-3.4**: Users can filter books by category
- **FR-3.5**: System should display search results with relevance ranking

#### Book Issue/Return Management
- **FR-4.1**: Student can issue available books (if no pending fines)
- **FR-4.2**: System should set issue date and calculate due date (14 days)
- **FR-4.3**: Student can return issued books
- **FR-4.4**: System should update book availability on issue/return
- **FR-4.5**: System should track issue/return history
- **FR-4.6**: Student can view all borrowed books

#### Fine Management
- **FR-5.1**: System should automatically calculate fines (₹10/day for overdue)
- **FR-5.2**: Fine calculation starts after due date
- **FR-5.3**: Librarian can view all overdue books and associated fines
- **FR-5.4**: Student can view their pending fines
- **FR-5.5**: System should track fine payment status

#### Notifications
- **FR-6.1**: System should send notifications for due date reminders
- **FR-6.2**: System should alert about book availability changes
- **FR-6.3**: Notifications should appear in user dashboard
- **FR-6.4**: Users can mark notifications as read

---

### Non-Functional Requirements (NFR)

#### Performance
- **NFR-1.1**: Book search should return results within 2 seconds
- **NFR-1.2**: Page load time should not exceed 3 seconds
- **NFR-1.3**: Database queries should complete within 1 second
- **NFR-1.4**: System should support minimum 1000 concurrent users

#### Security
- **NFR-2.1**: All passwords must be hashed and never stored in plaintext
- **NFR-2.2**: Authentication tokens should expire after 24 hours
- **NFR-2.3**: All API calls should be over HTTPS/TLS encrypted connection
- **NFR-2.4**: Role-based access control should be enforced on backend
- **NFR-2.5**: Sensitive data (contact info) should not be exposed in API responses

#### Availability
- **NFR-3.1**: System should have 99% uptime
- **NFR-3.2**: Database should support automatic backups
- **NFR-3.3**: Failure of one component should not crash entire system

#### Usability
- **NFR-4.1**: User interface should be intuitive and require no training
- **NFR-4.2**: System should be accessible on mobile, tablet, and desktop
- **NFR-4.3**: All text should be in English with clear language
- **NFR-4.4**: Error messages should be user-friendly and actionable

#### Maintainability
- **NFR-5.1**: Code should be well-documented with comments
- **NFR-5.2**: Every action should be logged for audit trails
- **NFR-5.3**: Database schema should be normalized (3NF)
- **NFR-5.4**: Codebase should follow consistent naming conventions

---

## Data Design & Class Diagram

### Entity-Relationship Model

```
┌─────────────────────────────────────────────────────────────┐
│                        users                                │
├─────────────────────────────────────────────────────────────┤
│ • id: UUID (PK)                                             │
│ • email: VARCHAR(255) UNIQUE                                │
│ • full_name: VARCHAR(255)                                   │
│ • role: VARCHAR(50) [student|librarian|admin]              │
│ • college_id: VARCHAR(100)                                  │
│ • created_at: TIMESTAMP                                     │
│ • updated_at: TIMESTAMP                                     │
└────────────┬──────────────────────────────────────────────┬─┘
             │                                              │
      1:N    │                                              │    1:N
             ▼                                              ▼
    ┌──────────────────┐                      ┌──────────────────────┐
    │   librarians     │                      │   book_issues        │
    ├──────────────────┤                      ├──────────────────────┤
    │ • id: UUID (PK)  │                      │ • id: UUID (PK)      │
    │ • user_id: UUID  │                      │ • student_id: UUID(FK)
    │ • employee_id    │                      │ • book_id: UUID(FK)  │
    │ • created_by     │                      │ • issue_date         │
    │ • created_at     │                      │ • due_date           │
    └──────────────────┘                      │ • return_date        │
                                              │ • fine_amount        │
                                              │ • created_at         │
                                              └──────────────────────┘
                                                      │
                                                 1:N  │
                                                      ▼
                                              ┌──────────────────────┐
                                              │   fine_records       │
                                              ├──────────────────────┤
                                              │ • id: UUID (PK)      │
                                              │ • student_id: UUID(FK)
                                              │ • issue_id: UUID(FK) │
                                              │ • fine_amount        │
                                              │ • paid_amount        │
                                              │ • paid_date          │
                                              │ • status             │
                                              │ • created_at         │
                                              └──────────────────────┘

    ┌──────────────────────────────────────┐
    │          books                       │
    ├──────────────────────────────────────┤
    │ • id: UUID (PK)                      │
    │ • title: VARCHAR(255)                │
    │ • author: VARCHAR(255)               │
    │ • isbn: VARCHAR(20) UNIQUE           │
    │ • category: VARCHAR(100)             │
    │ • description: TEXT                  │
    │ • cover_url: TEXT                    │
    │ • total_count: INT                   │
    │ • available_count: INT               │
    │ • created_at: TIMESTAMP              │
    │ • updated_at: TIMESTAMP              │
    └────────┬──────────────────────────┬──┘
             │                         1:N
             │ 1:N                      │
             ▼                          ▼
    ┌──────────────────┐          (book_issues)


    ┌──────────────────────────────┐
    │    notifications             │
    ├──────────────────────────────┤
    │ • id: UUID (PK)              │
    │ • user_id: UUID(FK)          │
    │ • title: VARCHAR(255)        │
    │ • message: TEXT              │
    │ • type: VARCHAR(50)          │
    │ • read: BOOLEAN              │
    │ • created_at: TIMESTAMP      │
    └──────────────────────────────┘
```

### Class Diagram (Frontend Components)

```
┌──────────────────────────────────────────────────────────────┐
│                    App Component                             │
├──────────────────────────────────────────────────────────────┤
│ Properties:                                                  │
│  - user: User | null                                         │
│  - loading: boolean                                          │
│ Methods:                                                     │
│  - setUser(user): void                                       │
│  - handleAuthStateChange(event, session): void              │
│  - render(): JSX                                             │
└──────────────────────────────────────────────────────────────┘
           │
      Composition
           │
    ┌──────┴────────┬──────┬──────────────┬──────────┐
    ▼              ▼      ▼              ▼          ▼
┌────────────┐ ┌──────┐ ┌──┐  ┌──────────────┐ ┌────────────┐
│LandingPage │ │Login │ │... ▶ │StudentDashb  │ │  Librarian │
│            │ │Pages │ │     │ Dashboard    │ │ Dashboard  │
└────────────┘ └──────┘ └──┘  └──────────────┘ └────────────┘
                                       │
                    ┌──────────────────┴─────┐
                    ▼                        ▼
            ┌──────────────┐        ┌────────────────┐
            │BookSearchForm│        │BorrowingHistory│
            │              │        │                │
            │- Input form  │        │- List issued   │
            │- Search logic│        │- Fine details  │
            └──────────────┘        └────────────────┘

┌──────────────────────────────────────────────────────────────┐
│                   Service Layer                              │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ authService     │  │ bookService  │  │ issueService │  │
│  ├─────────────────┤  ├──────────────┤  ├──────────────┤  │
│  │ signUp()        │  │ searchBooks()│  │ issueBook()  │  │
│  │ signIn()        │  │ getBooks()   │  │ returnBook() │  │
│  │ signOut()       │  │ addBook()    │  │ getIssues()  │  │
│  │ getCurrentUser()│  │ deleteBook() │  │ getFines()   │  │
│  │ onAuthChange() │  │ uploadCover()│  │              │  │
│  └─────────────────┘  └──────────────┘  └──────────────┘  │
│              ▲               ▲                 ▲             │
│              │ Uses          │ Uses            │ Uses        │
└──────────────┼───────────────┼────────────────┼─────────────┘
               │               │                │
               └───────────────┴────────────────┘
                        ▼
            ┌──────────────────────────┐
            │   Supabase Client        │
            │ (REST API Communications)│
            └──────────────────────────┘
```

---

## Sequence Diagrams

### Book Issuing Process Sequence Diagram

```
Student        StudentDashboard     issueService     Supabase(DB)
  │                    │                  │               │
  │  Click Issue Book   │                  │               │
  ├───────────────────►│                  │               │
  │                    │  issueBook()     │               │
  │                    ├─────────────────►│               │
  │                    │                  │ Check if      │
  │                    │                  │ book available
  │                    │                  ├──────────────►│
  │                    │                  │  Query: books │
  │                    │                  │  where        │
  │                    │                  │  id=book_id   │
  │                    │                  │ ◄──────────────┤
  │                    │                  │  available>0? │
  │                    │                  │               │
  │                    │                  │ Check fines    │
  │                    │                  ├──────────────►│
  │                    │                  │  Query:       │
  │                    │                  │  fine_records │
  │                    │                  │  where status │
  │                    │                  │  = pending    │
  │                    │                  │ ◄──────────────┤
  │                    │                  │  fines = 0?   │
  │                    │                  │               │
  │                    │                  │ INS issue      │
  │                    │                  ├──────────────►│
  │                    │                  │ book_issues   │
  │                    │                  │ (all fields)  │
  │                    │                  │ ◄──────────────┤
  │                    │                  │ Success (200) │
  │                    │                  │               │
  │                    │                  │ UPDATE books  │
  │                    │                  ├──────────────►│
  │                    │                  │ available_cnt │
  │                    │                  │ = cnt - 1     │
  │                    │                  │ ◄──────────────┤
  │                    │◄─ Success        │               │
  │                    │  issue object    │               │
  │◄───────────────────┤                  │               │
│ Success Message    │                  │               │
│"Book issued       │                  │               │
│ Due: 14 days"     │                  │               │
│                   │                  │               │
```

### Book Returning Process

```
Student        StudentDashboard     issueService     Supabase(DB)
  │                    │                  │               │
  │  Click Return Book  │                  │               │
  ├───────────────────►│                  │               │
  │                    │  returnBook()    │               │
  │                    ├─────────────────►│               │
  │                    │                  │ Calculate     │
  │                    │                  │ fines         │
  │                    │                  │               │
  │                    │                  │ IF(today>due) │
  │                    │                  │ fine = (days* │
  │                    │                  │  10)          │
  │                    │                  │ ELSE fine=0   │
  │                    │                  │               │
  │                    │                  │ UPD issue     │
  │                    │                  ├──────────────►│
  │                    │                  │ return_date   │
  │                    │                  │ fine_amount   │
  │                    │                  │ ◄──────────────┤
  │                    │                  │               │
  │                    │                  │ If fine>0:    │
  │                    │                  │ INS fine_rec  │
  │                    │                  ├──────────────►│
  │                    │                  │               │
  │                    │                  │ UPDATE books  │
  │                    │                  ├──────────────►│
  │                    │                  │ available=+1  │
  │                    │                  │ ◄──────────────┤
  │                    │◄─ Success        │               │
  │                    │  return object   │               │
  │◄───────────────────┤                  │               │
│ Success Message    │                  │               │
│"Book returned.    │                  │               │
│ Fine: ₹<amount>"  │                  │               │
│                   │                  │               │
```

### Login Process Sequence Diagram

```
Student         LoginStudent      authService     Supabase Auth
  │                    │                │              │
  │ Enter Credentials  │                │              │
  ├───────────────────►│                │              │
  │                    │  signIn()      │              │
  │                    ├───────────────►│              │
  │                    │                │ signInWith   │
  │                    │                │ Password()   │
  │                    │                ├─────────────►│
  │                    │                │              │
  │                    │                │ Validate     │
  │                    │                │ credentials  │
  │                    │                │ Generate JWT │
  │                    │                │ ◄─────────────┤
  │                    │                │ Auth Success │
  │ (Fire-and-Forget)  │                │              │
  │                    │ (Promise hangs) │              │
  │ Show "Signing..." │                │              │
  │                    │                │              │
  │                    │                │ Fire event:  │
  │                    │                │ SIGNED_IN    │
  │                    │                ├─────────────►│
  │                    │                │  (to App)    │
  │                    │                │              │
  │ ◄──── Auth State Change Event ──────────────────────┤
  │       (SIGNED_IN, session)                          │
  │                                                      │
  │ App sees email: student@college.ac.in              │
  │ Determines role: "student"                         │
  │ Navigates to: /dashboard/student                   │
  │                                                      │
  │ StudentDashboard loads                             │
  │ ◄──────────────────────────────────                │
  │ Success: Dashboard visible                         │
```

---

## Authentication & Login Flow

### Authentication Architecture

```
┌─────────────────────────────────────────────────────────────┐
│              AUTHENTICATION FLOW OVERVIEW                   │
│                                                             │
│  1. User enters email/password → 2. Frontend validation    │
│  3. Send to Supabase Auth → 4. Supabase validates          │
│  5. Generate JWT token → 6. Store in session               │
│  7. Fire SIGNED_IN event → 8. App receives event           │
│  9. Extract role from email → 10. Navigate to dashboard    │
└─────────────────────────────────────────────────────────────┘
```

### Login Flow Details

#### Step 1: Frontend Validation (LoginStudent.jsx)
```
1. User fills email and password fields
2. User clicks "Sign In" button
3. Frontend validates:
   - Email is not empty
   - Password is not empty
4. Display loading state: "Signing In..."
```

#### Step 2: Call Auth Service (authService.js)
```
1. Call authService.signIn(email, password)
2. DO NOT AWAIT (fire-and-forget)
3. Set 5-second error timeout
4. Backend processes in background
```

#### Step 3: Supabase Authentication
```
1. Supabase receives credentials
2. Hash password and compare with stored hash
3. If match:
   a. Generate JWT token
   b. Generate session object
   c. Store in auth.session
   d. Fire onAuthStateChange event
4. If no match:
   a. Throw error
   b. Promise resolves with error
```

#### Step 4: App.jsx Receives Event
```
1. onAuthStateChange listener fires
2. Event type: "SIGNED_IN"
3. Session object contains:
   - user.id (UUID)
   - user.email
   - user.user_metadata (if any)
4. Extract role from email:
   - Contains "librarian" → role = "librarian"
   - Otherwise → role = "student"
```

#### Step 5: Navigate to Dashboard
```
1. Set user state in App component
2. Call navigate('/dashboard/student') or navigate('/dashboard/librarian')
3. React Router loads appropriate dashboard
4. Dashboard component mounts and gets user data
5. Render user interface
```

### Role-Based Access Control (RBAC)

```
User Authenticates
       │
       ▼
Extract Role from Email
       │
       ├─────────────────────────┐
       │                         │
    "librarian"            NOT "librarian"
       │                         │
       ▼                         ▼
  Check Librarian      Check Student Permissions
  Permissions          │
       │               ├─ Can search books
       │               ├─ Can issue books
  ├─ Can add books     ├─ Can return books
  ├─ Can edit books    ├─ Can view fines
  ├─ Can delete books  └─ Can view history
  ├─ Can view all      
      students        Access Denied for:
  ├─ Can see all      ├─ Book management
      transactions    ├─ Student management
  └─ Can manage       └─ Fine calculation
      fines

Route Protection:
├─ /dashboard/librarian → Only role === 'librarian'
└─ /dashboard/student → Only role === 'student'
```

---

## Module Documentation with Pseudocode

### Module 1: Authentication Service (authService.js)

#### Function: signUp(email, password, fullName, collegeId)

**Purpose**: Register a new student account

**Pseudocode**:
```
FUNCTION signUp(email, password, fullName, collegeId)
    INPUT: email (string), password (string), 
           fullName (string), collegeId (string)
    OUTPUT: { success: boolean, user: object }
    
    TRY
        LOG "[AUTH] Starting student signup"
        
        // Step 1: Create auth user in Supabase Auth
        authUser = CALL supabase.auth.signUp({
            email: email,
            password: password
        })
        
        IF authUser.error THEN
            LOG_ERROR "Signup failed: " + authError.message
            THROW authError
        END IF
        
        LOG "[AUTH] Auth user created: " + authUser.user.id
        
        // Step 2: Create user record in database
        userData = CALL supabase.from('users').insert({
            id: authUser.user.id,
            email: email,
            full_name: fullName,
            college_id: collegeId,
            role: 'student'
        })
        
        IF userData.error THEN
            LOG_ERROR "Database insert failed"
            THROW databaseError
        END IF
        
        LOG "[AUTH] Student registered successfully"
        
        // Step 3: Return success
        RETURN {
            success: true,
            user: userData[0]
        }
        
    CATCH error
        LOG_ERROR "Sign up failed: " + error.message
        THROW error
    END TRY
END FUNCTION
```

#### Function: signIn(email, password)

**Purpose**: Authenticate user and establish session

**Pseudocode**:
```
FUNCTION signIn(email, password)
    INPUT: email (string), password (string)
    OUTPUT: { success: boolean, user: object }
    
    TRY
        LOG "[AUTH] Starting sign in: " + email
        
        // Step 1: Authenticate with Supabase
        response = CALL supabase.auth.signInWithPassword({
            email: email,
            password: password
        })
        
        IF response.error THEN
            LOG_ERROR "Auth error: " + response.error.message
            THROW Error("Authentication failed")
        END IF
        
        IF NOT response.data.user.id THEN
            LOG_ERROR "No user ID returned"
            THROW Error("Login failed: No user returned")
        END IF
        
        LOG "[AUTH] ✅ Auth successful for user: " + 
            response.data.user.id
        
        // Step 2: Determine role from email
        IF email.includes("librarian") THEN
            role = "librarian"
        ELSE
            role = "student"
        END IF
        
        // Step 3: Return user data
        RETURN {
            success: true,
            user: {
                id: response.data.user.id,
                email: response.data.user.email,
                role: role,
                full_name: email.split('@')[0]
            },
            authUser: response.data.user
        }
        
    CATCH error
        LOG_ERROR "Sign in failed: " + error.message
        THROW error
    END TRY
END FUNCTION
```

#### Function: onAuthStateChange(callback)

**Purpose**: Listen for authentication state changes

**Pseudocode**:
```
FUNCTION onAuthStateChange(callback)
    INPUT: callback (function)
    OUTPUT: { data: { subscription: object } }
    
    // Subscribe to auth state changes from Supabase
    subscription = CALL supabase.auth.onAuthStateChange(
        function(event, session)
            LOG "[AUTH] Auth state changed: " + event
            
            IF event === "SIGNED_IN" THEN
                LOG "[AUTH] User signed in: " + 
                    session.user.email
            ELSE IF event === "SIGNED_OUT" THEN
                LOG "[AUTH] User signed out"
            ELSE IF event === "USER_UPDATED" THEN
                LOG "[AUTH] User profile updated"
            END IF
            
            // Call the callback with event and session
            CALL callback(event, session)
        END function
    )
    
    RETURN { data: { subscription: subscription } }
END FUNCTION
```

---

### Module 2: Book Service (bookService.js)

#### Function: searchBooks(query, searchType)

**Purpose**: Search books by title, author, ISBN, or category

**Pseudocode**:
```
FUNCTION searchBooks(query, searchType)
    INPUT: query (string), searchType (enum: 'title'|'author'|'isbn'|'category')
    OUTPUT: books[] (array of book objects)
    
    TRY
        LOG "[BOOK SERVICE] Searching books: " + 
            searchType + " = " + query
        
        // Step 1: Validate input
        IF query === EMPTY OR query.length < 2 THEN
            LOG "[BOOK SERVICE] Query too short"
            RETURN []
        END IF
        
        // Step 2: Build query based on search type
        SELECT query = supabase.from('books').select('*')
        
        IF searchType === 'title' THEN
            // Use ILIKE for case-insensitive partial matching
            SELECT query = query.ilike('title', '%' + query + '%')
        
        ELSE IF searchType === 'author' THEN
            SELECT query = query.ilike('author', '%' + query + '%')
        
        ELSE IF searchType === 'isbn' THEN
            SELECT query = query.eq('isbn', query)
        
        ELSE IF searchType === 'category' THEN
            SELECT query = query.eq('category', query)
        END IF
        
        // Step 3: Execute query
        results = CALL SELECT query.execute()
        
        IF results.error THEN
            LOG_ERROR "Search failed: " + results.error.message
            THROW results.error
        END IF
        
        LOG "[BOOK SERVICE] Found " + results.length + " books"
        
        // Step 4: Return results
        RETURN results
        
    CATCH error
        LOG_ERROR "Book search error: " + error.message
        RETURN []
    END TRY
END FUNCTION
```

#### Function: issueBook(studentId, bookId)

**Purpose**: Issue a book to a student

**Pseudocode**:
```
FUNCTION issueBook(studentId, bookId)
    INPUT: studentId (UUID), bookId (UUID)
    OUTPUT: { success: boolean, issue: object }
    
    TRY
        LOG "[BOOK SERVICE] Issuing book: " + bookId + 
            " to student: " + studentId
        
        // Step 1: Check if book is available
        book = CALL supabase.from('books')
                   .select('available_count, total_count')
                   .eq('id', bookId)
                   .single()
        
        IF book.available_count <= 0 THEN
            LOG "[BOOK SERVICE] Book not available"
            THROW Error("Book is not available for issue")
        END IF
        
        // Step 2: Check for pending fines
        fines = CALL supabase.from('fine_records')
                   .select('*')
                   .eq('student_id', studentId)
                   .eq('status', 'pending')
        
        IF fines.length > 0 THEN
            LOG "[BOOK SERVICE] Student has pending fines"
            THROW Error("Cannot issue: Student has pending fines")
        END IF
        
        // Step 3: Calculate due date (14 days from now)
        issueDate = NOW()
        dueDate = issueDate + 14 DAYS
        
        LOG "[BOOK SERVICE] Issue date: " + issueDate + 
            ", Due date: " + dueDate
        
        // Step 4: Create issue record
        issue = CALL supabase.from('book_issues').insert({
            student_id: studentId,
            book_id: bookId,
            issue_date: issueDate,
            due_date: dueDate,
            return_date: NULL,
            fine_amount: 0
        }).select()
        
        IF issue.error THEN
            LOG_ERROR "Failed to create issue record"
            THROW issue.error
        END IF
        
        // Step 5: Update book availability
        UPDATE supabase.from('books')
            .update({
                available_count: book.available_count - 1
            })
            .eq('id', bookId)
        
        LOG "[BOOK SERVICE] ✅ Book issued successfully"
        
        RETURN {
            success: true,
            issue: issue[0]
        }
        
    CATCH error
        LOG_ERROR "Issue book error: " + error.message
        RETURN {
            success: false,
            error: error.message
        }
    END TRY
END FUNCTION
```

#### Function: returnBook(issueId)

**Purpose**: Return a borrowed book and calculate fines

**Pseudocode**:
```
FUNCTION returnBook(issueId)
    INPUT: issueId (UUID)
    OUTPUT: { success: boolean, return: object, fine: number }
    
    TRY
        LOG "[BOOK SERVICE] Returning book: " + issueId
        
        // Step 1: Get issue record
        issue = CALL supabase.from('book_issues')
                   .select('*')
                   .eq('id', issueId)
                   .single()
        
        IF NOT issue THEN
            LOG_ERROR "Issue not found"
            THROW Error("Issue record not found")
        END IF
        
        IF issue.return_date NOT NULL THEN
            LOG "[BOOK SERVICE] Book already returned"
            THROW Error("Book has already been returned")
        END IF
        
        // Step 2: Calculate fine
        returnDate = NOW()
        daysLate = returnDate - issue.due_date
        fine = 0
        
        IF daysLate > 0 THEN
            fine = daysLate * 10  // ₹10 per day
            LOG "[BOOK SERVICE] Late by " + daysLate + 
                " days, fine: ₹" + fine
        ELSE
            LOG "[BOOK SERVICE] Returned on time"
        END IF
        
        // Step 3: Update issue record
        UPDATE supabase.from('book_issues')
            .update({
                return_date: returnDate,
                fine_amount: fine
            })
            .eq('id', issueId)
        
        // Step 4: If fine > 0, create fine record
        IF fine > 0 THEN
            fineRecord = CALL supabase.from('fine_records')
                            .insert({
                                student_id: issue.student_id,
                                issue_id: issueId,
                                fine_amount: fine,
                                paid_amount: 0,
                                status: 'pending'
                            })
            
            LOG "[BOOK SERVICE] Fine record created"
        END IF
        
        // Step 5: Increase book availability
        UPDATE supabase.from('books')
            .update({
                available_count: available_count + 1
            })
            .eq('id', issue.book_id)
        
        LOG "[BOOK SERVICE] ✅ Book returned successfully"
        
        RETURN {
            success: true,
            return: {
                issue_id: issueId,
                return_date: returnDate,
                fine: fine
            },
            fine: fine
        }
        
    CATCH error
        LOG_ERROR "Return book error: " + error.message
        RETURN {
            success: false,
            error: error.message
        }
    END TRY
END FUNCTION
```

---

### Module 3: Issue Service (issueService.js)

#### Function: getStudentIssues(studentId)

**Purpose**: Get all current and past issues for a student

**Pseudocode**:
```
FUNCTION getStudentIssues(studentId)
    INPUT: studentId (UUID)
    OUTPUT: {
        currentIssues: issue[],
        returnedIssues: issue[],
        stats: object
    }
    
    TRY
        LOG "[ISSUE SERVICE] Getting issues for student: " + 
            studentId
        
        // Step 1: Get all issues for student
        allIssues = CALL supabase.from('book_issues')
                      .select('*')
                      .eq('student_id', studentId)
                      .order('issue_date', DESC)
        
        // Step 2: Separate current and returned
        currentIssues = FILTER allIssues WHERE return_date IS NULL
        returnedIssues = FILTER allIssues WHERE return_date IS NOT NULL
        
        // Step 3: Add book details to each issue
        FOR EACH issue IN currentIssues
            issue.book = CALL getBookDetails(issue.book_id)
            issue.daysRemaining = issue.due_date - NOW()
            issue.isOverdue = (NOW() > issue.due_date)
        END FOR
        
        // Step 4: Calculate statistics
        stats = {
            totalIssued: allIssues.length,
            currentlyBorrowing: currentIssues.length,
            returned: returnedIssues.length,
            soonDue: COUNT(currentIssues WHERE 
                    daysRemaining < 3 AND daysRemaining > 0)
        }
        
        LOG "[ISSUE SERVICE] Found " + currentIssues.length + 
            " current issues"
        
        RETURN {
            currentIssues: currentIssues,
            returnedIssues: returnedIssues,
            stats: stats
        }
        
    CATCH error
        LOG_ERROR "Get issues error: " + error.message
        RETURN {
            currentIssues: [],
            returnedIssues: [],
            stats: {}
        }
    END TRY
END FUNCTION
```

---

### Module 4: User Service (userService.js)

#### Function: getStudentFines(studentId)

**Purpose**: Get total and pending fines for a student

**Pseudocode**:
```
FUNCTION getStudentFines(studentId)
    INPUT: studentId (UUID)
    OUTPUT: {
        totalFine: number,
        pendingFine: number,
        paidFine: number,
        fineRecords: fine[]
    }
    
    TRY
        LOG "[USER SERVICE] Getting fines for student: " + 
            studentId
        
        // Step 1: Get all fine records for student
        fineRecords = CALL supabase.from('fine_records')
                         .select('*')
                         .eq('student_id', studentId)
                         .order('created_at', DESC)
        
        // Step 2: Calculate totals
        totalFine = 0
        pendingFine = 0
        paidFine = 0
        
        FOR EACH record IN fineRecords
            totalFine = totalFine + record.fine_amount
            
            IF record.status === 'pending' THEN
                pendingFine = pendingFine + 
                             (record.fine_amount - 
                              record.paid_amount)
            ELSE IF record.status === 'paid' THEN
                paidFine = paidFine + record.paid_amount
            END IF
        END FOR
        
        LOG "[USER SERVICE] Total fine: ₹" + totalFine + 
            ", Pending: ₹" + pendingFine
        
        RETURN {
            totalFine: totalFine,
            pendingFine: pendingFine,
            paidFine: paidFine,
            fineRecords: fineRecords
        }
        
    CATCH error
        LOG_ERROR "Get fines error: " + error.message
        RETURN {
            totalFine: 0,
            pendingFine: 0,
            paidFine: 0,
            fineRecords: []
        }
    END TRY
END FUNCTION
```

---

## API Reference

### Base URL
```
https://dnagdohafseqvqrgmxkt.supabase.co/rest/v1
```

### Authentication
All requests (except sign up and sign in) require:
```
Authorization: Bearer <JWT_TOKEN>
```

---

### Authentication Endpoints

#### 1. Sign Up (Student)
```
POST /auth/v1/signup
Content-Type: application/json

Request Body:
{
    "email": "student@college.ac.in",
    "password": "securePassword123"
}

Response (201 Created):
{
    "user": {
        "id": "uuid-string",
        "email": "student@college.ac.in",
        "user_metadata": {},
        "created_at": "2026-02-16T10:00:00Z"
    },
    "session": {
        "access_token": "jwt-token",
        "refresh_token": "refresh-token",
        "expires_in": 3600,
        "expires_at": 1708086000
    }
}

Response (400 Bad Request):
{
    "error": {
        "message": "User already exists"
    }
}
```

#### 2. Sign In
```
POST /auth/v1/token?grant_type=password
Content-Type: application/json

Request Body:
{
    "email": "student@college.ac.in",
    "password": "securePassword123"
}

Response (200 OK):
{
    "access_token": "jwt-token",
    "token_type": "bearer",
    "expires_in": 3600,
    "refresh_token": "refresh-token",
    "user": {
        "id": "uuid-string",
        "email": "student@college.ac.in",
        "email_confirmed_at": "2026-02-16T10:00:00Z",
        "user_metadata": {}
    }
}

Response (401 Unauthorized):
{
    "error": {
        "message": "Invalid credentials"
    }
}
```

#### 3. Sign Out
```
POST /auth/v1/logout
Authorization: Bearer <JWT_TOKEN>

Response (204 No Content):
(Empty body)
```

#### 4. Get Current User
```
GET /auth/v1/user
Authorization: Bearer <JWT_TOKEN>

Response (200 OK):
{
    "id": "uuid-string",
    "email": "student@college.ac.in",
    "email_confirmed_at": "2026-02-16T10:00:00Z",
    "user_metadata": {}
}

Response (401 Unauthorized):
{
    "error": {
        "message": "Invalid token"
    }
}
```

---

### Book Endpoints

#### 1. Get All Books
```
GET /rest/v1/books
Authorization: Bearer <JWT_TOKEN>

Query Parameters:
- limit: number (default 50)
- offset: number (default 0)
- order: 'title.asc' | 'title.desc' | 'created_at.desc'

Response (200 OK):
[
    {
        "id": "uuid-1",
        "title": "The Great Gatsby",
        "author": "F. Scott Fitzgerald",
        "isbn": "978-0743273565",
        "category": "Fiction",
        "description": "A classic American novel",
        "cover_url": "https://storage.../cover.jpg",
        "total_count": 5,
        "available_count": 3,
        "created_at": "2026-02-16T10:00:00Z",
        "updated_at": "2026-02-16T10:00:00Z"
    },
    ...
]

Response (401 Unauthorized):
{
    "error": {
        "message": "Unauthorized"
    }
}
```

#### 2. Search Books
```
GET /rest/v1/books?title=ilike.%Gatsby%
Authorization: Bearer <JWT_TOKEN>

Response (200 OK):
[
    {
        "id": "uuid-1",
        "title": "The Great Gatsby",
        ...
    }
]
```

#### 3. Add Book (Librarian Only)
```
POST /rest/v1/books
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

Request Body:
{
    "title": "New Book Title",
    "author": "Author Name",
    "isbn": "978-1234567890",
    "category": "Fiction",
    "description": "Book description",
    "total_count": 5,
    "available_count": 5
}

Response (201 Created):
{
    "id": "new-uuid",
    "title": "New Book Title",
    ...
}

Response (403 Forbidden):
{
    "error": {
        "message": "Only librarians can add books"
    }
}
```

#### 4. Update Book (Librarian Only)
```
PATCH /rest/v1/books?id=eq.uuid-string
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

Request Body:
{
    "title": "Updated Title",
    "available_count": 4
}

Response (200 OK):
[
    {
        "id": "uuid-1",
        "title": "Updated Title",
        ...
    }
]
```

#### 5. Delete Book (Librarian Only)
```
DELETE /rest/v1/books?id=eq.uuid-string
Authorization: Bearer <JWT_TOKEN>

Response (204 No Content):
(Empty body)

Response (403 Forbidden):
{
    "error": {
        "message": "Only librarians can delete books"
    }
}
```

---

### Book Issue Endpoints

#### 1. Issue Book (Student)
```
POST /rest/v1/book_issues
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

Request Body:
{
    "student_id": "student-uuid",
    "book_id": "book-uuid",
    "issue_date": "2026-02-16T10:00:00Z",
    "due_date": "2026-03-02T10:00:00Z"
}

Response (201 Created):
{
    "id": "issue-uuid",
    "student_id": "student-uuid",
    "book_id": "book-uuid",
    "issue_date": "2026-02-16T10:00:00Z",
    "due_date": "2026-03-02T10:00:00Z",
    "return_date": null,
    "fine_amount": 0
}

Response (400 Bad Request):
{
    "error": {
        "message": "Book is not available"
    }
}
```

#### 2. Return Book (Student)
```
PATCH /rest/v1/book_issues?id=eq.issue-uuid
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

Request Body:
{
    "return_date": "2026-03-05T10:00:00Z",
    "fine_amount": 30
}

Response (200 OK):
{
    "id": "issue-uuid",
    "student_id": "student-uuid",
    "book_id": "book-uuid",
    "issue_date": "2026-02-16T10:00:00Z",
    "due_date": "2026-03-02T10:00:00Z",
    "return_date": "2026-03-05T10:00:00Z",
    "fine_amount": 30
}
```

#### 3. Get Student Issues
```
GET /rest/v1/book_issues?student_id=eq.student-uuid&select=*
Authorization: Bearer <JWT_TOKEN>

Response (200 OK):
[
    {
        "id": "issue-uuid-1",
        "student_id": "student-uuid",
        "book_id": "book-uuid",
        ...
    },
    ...
]
```

---

### Fine Management Endpoints

#### 1. Get Student Fines
```
GET /rest/v1/fine_records?student_id=eq.student-uuid
Authorization: Bearer <JWT_TOKEN>

Response (200 OK):
[
    {
        "id": "fine-uuid-1",
        "student_id": "student-uuid",
        "issue_id": "issue-uuid",
        "fine_amount": 30,
        "paid_amount": 0,
        "status": "pending",
        "created_at": "2026-02-16T10:00:00Z"
    },
    ...
]
```

#### 2. Get All Overdue Books (Librarian)
```
GET /rest/v1/book_issues?return_date=is.null&due_date=lt.NOW()
Authorization: Bearer <JWT_TOKEN>

Response (200 OK):
[
    {
        "id": "issue-uuid",
        "student_id": "student-uuid",
        "book_id": "book-uuid",
        "issue_date": "2026-02-01T00:00:00Z",
        "due_date": "2026-02-15T00:00:00Z",
        "return_date": null,
        "fine_amount": 100
    },
    ...
]
```

---

## Technology Stack

### Frontend Technologies

#### React 18
- **Version**: 18.x
- **Purpose**: UI framework, component rendering
- **Key Features**: Hooks (useState, useEffect), JSX syntax
- **Usage**: All UI components, state management

#### Vite
- **Version**: Latest
- **Purpose**: Build tool and development server
- **Key Features**: 
  - Fast HMR (Hot Module Replacement)
  - Optimized build output
  - Lightning-fast dev server
- **Usage**: Development and production builds

#### React Router v6
- **Purpose**: Client-side routing
- **Key Features**:
  - `useNavigate()` hook for programmatic navigation
  - `<Route>` components for defining routes
  - Protected route patterns
- **Usage**: Navigation between Login, Dashboard, Landing pages

#### Tailwind CSS
- **Version**: 3.x
- **Purpose**: Utility-first CSS framework
- **Key Classes**:
  - `bg-gradient-to-br` - Gradient backgrounds
  - `flex items-center justify-center` - Flexbox layout
  - `rounded-lg shadow-lg` - Styling
- **Usage**: All styling and responsive design

#### Framer Motion
- **Purpose**: Animation library
- **Key Features**:
  - `motion.div` - Animated container
  - `animate` - Animation properties
  - `whileHover` - Hover animations
  - `whileTap` - Click animations
- **Usage**: Smooth page transitions, button animations

#### Lucide React
- **Purpose**: Icon library
- **Icons Used**: Mail, Lock, LogIn, Book, Plus, Trash, Edit
- **Usage**: UI icons for better UX

---

### Backend Technologies

#### Supabase
- **Type**: Backend-as-a-Service (BaaS)
- **Components**:
  - **Auth**: Email/password authentication with JWT
  - **Database**: PostgreSQL relational database
  - **Realtime**: WebSocket subscriptions
  - **Storage**: Cloud storage for files
- **Features**:
  - Row-Level Security (RLS) policies
  - Real-time database subscriptions
  - Automatic backups
  - Built-in scalability

#### PostgreSQL (Database)
- **Version**: 13+
- **Tables**:
  - `users` - User accounts
  - `books` - Book catalog
  - `book_issues` - Transactions
  - `fine_records` - Fine tracking
  - `librarians` - Librarian metadata
  - `notifications` - User notifications
- **Features**:
  - UUID primary keys
  - Foreign key constraints
  - Indexes for performance
  - Triggers for auto-timestamps

#### Supabase Auth (JWT)
- **Token Type**: JWT (JSON Web Token)
- **Token Lifespan**: 1 hour
- **Refresh Token**: Automatic refresh
- **Claims Include**:
  - `sub` - User ID
  - `email` - User email
  - `email_confirmed_at` - Email verification status
- **Usage**: Sent with every API request in Authorization header

---

### Development Environment

#### Node.js
- **Version**: 16.x or higher
- **Package Manager**: npm or yarn
- **Usage**: Local development, build processes

#### npm Scripts
```json
{
  "scripts": {
    "dev": "vite",                    // Start dev server
    "build": "vite build",             // Production build
    "preview": "vite preview",         // Preview production build
    "lint": "eslint src"               // Code linting
  }
}
```

---

### HTTP Methods & REST Principles

#### Methods Used
- **GET**: Retrieve resources (books, issues)
- **POST**: Create new resources (sign up, issue book)
- **PATCH**: Update existing resources (return book, edit book)
- **DELETE**: Remove resources (delete book)

#### Response Codes
- **200 OK**: Successful GET, PATCH
- **201 Created**: Successful POST
- **204 No Content**: Successful DELETE
- **400 Bad Request**: Invalid input
- **401 Unauthorized**: Missing/invalid token
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

---

## Installation & Deployment

### Prerequisites
- Node.js 16+ and npm
- Supabase account (free tier available)
- Git for version control
- Code editor (VS Code recommended)

### Local Installation

#### 1. Clone Repository
```bash
git clone <repository-url>
cd library_demo
```

#### 2. Install Dependencies
```bash
npm install
```

#### 3. Create Environment File
Create `.env.local` file in root directory:
```
VITE_SUPABASE_URL=https://dnagdohafseqvqrgmxkt.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

#### 4. Start Development Server
```bash
npm run dev
```

Visit `http://localhost:5173` to see the app.

#### 5. Build for Production
```bash
npm run build
```

Output files are in `/dist` directory.

### Production Deployment

#### Deploy to Vercel
1. Connect GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

#### Deploy to Netlify
1. Connect GitHub repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Set environment variables
5. Deploy

#### Deploy to AWS S3 + CloudFront
1. Build: `npm run build`
2. Upload `/dist` to S3 bucket
3. Configure CloudFront distribution
4. Set custom domain in Route 53

---

## Testing & Quality Assurance

### Console Logging
Every action is logged with prefixes:
- `[AUTH]` - Authentication operations
- `[BOOK SERVICE]` - Book operations
- `[ISSUE SERVICE]` - Issue operations
- `[USER SERVICE]` - User operations
- `[APP]` - Application-level events
- `[LOGIN PAGE]` - Login page events

### Browser DevTools
1. Open F12 (Developer Tools)
2. Go to Console tab
3. Filter by prefix (e.g., `[AUTH]`)
4. Monitor all operations in real-time

### Common Test Cases

#### Test Student Login
```
1. Go to /login/student
2. Enter: student@college.ac.in / student123
3. Click Sign In
4. Verify: Dashboard loads with user name
5. Check console: [APP] Auth state changed: SIGNED_IN
```

#### Test Book Search
```
1. Go to Student Dashboard
2. Enter "Gatsby" in search box
3. Select "Title" search type
4. Click Search
5. Verify: "The Great Gatsby" appears in results
```

#### Test Book Issue
```
1. Click on any book
2. Click "Issue Book" button
3. Verify: Book added to "My Issues"
4. Check console: Fine calculations work
```

---

## Troubleshooting

### Issue: Login hanging with "Signing In..."
- **Cause**: Supabase client slow to respond
- **Solution**: Refresh page, check internet connection
- **Check**: Browser console for [AUTH] logs

### Issue: Book search returns empty
- **Cause**: Exact match required
- **Solution**: Try partial search term
- **Check**: Database has books in 'books' table

### Issue: Fine calculation not showing
- **Cause**: Return date not older than due date
- **Solution**: Test with overdue book (>14 days)
- **Check**: book_issues.return_date is set

### Issue: 401 Unauthorized errors
- **Cause**: JWT token expired or missing
- **Solution**: Log out and log back in
- **Check**: Browser sends Authorization header

---

## Conclusion

EduCore is a comprehensive, modern Library Management System built with cutting-edge technologies. The architecture separates concerns between frontend, service layer, and backend, ensuring maintainability and scalability. Every operation is logged and documented for easy debugging and audit trails.

**Key Strengths**:
✅ Fully functional authentication system
✅ Real-time book availability updates
✅ Automatic fine calculation
✅ Role-based access control
✅ Comprehensive API documentation
✅ Professional error handling
✅ Mobile-responsive design
✅ Production-ready deployment

**Future Enhancements**:
- Email notifications
- SMS alerts for due dates
- Advanced analytics dashboard
- Mobile app (React Native)
- Payment gateway integration
- Book recommendations
- User ratings and reviews

---

## Document Information

**Document Version**: 1.0  
**Last Updated**: February 16, 2026  
**Authors**: Educational Technology Team  
**Status**: Published  
**Confidentiality**: Internal Use  

---

**End of Documentation**

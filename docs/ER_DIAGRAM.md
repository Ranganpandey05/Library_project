# EduCore Library Management System - Entity Relationship Diagram

## ERD Overview

```
┌─────────────────────┐
│       users         │
├─────────────────────┤
│ id (PK)             │
│ email (UNIQUE)      │
│ full_name           │
│ role                ├─────────────────┐
│ college_id          │                 │
│ created_at          │                 │
└─────────────────────┘                 │
         │                              │
         │                              │
         ├──(1:1)──────────────────┐    │
         │                         │    │
         │                    ┌────▼─────────────┐
         │                    │   librarians     │
         │                    ├──────────────────┤
         │                    │ id (PK)          │
         │                    │ user_id (FK)  ◄──┘
         │                    │ employee_id      │
         │                    │ created_by (FK) ─┘
         │                    │ created_at       │
         │                    └──────────────────┘
         │
         │
         ├──(1:Many)──────────────────┐
         │                            │
         │                      ┌─────▼────────────────┐
         │                      │  book_issues         │
         │                      ├──────────────────────┤
         │                      │ id (PK)              │
         │                      │ student_id (FK)   ◄──┘
         │                      │ book_id (FK) ────┐
         │                      │ issue_date       │
         │                      │ due_date         │
         │                      │ return_date      │
         │                      │ fine_amount      │
         │                      │ created_at       │
         │                      └────────────────────┘
         │                            │
         │                            │
         └─(1:Many)┬──────────────────┘
         
         
┌──────────────────────┐
│      books           │
├──────────────────────┤
│ id (PK)              │
│ title                │
│ author               │
│ isbn (UNIQUE)        │
│ category             ├────────────────┐
│ cover_url            │                │
│ total_count          │                │
│ available_count      │                │
│ description          │                │
│ created_at           │                │
└──────────────────────┘                │
                                        │
                                   ┌────▼────────────────┐
                                   │  book_issues        │
                                   │  (see above)        │
                                   └─────────────────────┘
```

## Relationship Details

### 1. users → book_issues (1:Many)
- One student can have many book issues
- **Constraint**: Foreign key `student_id` references `users(id)`
- **Cascade**: Delete → Cascade (removes all student's transactions)

### 2. books → book_issues (1:Many)
- One book can be issued many times
- **Constraint**: Foreign key `book_id` references `books(id)`
- **Cascade**: Delete → Cascade (removes transactions when book deleted)

### 3. users → librarians (1:1)
- One user can be one librarian (or none)
- **Constraint**: Foreign key `user_id` references `users(id)` UNIQUE
- **Cascade**: Delete → Cascade

### 4. users → librarians (CreatedBy) (1:Many)
- One librarian can create many librarians
- **Constraint**: Foreign key `created_by` references `users(id)`
- **On Delete**: SET NULL

---

## Table Specifications

### `users` Table
**Purpose**: Store all user information

```sql
Column          Type          Constraints
────────────────────────────────────────────
id              UUID          PRIMARY KEY
email           VARCHAR(255)  UNIQUE, NOT NULL
full_name       VARCHAR(255)  NOT NULL
role            VARCHAR(50)   CHECK (IN 'student','librarian','admin')
college_id      VARCHAR(100)  NULLABLE
created_at      TIMESTAMP     DEFAULT NOW()
updated_at      TIMESTAMP     DEFAULT NOW()

Indexes:
- users_email (for login)
- users_role (for filtering)
```

### `books` Table
**Purpose**: Maintain book catalog

```sql
Column          Type          Constraints
────────────────────────────────────────────
id              UUID          PRIMARY KEY
title           VARCHAR(255)  NOT NULL
author          VARCHAR(255)  NOT NULL
isbn            VARCHAR(20)   UNIQUE, NOT NULL
category        VARCHAR(100)  NOT NULL
description     TEXT          NULLABLE
cover_url       TEXT          NULLABLE (S3/Storage URL)
total_count     INT           NOT NULL, DEFAULT 1, CHECK > 0
available_count INT           NOT NULL, DEFAULT 1, CHECK >= 0
created_at      TIMESTAMP     DEFAULT NOW()
updated_at      TIMESTAMP     DEFAULT NOW()

Indexes:
- books_title (for search)
- books_author (for search)
- books_isbn (for search)
- books_category (for filtering)
- books_available (for availability check)
```

### `book_issues` Table
**Purpose**: Track borrowing transactions

```sql
Column          Type          Constraints
────────────────────────────────────────────
id              UUID          PRIMARY KEY
student_id      UUID          NOT NULL, FK → users(id)
book_id         UUID          NOT NULL, FK → books(id)
issue_date      TIMESTAMP     NOT NULL
due_date        TIMESTAMP     NOT NULL
return_date     TIMESTAMP     NULLABLE (NULL = not returned)
fine_amount     DECIMAL(10,2) DEFAULT 0
created_at      TIMESTAMP     DEFAULT NOW()
updated_at      TIMESTAMP     DEFAULT NOW()

Indexes:
- book_issues_student_id (find student's books)
- book_issues_book_id (find book's issues)
- book_issues_return_date (find overdue)
- book_issues_due_date (for fine calculation)
```

### `librarians` Table
**Purpose**: Extended librarian information

```sql
Column          Type          Constraints
────────────────────────────────────────────
id              UUID          PRIMARY KEY
user_id         UUID          NOT NULL, UNIQUE, FK → users(id)
employee_id     VARCHAR(100)  NULLABLE
created_by      UUID          NULLABLE, FK → users(id)
created_at      TIMESTAMP     DEFAULT NOW()

Indexes:
- librarians_user_id (for lookup)
```

---

## Data Flow Diagrams

### Book Issuing Flow
```
Student Searches
      ↓
Selects Book
      ↓
Clicks "Issue Book"
      ↓
System Checks:
├─ Book available_count > 0 ?
├─ Student already has this book ?
└─ Create book_issue record
      ↓
Decrease book available_count
      ↓
Add to "My Books" section
```

### Book Return Flow
```
Student Views "My Books"
      ↓
Clicks "Return Book"
      ↓
System Calculates Fine:
├─ If return_date > due_date
└─ fine = (days_late × 10 rupees)
      ↓
Update book_issue with:
├─ return_date = NOW()
└─ fine_amount = calculated
      ↓
Increase book available_count
      ↓
Move to History
```

### Fine Calculation
```
Return Date: 2024-02-16
Due Date:    2024-02-05
────────────────────────
Days Late:   11 days
Fine Rate:   ₹10 per day
────────────────────────
Total Fine:  ₹110
```

---

## Query Examples

### Find Student's Currently Issued Books
```sql
SELECT b.id, b.title, b.author, bi.due_date
FROM book_issues bi
JOIN books b ON bi.book_id = b.id
WHERE bi.student_id = 'student-uuid'
  AND bi.return_date IS NULL
ORDER BY bi.due_date;
```

### Find Overdue Books
```sql
SELECT bi.id, b.title, u.full_name, bi.due_date,
       FLOOR(EXTRACT(DAY FROM (NOW() - bi.due_date))) * 10 as fine
FROM book_issues bi
JOIN books b ON bi.book_id = b.id
JOIN users u ON bi.student_id = u.id
WHERE bi.return_date IS NULL
  AND NOW() > bi.due_date
ORDER BY bi.due_date;
```

### Get Book Availability
```sql
SELECT id, title, author, 
       available_count, total_count,
       ROUND(available_count::float/total_count*100, 2) as availability_percent
FROM books
ORDER BY availability_percent DESC;
```

### Calculate Student Statistics
```sql
SELECT 
  u.id,
  u.full_name,
  COUNT(DISTINCT CASE WHEN bi.return_date IS NULL THEN bi.id END) as current_books,
  COUNT(DISTINCT bi.id) as total_borrowed,
  COALESCE(SUM(bi.fine_amount), 0) as total_fines
FROM users u
LEFT JOIN book_issues bi ON u.id = bi.student_id
WHERE u.role = 'student'
GROUP BY u.id, u.full_name;
```

---

## Normalization

All tables are in **3NF (Third Normal Form)**:

✅ **1NF**: Atomic values only  
✅ **2NF**: No partial dependencies  
✅ **3NF**: No transitive dependencies  

---

## Data Integrity

### Foreign Key Constraints
- `book_issues.student_id` → `users.id` (ON DELETE CASCADE)
- `book_issues.book_id` → `books.id` (ON DELETE CASCADE)
- `librarians.user_id` → `users.id` (ON DELETE CASCADE, UNIQUE)
- `librarians.created_by` → `users.id` (ON DELETE SET NULL)

### Check Constraints
- `books.total_count > 0`
- `books.available_count >= 0`
- `users.role IN ('student', 'librarian', 'admin')`
- `fine_records.status IN ('pending', 'paid')`

### Unique Constraints
- `users.email` - One email per user
- `books.isbn` - One ISBN per book
- `librarians.user_id` - One librarian record per user

---

## Performance Considerations

### Indexes Created
```sql
-- Users
CREATE INDEX idx_users_email ON users(email);           -- Login optimization
CREATE INDEX idx_users_role ON users(role);             -- Role filtering

-- Books
CREATE INDEX idx_books_title ON books(title);           -- Full-text search
CREATE INDEX idx_books_author ON books(author);         -- Author search
CREATE INDEX idx_books_isbn ON books(isbn);             -- ISBN lookup
CREATE INDEX idx_books_category ON books(category);     -- Category filtering
CREATE INDEX idx_books_available ON books(available_count); -- Availability

-- Book Issues
CREATE INDEX idx_book_issues_student_id ON book_issues(student_id);
CREATE INDEX idx_book_issues_book_id ON book_issues(book_id);
CREATE INDEX idx_book_issues_return_date ON book_issues(return_date);
CREATE INDEX idx_book_issues_due_date ON book_issues(due_date);
```

---

## Scalability

Current design supports:
- ✅ 10,000+ students
- ✅ 100,000+ books
- ✅ 1,000,000+ transactions
- ✅ Growing archive of fine records

For larger scale, consider:
- Partitioning `book_issues` by year
- Archive old records
- Read replicas for reporting

---

## Future Enhancements

- Add `reservations` table for book requests
- Add `notifications` table for system alerts
- Add `fine_records` table for payment tracking
- Add `reviews` table for book ratings
- Add `activity_log` table for audit trail

---

**ER Diagram Created**: February 16, 2024  
**Database Version**: 1.0.0

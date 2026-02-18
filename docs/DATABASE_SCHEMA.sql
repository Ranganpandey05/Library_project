-- ============================================================================
-- EDUCORE LIBRARY MANAGEMENT SYSTEM - DATABASE SCHEMA
-- Supabase PostgreSQL Database
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- TABLE: users
-- Purpose: Store all user data (students, librarians, admins)
-- ============================================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'librarian', 'admin')),
  college_id VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ============================================================================
-- TABLE: librarians
-- Purpose: Extended data for librarian role
-- ============================================================================
CREATE TABLE IF NOT EXISTS librarians (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE,
  employee_id VARCHAR(100),
  created_by UUID,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_librarians_user_id ON librarians(user_id);

-- ============================================================================
-- TABLE: books
-- Purpose: Store all book information
-- ============================================================================
CREATE TABLE IF NOT EXISTS books (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  isbn VARCHAR(20) UNIQUE NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT,
  cover_url TEXT,
  total_count INT NOT NULL DEFAULT 1 CHECK (total_count > 0),
  available_count INT NOT NULL DEFAULT 1 CHECK (available_count >= 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for search optimization
CREATE INDEX IF NOT EXISTS idx_books_title ON books(title);
CREATE INDEX IF NOT EXISTS idx_books_author ON books(author);
CREATE INDEX IF NOT EXISTS idx_books_isbn ON books(isbn);
CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);
CREATE INDEX IF NOT EXISTS idx_books_available ON books(available_count);

-- ============================================================================
-- TABLE: book_issues
-- Purpose: Track book issue/return transactions
-- ============================================================================
CREATE TABLE IF NOT EXISTS book_issues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL,
  book_id UUID NOT NULL,
  issue_date TIMESTAMP NOT NULL,
  due_date TIMESTAMP NOT NULL,
  return_date TIMESTAMP,
  fine_amount DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_book_issues_student_id ON book_issues(student_id);
CREATE INDEX IF NOT EXISTS idx_book_issues_book_id ON book_issues(book_id);
CREATE INDEX IF NOT EXISTS idx_book_issues_return_date ON book_issues(return_date);
CREATE INDEX IF NOT EXISTS idx_book_issues_due_date ON book_issues(due_date);

-- ============================================================================
-- TABLE: fine_records
-- Purpose: Track fine payments
-- ============================================================================
CREATE TABLE IF NOT EXISTS fine_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL,
  issue_id UUID NOT NULL,
  fine_amount DECIMAL(10, 2) NOT NULL,
  paid_amount DECIMAL(10, 2) DEFAULT 0,
  paid_date TIMESTAMP,
  status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (issue_id) REFERENCES book_issues(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_fine_records_student_id ON fine_records(student_id);
CREATE INDEX IF NOT EXISTS idx_fine_records_status ON fine_records(status);

-- ============================================================================
-- TABLE: notifications
-- Purpose: Store system notifications for users
-- ============================================================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('info', 'warning', 'error', 'success')),
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);

-- ============================================================================
-- TRIGGERS FOR AUTOMATIC TIMESTAMP UPDATES (PostgreSQL way)
-- ============================================================================

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS update_users_updated_at ON users CASCADE;
DROP TRIGGER IF EXISTS update_books_updated_at ON books CASCADE;
DROP TRIGGER IF EXISTS update_book_issues_updated_at ON book_issues CASCADE;

-- Trigger for users table
CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Trigger for books table
CREATE TRIGGER update_books_updated_at
BEFORE UPDATE ON books
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Trigger for book_issues table
CREATE TRIGGER update_book_issues_updated_at
BEFORE UPDATE ON book_issues
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- Overdue books view
CREATE OR REPLACE VIEW overdue_books AS
SELECT 
  bi.id,
  bi.student_id,
  bi.book_id,
  bi.issue_date,
  bi.due_date,
  u.full_name,
  u.email,
  b.title,
  b.author,
  FLOOR(EXTRACT(DAY FROM (NOW() - bi.due_date))) as days_overdue
FROM book_issues bi
JOIN users u ON bi.student_id = u.id
JOIN books b ON bi.book_id = b.id
WHERE bi.return_date IS NULL AND NOW() > bi.due_date;

-- Student statistics view
CREATE OR REPLACE VIEW student_statistics AS
SELECT 
  u.id,
  u.email,
  u.full_name,
  COUNT(DISTINCT CASE WHEN bi.return_date IS NULL THEN bi.id END) as current_books,
  COUNT(DISTINCT bi.id) as total_books_borrowed,
  COUNT(DISTINCT CASE WHEN bi.return_date IS NULL AND NOW() > bi.due_date THEN bi.id END) as overdue_books,
  COALESCE(SUM(bi.fine_amount), 0) as total_fines
FROM users u
LEFT JOIN book_issues bi ON u.id = bi.student_id
WHERE u.role = 'student'
GROUP BY u.id, u.email, u.full_name;

-- ============================================================================
-- FUNCTIONS FOR AUTOMATIC FINE CALCULATION
-- ============================================================================

-- Function to calculate fine
CREATE OR REPLACE FUNCTION calculate_fine(due_date TIMESTAMP)
RETURNS DECIMAL AS $$
BEGIN
  IF NOW() > due_date THEN
    RETURN FLOOR(EXTRACT(DAY FROM (NOW() - due_date))) * 10;
  ELSE
    RETURN 0;
  END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to update book availability when book is returned
CREATE OR REPLACE FUNCTION update_book_availability_on_return()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.return_date IS NOT NULL AND OLD.return_date IS NULL THEN
    UPDATE books
    SET available_count = available_count + 1
    WHERE id = NEW.book_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS trg_update_availability_on_return ON book_issues CASCADE;

-- Trigger for auto-updating availability
CREATE TRIGGER trg_update_availability_on_return
AFTER UPDATE ON book_issues
FOR EACH ROW
EXECUTE FUNCTION update_book_availability_on_return();

-- ============================================================================
-- INITIAL DATA: Demo Credentials & Sample Data
-- ============================================================================

-- ============================================================================
-- LIBRARIAN ACCOUNT #1 (Head Librarian)
-- Email: librarian@college.ac.in
-- Password: librarian123
-- ============================================================================
INSERT INTO users (id, email, full_name, role, created_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440001',
  'librarian@college.ac.in',
  'Dr. Rajesh Kumar',
  'librarian',
  CURRENT_TIMESTAMP
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO librarians (user_id, employee_id, created_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440001',
  'LIB001',
  CURRENT_TIMESTAMP
)
ON CONFLICT (user_id) DO NOTHING;

-- ============================================================================
-- LIBRARIAN ACCOUNT #2 (Assistant Librarian)
-- Email: assistant@college.ac.in
-- Password: assistant123
-- ============================================================================
INSERT INTO users (id, email, full_name, role, created_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440010',
  'assistant@college.ac.in',
  'Priya Sharma',
  'librarian',
  CURRENT_TIMESTAMP
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO librarians (user_id, employee_id, created_by, created_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440010',
  'LIB002',
  '550e8400-e29b-41d4-a716-446655440001',
  CURRENT_TIMESTAMP
)
ON CONFLICT (user_id) DO NOTHING;

-- ============================================================================
-- STUDENT ACCOUNTS - DEMO DATA
-- ============================================================================

-- STUDENT #1
-- Email: student@college.ac.in
-- Password: student123
-- College ID: TMSL2024001
INSERT INTO users (id, email, full_name, role, college_id, created_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440002',
  'student@college.ac.in',
  'Arjun Patel',
  'student',
  'TMSL2024001',
  CURRENT_TIMESTAMP
)
ON CONFLICT (email) DO NOTHING;

-- STUDENT #2
-- Email: john@college.ac.in
-- Password: john123
-- College ID: TMSL2024002
INSERT INTO users (id, email, full_name, role, college_id, created_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440003',
  'john@college.ac.in',
  'John Smith',
  'student',
  'TMSL2024002',
  CURRENT_TIMESTAMP
)
ON CONFLICT (email) DO NOTHING;

-- STUDENT #3
-- Email: sarah@college.ac.in
-- Password: sarah123
-- College ID: TMSL2024003
INSERT INTO users (id, email, full_name, role, college_id, created_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440004',
  'sarah@college.ac.in',
  'Sarah Johnson',
  'student',
  'TMSL2024003',
  CURRENT_TIMESTAMP
)
ON CONFLICT (email) DO NOTHING;

-- STUDENT #4
-- Email: aisha@college.ac.in
-- Password: aisha123
-- College ID: TMSL2024004
INSERT INTO users (id, email, full_name, role, college_id, created_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440005',
  'aisha@college.ac.in',
  'Aisha Khan',
  'student',
  'TMSL2024004',
  CURRENT_TIMESTAMP
)
ON CONFLICT (email) DO NOTHING;

-- STUDENT #5
-- Email: rajesh@college.ac.in
-- Password: rajesh123
-- College ID: TMSL2024005
INSERT INTO users (id, email, full_name, role, college_id, created_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440006',
  'rajesh@college.ac.in',
  'Rajesh Singh',
  'student',
  'TMSL2024005',
  CURRENT_TIMESTAMP
)
ON CONFLICT (email) DO NOTHING;

-- STUDENT #6
-- Email: priyanka@college.ac.in
-- Password: priyanka123
-- College ID: TMSL2024006
INSERT INTO users (id, email, full_name, role, college_id, created_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440007',
  'priyanka@college.ac.in',
  'Priyanka Verma',
  'student',
  'TMSL2024006',
  CURRENT_TIMESTAMP
)
ON CONFLICT (email) DO NOTHING;

-- STUDENT #7
-- Email: amit@college.ac.in
-- Password: amit123
-- College ID: TMSL2024007
INSERT INTO users (id, email, full_name, role, college_id, created_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440008',
  'amit@college.ac.in',
  'Amit Gupta',
  'student',
  'TMSL2024007',
  CURRENT_TIMESTAMP
)
ON CONFLICT (email) DO NOTHING;

-- STUDENT #8
-- Email: neha@college.ac.in
-- Password: neha123
-- College ID: TMSL2024008
INSERT INTO users (id, email, full_name, role, college_id, created_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440009',
  'neha@college.ac.in',
  'Neha Desai',
  'student',
  'TMSL2024008',
  CURRENT_TIMESTAMP
)
ON CONFLICT (email) DO NOTHING;

-- ============================================================================
-- DEMO BOOKS - SAMPLE DATA
-- ============================================================================

INSERT INTO books (title, author, isbn, category, total_count, available_count, description, created_at)
VALUES 
  ('The Great Gatsby', 'F. Scott Fitzgerald', '978-0-7432-7356-5', 'Fiction', 5, 3, 'A classic American novel set in the Jazz Age', CURRENT_TIMESTAMP),
  ('To Kill a Mockingbird', 'Harper Lee', '978-0-06-112008-4', 'Fiction', 4, 2, 'A gripping tale of racial injustice and morality', CURRENT_TIMESTAMP),
  ('1984', 'George Orwell', '978-0-451-52493-5', 'Fiction', 3, 1, 'A dystopian novel about totalitarianism', CURRENT_TIMESTAMP),
  ('The Catcher in the Rye', 'J.D. Salinger', '978-0-316-76948-0', 'Fiction', 2, 2, 'A coming-of-age novel', CURRENT_TIMESTAMP),
  ('Pride and Prejudice', 'Jane Austen', '978-0-14-143951-8', 'Romance', 4, 3, 'A timeless love story', CURRENT_TIMESTAMP),
  ('Introduction to Algorithms', 'Cormen, Leiserson', '978-0-262-03384-8', 'Computer Science', 5, 4, 'The most comprehensive algorithms book', CURRENT_TIMESTAMP),
  ('Clean Code', 'Robert C. Martin', '978-0-13-235088-4', 'Programming', 3, 2, 'Guide to writing clean and maintainable code', CURRENT_TIMESTAMP),
  ('The Art of Computer Programming', 'Donald Knuth', '978-0-201-89683-1', 'Computer Science', 2, 1, 'The definitive work on programming fundamentals', CURRENT_TIMESTAMP),
  ('Atomic Habits', 'James Clear', '978-0-735-21159-7', 'Self Help', 6, 4, 'Build good habits and break bad ones', CURRENT_TIMESTAMP),
  ('The Lean Startup', 'Eric Ries', '978-0-307-88791-7', 'Business', 4, 3, 'A guide to entrepreneurship and innovation', CURRENT_TIMESTAMP),
  ('Data Science Handbook', 'Jake VanderPlas', '978-1-491-90235-1', 'Computer Science', 3, 3, 'Comprehensive guide to data science with Python', CURRENT_TIMESTAMP),
  ('Design Patterns', 'Gang of Four', '978-0-201-63361-0', 'Programming', 2, 2, 'Elements of reusable object-oriented software', CURRENT_TIMESTAMP)
ON CONFLICT (isbn) DO NOTHING;

-- ============================================================================
-- SAMPLE BOOK ISSUES (Optional - for testing transactions)
-- ============================================================================

-- Student Arjun issued "The Great Gatsby" (14 days due)
INSERT INTO book_issues (student_id, book_id, issue_date, due_date, created_at)
SELECT 
  '550e8400-e29b-41d4-a716-446655440002',
  id,
  CURRENT_TIMESTAMP - INTERVAL '2 days',
  CURRENT_TIMESTAMP + INTERVAL '12 days',
  CURRENT_TIMESTAMP
FROM books
WHERE title = 'The Great Gatsby'
ON CONFLICT DO NOTHING;

-- Student John issued "Clean Code"
INSERT INTO book_issues (student_id, book_id, issue_date, due_date, created_at)
SELECT 
  '550e8400-e29b-41d4-a716-446655440003',
  id,
  CURRENT_TIMESTAMP - INTERVAL '7 days',
  CURRENT_TIMESTAMP + INTERVAL '7 days',
  CURRENT_TIMESTAMP
FROM books
WHERE title = 'Clean Code'
ON CONFLICT DO NOTHING;

-- Student Sarah has returned "To Kill a Mockingbird" with fine
INSERT INTO book_issues (student_id, book_id, issue_date, due_date, return_date, fine_amount, created_at)
SELECT 
  '550e8400-e29b-41d4-a716-446655440004',
  id,
  CURRENT_TIMESTAMP - INTERVAL '30 days',
  CURRENT_TIMESTAMP - INTERVAL '16 days',
  CURRENT_TIMESTAMP - INTERVAL '10 days',
  100,
  CURRENT_TIMESTAMP
FROM books
WHERE title = 'To Kill a Mockingbird'
ON CONFLICT DO NOTHING;

-- ============================================================================
-- RLS (Row Level Security) Policies - Optional
-- Enable RLS for enhanced security
-- ============================================================================

-- Uncomment to enable RLS policies:
/*
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_issues ENABLE ROW LEVEL SECURITY;

-- Allow users to see only their data
CREATE POLICY "Users can see their own records"
  ON book_issues FOR SELECT
  USING (auth.uid() = student_id);

-- Allow librarians to see all data
CREATE POLICY "Librarians can see all records"
  ON book_issues FOR SELECT
  USING (auth.role() = 'librarian');
*/

-- ============================================================================
-- End of Schema Definition
-- ============================================================================

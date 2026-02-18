## 🔐 EduCore Library Management System - Login Credentials

### ⚠️ IMPORTANT: How Supabase Auth Works

**Note:** The users in the database are metadata. To actually login, you need to:

1. Create Supabase Auth accounts with the SAME email and passwords below
2. Follow the "Setup Supabase Auth" section at the bottom of this file

---

## 👨‍💼 LIBRARIAN ACCOUNTS

### Head Librarian (Can add more librarians)
```
Email:    librarian@college.ac.in
Password: librarian123
Name:     Dr. Rajesh Kumar
Employee: LIB001
```
✅ **Use this to test librarian features**

### Assistant Librarian (Can add more librarians)
```
Email:    assistant@college.ac.in
Password: assistant123
Name:     Priya Sharma
Employee: LIB002
(Created by: Head Librarian)
```

---

## 👨‍🎓 STUDENT ACCOUNTS

### Student #1
```
Email:      student@college.ac.in
Password:   student123
Name:       Arjun Patel
College ID: TMSL2024001
```
✅ **Use this to test student features**

### Student #2
```
Email:      john@college.ac.in
Password:   john123
Name:       John Smith
College ID: TMSL2024002
```

### Student #3
```
Email:      sarah@college.ac.in
Password:   sarah123
Name:       Sarah Johnson
College ID: TMSL2024003
```

### Student #4
```
Email:      aisha@college.ac.in
Password:   aisha123
Name:       Aisha Khan
College ID: TMSL2024004
```

### Student #5
```
Email:      rajesh@college.ac.in
Password:   rajesh123
Name:       Rajesh Singh
College ID: TMSL2024005
```

### Student #6
```
Email:      priyanka@college.ac.in
Password:   priyanka123
Name:       Priyanka Verma
College ID: TMSL2024006
```

### Student #7
```
Email:      amit@college.ac.in
Password:   amit123
Name:       Amit Gupta
College ID: TMSL2024007
```

### Student #8
```
Email:      neha@college.ac.in
Password:   neha123
Name:       Neha Desai
College ID: TMSL2024008
```

---

## 📚 SAMPLE BOOKS IN DATABASE

1. **The Great Gatsby** - F. Scott Fitzgerald (5 copies, 3 available)
2. **To Kill a Mockingbird** - Harper Lee (4 copies, 2 available)
3. **1984** - George Orwell (3 copies, 1 available)
4. **The Catcher in the Rye** - J.D. Salinger (2 copies, 2 available)
5. **Pride and Prejudice** - Jane Austen (4 copies, 3 available)
6. **Introduction to Algorithms** - Cormen, Leiserson (5 copies, 4 available)
7. **Clean Code** - Robert C. Martin (3 copies, 2 available)
8. **The Art of Computer Programming** - Donald Knuth (2 copies, 1 available)
9. **Atomic Habits** - James Clear (6 copies, 4 available)
10. **The Lean Startup** - Eric Ries (4 copies, 3 available)
11. **Data Science Handbook** - Jake VanderPlas (3 copies, 3 available)
12. **Design Patterns** - Gang of Four (2 copies, 2 available)

---

## ⚡ QUICK TESTING FLOW

### Test as Librarian
```
1. Go to app home page
2. Click "Librarian Login"
3. Enter: librarian@college.ac.in / librarian123
4. Expected: Librarian Dashboard opens
5. Try:
   - Add a new book
   - Upload book cover
   - Click "Add Librarian" to create new librarian with Gmail
   - View all students and transactions
   - Check overdue books
```

### Test as Student
```
1. Go to app home page
2. Click "Student Login"
3. Enter: student@college.ac.in / student123
4. Expected: Student Dashboard opens
5. Try:
   - Search for books
   - Issue a book
   - Go to "My Books" tab
   - Return the book
   - Check history
```

### Test Student Signup
```
1. Go to app home page
2. Click "New Student? Sign Up"
3. Fill form with details
4. Create account
5. Use new email/password to login
```

---

## 🔧 SETUP SUPABASE AUTH (Must Do This!)

After running the SQL schema, you need to create Supabase Auth accounts. Here's how:

### For Each User (Librarians & Students):

1. **Go to Supabase Dashboard**
   - Click on your project
   - Go to **Authentication** > **Users** (left sidebar)

2. **Click "Add User"** button (or similar)

3. **Create Auth Account**
   - Email: `librarian@college.ac.in` (for example)
   - Password: `librarian123`
   - Uncheck "Auto Confirm User" (if you want them to verify email first)
   - Click "Create User"

4. **Repeat for all credentials listed above**

5. **Verify Auth Trigger**
   - The users table in SQL should auto-sync when you create them
   - If not, they're still created in both places by the schema

### ✅ You'll know it works when:
- Can login on the app with the credentials
- Console shows "[AUTH] User signed in: email@college.ac.in"
- Dashboard appears after login

---

## 🎯 Create Gmail-based Librarian (After Initial Setup)

Once you can login as the Head Librarian:

1. **Login as Librarian**
   - Email: librarian@college.ac.in
   - Password: librarian123

2. **Go to Dashboard**

3. **Click "Add Librarian" button**
   - Enter new librarian email (can be Gmail)
   - Enter password
   - Enter full name
   - Click "Create Librarian"

4. **New librarian can immediately login** with those credentials

---

## 📝 Important Notes

### Password Security
- Change these demo passwords in production!
- Use strong passwords (8+ characters)
- Don't share credentials

### Database vs Auth
- **Database (users table)**: Stores user profile data
- **Supabase Auth**: Handles password verification
- Both sync automatically when you create accounts

### Testing
- Use the credentials to thoroughly test
- Check browser console (F12) for logs
- Each action should log to console

### Troubleshooting Login
If login fails:
1. Check Supabase Auth account exists (Authentication > Users)
2. Verify email matches exactly
3. Check password is correct
4. Check browser console (F12) for error details
5. Try clearing browser cache
6. Check Supabase project is active

---

## 🚀 Ready to Test!

1. Run the updated DATABASE_SCHEMA.sql in Supabase
2. Create Supabase Auth accounts for each credential
3. Run the React app: `npm run dev`
4. Login with any credential above
5. Check console (F12) to verify actions
6. Test all features

---

**Last Updated**: February 16, 2024  
**Schema Version**: v2.0 (PostgreSQL Fixed)

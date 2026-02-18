import supabase from '../config/supabase';

/**
 * Book Issue/Transaction Service
 * Handles book issuance, returns, and fine calculation with console logging
 */

export const issueService = {
  /**
   * Issue a book to a student
   */
  async issueBook(studentId, bookId, dueDays = 14) {
    try {
      console.log('[ISSUE] Issuing book:', { studentId, bookId, dueDays });

      // Check if student already has this book issued
      const { data: existingIssue } = await supabase
        .from('book_issues')
        .select('id')
        .eq('student_id', studentId)
        .eq('book_id', bookId)
        .is('return_date', null)
        .single();

      if (existingIssue) {
        throw new Error('Student already has this book issued');
      }

      // Get book details
      const { data: book } = await supabase
        .from('books')
        .select('*')
        .eq('id', bookId)
        .single();

      if (!book || book.available_count <= 0) {
        throw new Error('Book not available');
      }

      // Create issue record
      const issueDate = new Date();
      const dueDate = new Date(issueDate);
      dueDate.setDate(dueDate.getDate() + dueDays);

      const { data: issueData, error: issueError } = await supabase
        .from('book_issues')
        .insert({
          student_id: studentId,
          book_id: bookId,
          issue_date: issueDate.toISOString(),
          due_date: dueDate.toISOString(),
        })
        .select();

      if (issueError) {
        console.error('[ISSUE ERROR] Failed to create issue record:', issueError.message);
        throw issueError;
      }

      // Update book availability
      const { error: updateError } = await supabase
        .from('books')
        .update({ available_count: book.available_count - 1 })
        .eq('id', bookId);

      if (updateError) {
        console.error('[ISSUE ERROR] Failed to update book count:', updateError.message);
        throw updateError;
      }

      console.log('[ISSUE] Book issued successfully:', issueData[0].id);
      return issueData[0];
    } catch (error) {
      console.error('[ISSUE ERROR] Issue book failed:', error);
      throw error;
    }
  },

  /**
   * Return a book
   */
  async returnBook(issueId) {
    try {
      console.log('[ISSUE] Returning book with issue ID:', issueId);

      // Get issue details
      const { data: issue } = await supabase
        .from('book_issues')
        .select('*, books(*)')
        .eq('id', issueId)
        .single();

      if (!issue) {
        throw new Error('Issue record not found');
      }

      const returnDate = new Date();
      const dueDate = new Date(issue.due_date);

      // Calculate fine
      let fine = 0;
      if (returnDate > dueDate) {
        const daysLate = Math.floor((returnDate - dueDate) / (1000 * 60 * 60 * 24));
        fine = daysLate * 10; // 10 per day late fee
        console.log('[ISSUE] Fine calculated: ₹', fine, 'for', daysLate, 'days late');
      }

      // Update issue record
      const { data: updatedIssue, error: updateError } = await supabase
        .from('book_issues')
        .update({
          return_date: returnDate.toISOString(),
          fine_amount: fine,
        })
        .eq('id', issueId)
        .select();

      if (updateError) {
        console.error('[ISSUE ERROR] Failed to update issue record:', updateError.message);
        throw updateError;
      }

      // Update book availability
      const { error: bookError } = await supabase
        .from('books')
        .update({ available_count: issue.books.available_count + 1 })
        .eq('id', issue.book_id);

      if (bookError) {
        console.error('[ISSUE ERROR] Failed to update book availability:', bookError.message);
        throw bookError;
      }

      console.log('[ISSUE] Book returned successfully with fine: ₹', fine);
      return { success: true, issueData: updatedIssue[0], fine };
    } catch (error) {
      console.error('[ISSUE ERROR] Return book failed:', error);
      throw error;
    }
  },

  /**
   * Get student's borrowed history
   */
  async getStudentBorrowHistory(studentId) {
    try {
      console.log('[ISSUE] Fetching borrow history for student:', studentId);

      const { data, error } = await supabase
        .from('book_issues')
        .select('*, books(*)')
        .eq('student_id', studentId)
        .order('issue_date', { ascending: false });

      if (error) {
        console.error('[ISSUE ERROR] Failed to fetch history:', error.message);
        throw error;
      }

      console.log('[ISSUE] Fetched', data.length, 'records');
      return data;
    } catch (error) {
      console.error('[ISSUE ERROR] Get history failed:', error);
      throw error;
    }
  },

  /**
   * Get student's currently issued books
   */
  async getStudentIssuedBooks(studentId) {
    try {
      console.log('[ISSUE] Fetching issued books for student:', studentId);

      const { data, error } = await supabase
        .from('book_issues')
        .select('*, books(*)')
        .eq('student_id', studentId)
        .is('return_date', null)
        .order('issue_date', { ascending: false });

      if (error) {
        console.error('[ISSUE ERROR] Failed to fetch issued books:', error.message);
        throw error;
      }

      console.log('[ISSUE] Student has', data.length, 'books issued');
      return data;
    } catch (error) {
      console.error('[ISSUE ERROR] Get issued books failed:', error);
      throw error;
    }
  },

  /**
   * Get all transactions (for librarian dashboard)
   */
  async getAllTransactions() {
    try {
      console.log('[ISSUE] Fetching all transactions');

      const { data, error } = await supabase
        .from('book_issues')
        .select('*, books(*), users!student_id(*)')
        .order('issue_date', { ascending: false });

      if (error) {
        console.error('[ISSUE ERROR] Failed to fetch transactions:', error.message);
        throw error;
      }

      console.log('[ISSUE] Fetched', data.length, 'transactions');
      return data;
    } catch (error) {
      console.error('[ISSUE ERROR] Get transactions failed:', error);
      throw error;
    }
  },

  /**
   * Get overdue books
   */
  async getOverdueBooks() {
    try {
      console.log('[ISSUE] Fetching overdue books');

      const today = new Date().toISOString();

      const { data, error } = await supabase
        .from('book_issues')
        .select('*, books(*), users!student_id(*)')
        .lt('due_date', today)
        .is('return_date', null);

      if (error) {
        console.error('[ISSUE ERROR] Failed to fetch overdue books:', error.message);
        throw error;
      }

      console.log('[ISSUE] Found', data.length, 'overdue books');
      return data;
    } catch (error) {
      console.error('[ISSUE ERROR] Get overdue books failed:', error);
      throw error;
    }
  },

  /**
   * Calculate fine for a book
   */
  calculateFine(dueDate) {
    const today = new Date();
    const due = new Date(dueDate);
    
    if (today <= due) {
      return 0;
    }

    const daysLate = Math.floor((today - due) / (1000 * 60 * 60 * 24));
    const fine = daysLate * 10; // 10 per day
    
    console.log('[ISSUE] Fine calculation: ₹', fine, 'for', daysLate, 'days late');
    return fine;
  },
};

export default issueService;

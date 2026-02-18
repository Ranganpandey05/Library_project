import supabase from '../config/supabase';

/**
 * User Management Service
 * Handles user and student management with console logging
 */

export const userService = {
  /**
   * Get all students (Librarian only)
   */
  async getAllStudents() {
    try {
      console.log('[USERS] Fetching all students');

      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'student')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[USERS ERROR] Failed to fetch students:', error.message);
        throw error;
      }

      console.log('[USERS] Fetched', data.length, 'students');
      return data;
    } catch (error) {
      console.error('[USERS ERROR] Get students failed:', error);
      throw error;
    }
  },

  /**
   * Get student by ID
   */
  async getStudentById(studentId) {
    try {
      console.log('[USERS] Fetching student:', studentId);

      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', studentId)
        .single();

      if (error) {
        console.error('[USERS ERROR] Failed to fetch student:', error.message);
        throw error;
      }

      console.log('[USERS] Student fetched:', data.email);
      return data;
    } catch (error) {
      console.error('[USERS ERROR] Get student failed:', error);
      throw error;
    }
  },

  /**
   * Get all librarians (for admin/super librarian only)
   */
  async getAllLibrarians() {
    try {
      console.log('[USERS] Fetching all librarians');

      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'librarian')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[USERS ERROR] Failed to fetch librarians:', error.message);
        throw error;
      }

      console.log('[USERS] Fetched', data.length, 'librarians');
      return data;
    } catch (error) {
      console.error('[USERS ERROR] Get librarians failed:', error);
      throw error;
    }
  },

  /**
   * Search students
   */
  async searchStudents(query) {
    try {
      console.log('[USERS] Searching students:', query);

      const searchQuery = `%${query}%`;

      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'student')
        .or(`email.ilike.${searchQuery},full_name.ilike.${searchQuery},college_id.ilike.${searchQuery}`);

      if (error) {
        console.error('[USERS ERROR] Search failed:', error.message);
        throw error;
      }

      console.log('[USERS] Search results:', data.length, 'students found');
      return data;
    } catch (error) {
      console.error('[USERS ERROR] Search failed:', error);
      throw error;
    }
  },

  /**
   * Get student's statistics
   */
  async getStudentStats(studentId) {
    try {
      console.log('[USERS] Fetching stats for student:', studentId);

      // Get issued books count
      const { data: issuedBooks, error: issuedError } = await supabase
        .from('book_issues')
        .select('id', { count: 'exact' })
        .eq('student_id', studentId)
        .is('return_date', null);

      if (issuedError) throw issuedError;

      // Get total borrowed count
      const { data: totalBorrowed, error: totalError } = await supabase
        .from('book_issues')
        .select('id', { count: 'exact' })
        .eq('student_id', studentId);

      if (totalError) throw totalError;

      // Get overdue count
      const today = new Date().toISOString();
      const { data: overdue, error: overdueError } = await supabase
        .from('book_issues')
        .select('id', { count: 'exact' })
        .eq('student_id', studentId)
        .lt('due_date', today)
        .is('return_date', null);

      if (overdueError) throw overdueError;

      // Get total fines
      const { data: fines } = await supabase
        .from('book_issues')
        .select('fine_amount')
        .eq('student_id', studentId)
        .not('return_date', 'is', null);

      const totalFines = fines?.reduce((sum, record) => sum + (record.fine_amount || 0), 0) || 0;

      const stats = {
        currentlyIssued: issuedBooks.length,
        totalBorrowed: totalBorrowed.length,
        overdueBooks: overdue.length,
        totalFines,
      };

      console.log('[USERS] Student stats:', stats);
      return stats;
    } catch (error) {
      console.error('[USERS ERROR] Get stats failed:', error);
      throw error;
    }
  },

  /**
   * Get all users
   */
  async getAllUsers() {
    try {
      console.log('[USERS] Fetching all users');

      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[USERS ERROR] Failed to fetch users:', error.message);
        throw error;
      }

      console.log('[USERS] Fetched', data.length, 'users');
      return data;
    } catch (error) {
      console.error('[USERS ERROR] Get users failed:', error);
      throw error;
    }
  },

  /**
   * Update user profile
   */
  async updateUserProfile(userId, updateData) {
    try {
      console.log('[USERS] Updating user:', userId);

      const { data, error } = await supabase
        .from('users')
        .update(updateData)
        .eq('id', userId)
        .select();

      if (error) {
        console.error('[USERS ERROR] Failed to update user:', error.message);
        throw error;
      }

      console.log('[USERS] User updated successfully');
      return data[0];
    } catch (error) {
      console.error('[USERS ERROR] Update failed:', error);
      throw error;
    }
  },
};

export default userService;

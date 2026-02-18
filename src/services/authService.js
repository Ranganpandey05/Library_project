import supabase from '../config/supabase';

/**
 * TEST: Check if Supabase is connected and accessible
 */
export async function testSupabaseConnection() {
  try {
    console.log('[TEST] Checking Supabase connection...');
    console.log('[TEST] Supabase client exists:', !!supabase);
    
    // Test 1: Try to get current auth session
    console.log('[TEST] Attempting getSession() call...');
    const sessionPromise = supabase.auth.getSession();
    
    const result = await Promise.race([
      sessionPromise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), 3000)
      )
    ]);
    
    console.log('[TEST] ✅ Supabase client is responding!');
    console.log('[TEST] Session result:', result);
    return { success: true, message: 'Supabase client is connected' };
    
  } catch (err) {
    console.error('[TEST] ❌ Error:', err.message);
    if (err.message === 'Timeout') {
      return { 
        success: false, 
        error: 'Supabase timeout - Check if your Supabase project is paused. Go to app.supabase.com and resume your project.' 
      };
    }
    return { success: false, error: err.message };
  }
}

/**
 * Authentication Service
 * Handles all authentication operations with console logging
 */

export const authService = {
  /**
   * Sign up a new student
   */
  async signUpStudent(email, password, fullName, collegeId) {
    try {
      console.log('[AUTH] Starting student signup:', { email, fullName, collegeId });

      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) {
        console.error('[AUTH ERROR] Signup failed:', authError.message);
        throw authError;
      }

      console.log('[AUTH] Auth user created:', authData.user.id);

      // Create user record in database
      const { data: userData, error: dbError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email,
          full_name: fullName,
          college_id: collegeId,
          role: 'student',
        })
        .select();

      if (dbError) {
        console.error('[AUTH ERROR] Failed to create user record:', dbError.message);
        throw dbError;
      }

      console.log('[AUTH] Student registered successfully:', userData[0]);
      return { success: true, user: userData[0] };
    } catch (error) {
      console.error('[AUTH ERROR] Sign up failed:', error);
      throw error;
    }
  },

  /**
   * Sign in user (Student or Librarian)
   */
  async signIn(email, password) {
    try {
      console.log('[AUTH] Starting sign in:', email);
      console.log('[AUTH] Calling supabase.auth.signInWithPassword...');

      // NO TIMEOUT - just wait for the response
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      console.log('[AUTH] Response received');

      if (error) {
        console.error('[AUTH ERROR] Auth error:', error.message);
        throw new Error(`Authentication failed: ${error.message}`);
      }

      if (!data?.user?.id) {
        console.error('[AUTH ERROR] No user ID returned');
        throw new Error('Login failed: No user returned from authentication.');
      }

      console.log('[AUTH] ✅ Auth successful for user ID:', data.user.id);

      // Try database lookup but don't fail if it times out
      console.log('[AUTH] Looking up user in database...');
      
      try {
        const { data: userData } = await supabase
          .from('users')
          .select('id, email, role, full_name, college_id')
          .eq('id', data.user.id)
          .maybeSingle();

        if (userData) {
          console.log('[AUTH] ✅ User found in database');
          return { success: true, user: userData, authUser: data.user };
        }

        // Try email lookup
        console.log('[AUTH] User not found by ID, trying email lookup...');
        const { data: emailUser } = await supabase
          .from('users')
          .select('id, email, role, full_name, college_id')
          .eq('email', data.user.email)
          .maybeSingle();

        if (emailUser) {
          console.log('[AUTH] ✅ User found by email');
          return { success: true, user: emailUser, authUser: data.user };
        }
      } catch (dbErr) {
        console.warn('[AUTH] Database lookup failed:', dbErr.message);
      }

      // Return auth user data if not found in database
      console.log('[AUTH] ⚠️ User not found in database, using auth user data');
      return { 
        success: true, 
        user: {
          id: data.user.id,
          email: data.user.email,
          role: data.user.email.includes('librarian') ? 'librarian' : 'student',
          full_name: data.user.email.split('@')[0],
          college_id: null
        }, 
        authUser: data.user
      };
    } catch (error) {
      console.error('[AUTH ERROR] Sign in failed:', error.message);
      throw error;
    }
  },

  /**
   * Sign in as Librarian
   */
  async signInLibrarian(email, password) {
    try {
      console.log('[AUTH] Librarian sign in initiated:', email);
      const result = await this.signIn(email, password);
      
      if (!result || !result.success) {
        throw new Error('Sign in failed. Please try again.');
      }

      // Check role if we have a database record
      if (result.user && result.user.role && result.user.role !== 'librarian') {
        throw new Error('You must be a librarian to access this area');
      }

      console.log('[AUTH] Librarian authenticated successfully');
      return result;
    } catch (error) {
      console.error('[AUTH ERROR] Librarian sign in failed:', error);
      throw error;
    }
  },

  /**
   * Register a new librarian (only by existing librarian)
   */
  async registerLibrarian(email, password, fullName, byLibrarianId) {
    try {
      console.log('[AUTH] Creating new librarian:', { email, fullName });

      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) {
        console.error('[AUTH ERROR] Librarian creation failed:', authError.message);
        throw authError;
      }

      // Create user record
      const { data: userData, error: dbError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email,
          full_name: fullName,
          role: 'librarian',
        })
        .select();

      if (dbError) {
        console.error('[AUTH ERROR] Failed to create librarian record:', dbError.message);
        throw dbError;
      }

      // Create librarian record
      const { data: librarianData, error: libError } = await supabase
        .from('librarians')
        .insert({
          user_id: authData.user.id,
          created_by: byLibrarianId,
        })
        .select();

      if (libError) {
        console.error('[AUTH ERROR] Failed to create librarian entry:', libError.message);
        throw libError;
      }

      console.log('[AUTH] Librarian registered successfully:', userData[0]);
      return { success: true, user: userData[0], librarian: librarianData[0] };
    } catch (error) {
      console.error('[AUTH ERROR] Librarian registration failed:', error);
      throw error;
    }
  },

  /**
   * Sign out user
   */
  async signOut() {
    try {
      console.log('[AUTH] Signing out user');
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      console.log('[AUTH] User signed out successfully');
      return { success: true };
    } catch (error) {
      console.error('[AUTH ERROR] Sign out failed:', error);
      throw error;
    }
  },

  /**
   * Get current user session - FAST version
   */
  async getCurrentUser() {
    try {
      console.log('[AUTH] getCurrentUser called');
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      console.log('[AUTH] Session check result:', { hasSession: !!session, userId: session?.user?.id, error: sessionError?.message });
      
      if (sessionError || !session?.user) {
        console.log('[AUTH] No session found');
        return null;
      }

      console.log('[AUTH] Session found, querying database for user:', session.user.id);
      
      // Just check if user exists, don't wait for full data
      const { data: userData, error: dbError } = await supabase
        .from('users')
        .select('id, email, role, full_name, college_id')
        .eq('id', session.user.id)
        .maybeSingle();

      console.log('[AUTH] Database query result:', { userFound: !!userData, error: dbError?.message });

      if (userData) {
        console.log('[AUTH] ✅ User data returned successfully');
        return { authUser: session.user, user: userData };
      }

      // If not found in database, create a minimal user object from auth
      console.log('[AUTH] ⚠️ User not found in database, using auth data');
      return { 
        authUser: session.user, 
        user: {
          id: session.user.id,
          email: session.user.email,
          role: session.user.email.includes('librarian') ? 'librarian' : 'student',
          full_name: session.user.email.split('@')[0],
          college_id: null
        }
      };
    } catch (error) {
      console.error('[AUTH ERROR] getCurrentUser failed:', error.message);
      return null;
    }
  },

  /**
   * Subscribe to auth changes
   */
  onAuthStateChange(callback) {
    console.log('[AUTH] Setting up auth state listener');
    return supabase.auth.onAuthStateChange(callback);
  },
};

export default authService;

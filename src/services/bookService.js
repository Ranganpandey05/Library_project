import supabase from '../config/supabase';

/**
 * Book Management Service
 * Handles all book-related operations with console logging
 */

export const bookService = {
  /**
   * Get all books with optional filtering
   */
  async getAllBooks(filters = {}) {
    try {
      console.log('[BOOKS] Fetching all books with filters:', filters);
      
      let query = supabase
        .from('books')
        .select('*')
        .order('created_at', { ascending: false });

      if (filters.search) {
        console.log('[BOOKS] Applying search filter:', filters.search);
        query = query.or(`title.ilike.%${filters.search}%,author.ilike.%${filters.search}%`);
      }

      if (filters.category) {
        console.log('[BOOKS] Applying category filter:', filters.category);
        query = query.eq('category', filters.category);
      }

      if (filters.isbn) {
        console.log('[BOOKS] Applying ISBN filter:', filters.isbn);
        query = query.eq('isbn', filters.isbn);
      }

      const { data, error } = await query;

      if (error) {
        console.error('[BOOKS ERROR] Failed to fetch books:', error.message);
        throw error;
      }

      console.log('[BOOKS] Fetched', data.length, 'books');
      return data;
    } catch (error) {
      console.error('[BOOKS ERROR] Get all books failed:', error);
      throw error;
    }
  },

  /**
   * Get single book by ID
   */
  async getBookById(bookId) {
    try {
      console.log('[BOOKS] Fetching book:', bookId);
      
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('id', bookId)
        .single();

      if (error) {
        console.error('[BOOKS ERROR] Failed to fetch book:', error.message);
        throw error;
      }

      console.log('[BOOKS] Book fetched:', data.title);
      return data;
    } catch (error) {
      console.error('[BOOKS ERROR] Get book failed:', error);
      throw error;
    }
  },

  /**
   * Add new book (Librarian only)
   */
  async addBook(bookData) {
    try {
      console.log('[BOOKS] Adding new book:', bookData.title);
      
      const { data, error } = await supabase
        .from('books')
        .insert({
          title: bookData.title,
          author: bookData.author,
          isbn: bookData.isbn,
          category: bookData.category,
          cover_url: bookData.cover_url || null,
          available_count: bookData.total_count,
          total_count: bookData.total_count,
          description: bookData.description || '',
        })
        .select();

      if (error) {
        console.error('[BOOKS ERROR] Failed to add book:', error.message);
        throw error;
      }

      console.log('[BOOKS] Book added successfully:', data[0].id);
      return data[0];
    } catch (error) {
      console.error('[BOOKS ERROR] Add book failed:', error);
      throw error;
    }
  },

  /**
   * Update book (Librarian only)
   */
  async updateBook(bookId, bookData) {
    try {
      console.log('[BOOKS] Updating book:', bookId);
      
      const { data, error } = await supabase
        .from('books')
        .update(bookData)
        .eq('id', bookId)
        .select();

      if (error) {
        console.error('[BOOKS ERROR] Failed to update book:', error.message);
        throw error;
      }

      console.log('[BOOKS] Book updated:', data[0].title);
      return data[0];
    } catch (error) {
      console.error('[BOOKS ERROR] Update book failed:', error);
      throw error;
    }
  },

  /**
   * Delete book (Librarian only)
   */
  async deleteBook(bookId) {
    try {
      console.log('[BOOKS] Deleting book:', bookId);
      
      const { error } = await supabase
        .from('books')
        .delete()
        .eq('id', bookId);

      if (error) {
        console.error('[BOOKS ERROR] Failed to delete book:', error.message);
        throw error;
      }

      console.log('[BOOKS] Book deleted successfully');
      return { success: true };
    } catch (error) {
      console.error('[BOOKS ERROR] Delete book failed:', error);
      throw error;
    }
  },

  /**
   * Upload book cover image
   */
  async uploadBookCover(file, bookId) {
    try {
      console.log('[BOOKS] Uploading book cover:', file.name);
      
      const bucket = 'book-covers';
      const fileExt = file.name.split('.').pop();
      const filePath = `${bookId}-${Date.now()}.${fileExt}`;

      // First, ensure bucket exists and is public
      try {
        const { data: existingBucket } = await supabase.storage.getBucket(bucket);
        if (!existingBucket) {
          console.log('[BOOKS] Bucket does not exist, creating...');
          await supabase.storage.createBucket(bucket, { public: true });
        }
      } catch (bucketError) {
        console.log('[BOOKS] Bucket check/creation note:', bucketError.message);
      }

      // Upload the file
      const { data, error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, { upsert: true, cacheControl: '3600' });

      if (uploadError) {
        console.error('[BOOKS ERROR] Upload failed:', uploadError.message);
        throw new Error(`Upload failed: ${uploadError.message}`);
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      console.log('[BOOKS] Cover uploaded successfully:', publicUrl);
      return publicUrl;
    } catch (error) {
      console.error('[BOOKS ERROR] Cover upload failed:', error);
      throw error;
    }
  },

  /**
   * Get available books count
   */
  async getAvailableBooksCount() {
    try {
      console.log('[BOOKS] Fetching available books count');
      
      const { data, error } = await supabase
        .from('books')
        .select('id', { count: 'exact' })
        .gt('available_count', 0);

      if (error) {
        console.error('[BOOKS ERROR] Failed to count available books:', error.message);
        throw error;
      }

      console.log('[BOOKS] Available books count:', data.length);
      return data.length;
    } catch (error) {
      console.error('[BOOKS ERROR] Count failed:', error);
      return 0;
    }
  },

  /**
   * Search books by multiple criteria
   */
  async searchBooks(query) {
    try {
      console.log('[BOOKS] Searching books:', query);
      
      const searchQuery = `%${query}%`;
      
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .or(`title.ilike.${searchQuery},author.ilike.${searchQuery},isbn.ilike.${searchQuery},category.ilike.${searchQuery}`);

      if (error) {
        console.error('[BOOKS ERROR] Search failed:', error.message);
        throw error;
      }

      console.log('[BOOKS] Search results:', data.length, 'books found');
      return data;
    } catch (error) {
      console.error('[BOOKS ERROR] Search failed:', error);
      throw error;
    }
  },
};

export default bookService;

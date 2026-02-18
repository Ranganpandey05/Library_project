import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { LogOut, Search, Book, History, Clock, AlertCircle, BookOpen } from 'lucide-react';
import bookService from '../services/bookService';
import issueService from '../services/issueService';
import authService from '../services/authService';

/**
 * Student Dashboard Component
 * Allows students to search books, issue/return, and view history
 */
export default function StudentDashboard({ user: userProp, onLogout }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(userProp || null);
  const [activeTab, setActiveTab] = useState('search');
  const [books, setBooks] = useState([]);
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [borrowHistory, setBorrowHistory] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  // If no user prop, fetch current user
  useEffect(() => {
    if (!user) {
      console.log('[STUDENT DASHBOARD] No user prop, fetching from auth...');
      authService.getCurrentUser().then(result => {
        console.log('[STUDENT DASHBOARD] getCurrentUser result:', result);
        if (result && result.user) {
          console.log('[STUDENT DASHBOARD] ✅ User set from auth');
          setUser(result.user);
        } else {
          console.log('[STUDENT DASHBOARD] ❌ No user found, redirecting to home');
          navigate('/');
        }
      }).catch(err => {
        console.error('[STUDENT DASHBOARD] Error getting current user:', err);
        navigate('/');
      });
    } else {
      console.log('[STUDENT DASHBOARD] User prop provided:', user.email);
    }
  }, []);

  // Fetch all books and student data only after we have user
  useEffect(() => {
    if (user) {
      console.log('[STUDENT DASHBOARD] User available, fetching data...');
      fetchData();
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-primary mx-auto mb-4"></div>
          <p className="text-primary">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const fetchData = async () => {
    try {
      console.log('[STUDENT DASHBOARD] Fetching data for:', user.email);
      setLoading(true);

      const [allBooks, issuedList, history] = await Promise.all([
        bookService.getAllBooks(),
        issueService.getStudentIssuedBooks(user.id),
        issueService.getStudentBorrowHistory(user.id),
      ]);

      setBooks(allBooks);
      setIssuedBooks(issuedList);
      setBorrowHistory(history);
      console.log('[STUDENT DASHBOARD] Data loaded successfully');
    } catch (error) {
      console.error('[STUDENT DASHBOARD ERROR] Failed to fetch data:', error);
      setMessage('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchData();
      return;
    }

    try {
      console.log('[STUDENT DASHBOARD] Searching for:', searchQuery);
      setLoading(true);
      const results = await bookService.searchBooks(searchQuery);
      setBooks(results);
      console.log('[STUDENT DASHBOARD] Found', results.length, 'books');
    } catch (error) {
      console.error('[STUDENT DASHBOARD ERROR] Search failed:', error);
      setMessage('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleIssueBook = async (bookId) => {
    try {
      console.log('[STUDENT DASHBOARD] Issuing book:', bookId);
      await issueService.issueBook(user.id, bookId);
      setMessage('Book issued successfully!');
      setTimeout(() => {
        setActiveTab('issued');
        fetchData();
        setMessage('');
      }, 1500);
    } catch (error) {
      console.error('[STUDENT DASHBOARD ERROR] Issue failed:', error);
      setMessage(error.message || 'Failed to issue book');
    }
  };

  const handleReturnBook = async (issueId) => {
    try {
      console.log('[STUDENT DASHBOARD] Returning book with issue ID:', issueId);
      const result = await issueService.returnBook(issueId);
      setMessage(`Book returned! Fine: ₹${result.fine}`);
      setTimeout(() => {
        setActiveTab('issued');
        fetchData();
        setMessage('');
      }, 1500);
    } catch (error) {
      console.error('[STUDENT DASHBOARD ERROR] Return failed:', error);
      setMessage(error.message || 'Failed to return book');
    }
  };

  const handleLogout = async () => {
    try {
      console.log('[STUDENT DASHBOARD] Logging out');
      await authService.signOut();
      onLogout();
      navigate('/');
    } catch (error) {
      console.error('[STUDENT DASHBOARD ERROR] Logout failed:', error);
    }
  };

  const calculateFine = (dueDate) => {
    return issueService.calculateFine(dueDate);
  };

  const isOverdue = (dueDate) => {
    return new Date() > new Date(dueDate);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <motion.div
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-primary text-white p-6 shadow-lg"
      >
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Welcome, {user?.full_name || 'Student'}</h1>
            <p className="text-gray-200">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-accent text-white px-6 py-2 rounded-lg font-semibold hover:bg-primary transition-all duration-300"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        {/* Message Alert */}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`mb-6 p-4 rounded-lg border-l-4 ${
              message.includes('successfully')
                ? 'bg-green-50 border-green-500 text-green-700'
                : 'bg-red-50 border-red-500 text-red-700'
            }`}
          >
            {message}
          </motion.div>
        )}

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-4 mb-8 bg-white rounded-lg p-4 shadow-md"
        >
          {[
            { id: 'search', label: 'Search Books', icon: Search },
            { id: 'issued', label: 'My Books', icon: BookOpen },
            { id: 'history', label: 'Borrow History', icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg font-semibold transition-all duration-300 ${
                  activeTab === tab.id
                    ? 'bg-primary text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </motion.div>

        {/* Loading */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-600 mx-auto"></div>
            <p className="text-gray-600 mt-4">Loading...</p>
          </motion.div>
        )}

        {!loading && (
          <>
            {/* Search Books Tab */}
            {activeTab === 'search' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="mb-6 bg-white rounded-lg p-6 shadow-md">
                  <div className="flex gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        placeholder="Search by title, author, ISBN, or category..."
                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                      />
                    </div>
                    <button
                      onClick={handleSearch}
                      className="px-8 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-secondary transition-all duration-300"
                    >
                      Search
                    </button>
                  </div>
                </div>

                {/* Books Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {books.map((book) => (
                    <motion.div
                      key={book.id}
                      whileHover={{ scale: 1.05 }}
                      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300"
                    >
                      {/* Book Cover */}
                      <div className="h-48 bg-primary flex items-center justify-center">
                        {book.cover_url ? (
                          <img
                            src={book.cover_url}
                            alt={book.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Book className="w-16 h-16 text-white opacity-50" />
                        )}
                      </div>

                      {/* Book Details */}
                      <div className="p-4">
                        <h3 className="text-lg font-bold text-gray-800 mb-2 truncate">
                          {book.title}
                        </h3>
                        <p className="text-gray-600 text-sm mb-1">by {book.author}</p>
                        <p className="text-gray-500 text-xs mb-3">
                          ISBN: {book.isbn} | {book.category}
                        </p>

                        {/* Availability */}
                        <div className="mb-4 p-2 bg-gray-50 rounded flex justify-between items-center">
                          <span className="text-sm text-gray-600">Available copies:</span>
                          <span
                            className={`font-bold ${
                              book.available_count > 0
                                ? 'text-green-600'
                                : 'text-red-600'
                            }`}
                          >
                            {book.available_count}/{book.total_count}
                          </span>
                        </div>

                        {/* Issue Button */}
                        <button
                          onClick={() => handleIssueBook(book.id)}
                          disabled={book.available_count <= 0}
                          className="w-full py-2 bg-primary text-white rounded-lg font-semibold hover:bg-secondary transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {book.available_count > 0 ? 'Issue Book' : 'Not Available'}
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* My Books Tab */}
            {activeTab === 'issued' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                {issuedBooks.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-lg">
                    <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No books currently issued</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {issuedBooks.map((issue) => (
                      <motion.div
                        key={issue.id}
                        whileHover={{ scale: 1.02 }}
                        className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-all duration-300"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                          {/* Book Title */}
                          <div>
                            <h3 className="font-bold text-lg text-gray-800">
                              {issue.books.title}
                            </h3>
                            <p className="text-gray-600 text-sm">{issue.books.author}</p>
                          </div>

                          {/* Dates */}
                          <div>
                            <p className="text-xs text-gray-500">Issue Date</p>
                            <p className="font-semibold">
                              {new Date(issue.issue_date).toLocaleDateString()}
                            </p>
                          </div>

                          {/* Due Date */}
                          <div>
                            <p className="text-xs text-gray-500">Due Date</p>
                            <p
                              className={`font-semibold ${
                                isOverdue(issue.due_date)
                                  ? 'text-red-600'
                                  : 'text-green-600'
                              }`}
                            >
                              {new Date(issue.due_date).toLocaleDateString()}
                            </p>
                            {isOverdue(issue.due_date) && (
                              <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                                <AlertCircle className="w-3 h-3" />
                                Overdue!
                              </p>
                            )}
                          </div>

                          {/* Return Button */}
                          <button
                            onClick={() => handleReturnBook(issue.id)}
                            className="py-2 px-4 bg-secondary text-white rounded-lg font-semibold hover:shadow-lg transition-all duration-300"
                          >
                            Return Book
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Borrow History Tab */}
            {activeTab === 'history' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                {borrowHistory.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-lg">
                    <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No borrowing history</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {borrowHistory.map((issue) => (
                      <motion.div
                        key={issue.id}
                        whileHover={{ scale: 1.02 }}
                        className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-all duration-300"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                          {/* Book Info */}
                          <div>
                            <h3 className="font-bold text-lg text-gray-800">
                              {issue.books.title}
                            </h3>
                            <p className="text-gray-600 text-sm">{issue.books.author}</p>
                          </div>

                          {/* Dates */}
                          <div className="space-y-2">
                            <div>
                              <p className="text-xs text-gray-500">Issued</p>
                              <p className="font-semibold">
                                {new Date(issue.issue_date).toLocaleDateString()}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Returned</p>
                              <p className="font-semibold">
                                {issue.return_date
                                  ? new Date(issue.return_date).toLocaleDateString()
                                  : 'Not returned'}
                              </p>
                            </div>
                          </div>

                          {/* Fine Info */}
                          <div className="bg-gray-50 rounded-lg p-3">
                            <p className="text-xs text-gray-500">Fine Amount</p>
                            <p
                              className={`text-2xl font-bold ${
                                issue.fine_amount > 0
                                  ? 'text-red-600'
                                  : 'text-green-600'
                              }`}
                            >
                              ₹{issue.fine_amount || 0}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  LogOut, Plus, Book, Users, Trash2, Edit2, Eye, X,
  BarChart3, AlertCircle, Upload, Mail, Lock, UserPlus
} from 'lucide-react';
import bookService from '../services/bookService';
import userService from '../services/userService';
import issueService from '../services/issueService';
import authService from '../services/authService';

/**
 * Librarian Dashboard Component
 * Comprehensive management interface for librarians
 */
export default function LibrarianDashboard({ user: userProp, onLogout }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(userProp || null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [books, setBooks] = useState([]);
  const [students, setStudents] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [overdueBooks, setOverdueBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showAddBook, setShowAddBook] = useState(false);
  const [showAddLibrarian, setShowAddLibrarian] = useState(false);
  const [showEditBook, setShowEditBook] = useState(false);
  const [editingBook, setEditingBook] = useState(null);

  // If no user prop, fetch current user
  useEffect(() => {
    if (!user) {
      console.log('[LIBRARIAN DASHBOARD] No user prop, fetching from auth...');
      authService.getCurrentUser().then(result => {
        console.log('[LIBRARIAN DASHBOARD] getCurrentUser result:', result);
        if (result && result.user) {
          console.log('[LIBRARIAN DASHBOARD] ✅ User set from auth');
          setUser(result.user);
        } else {
          console.log('[LIBRARIAN DASHBOARD] ❌ No user found, redirecting to home');
          navigate('/');
        }
      }).catch(err => {
        console.error('[LIBRARIAN DASHBOARD] Error getting current user:', err);
        navigate('/');
      });
    } else {
      console.log('[LIBRARIAN DASHBOARD] User prop provided:', user.email);
    }
  }, []);

  // Fetch all data only after we have user
  useEffect(() => {
    if (user) {
      console.log('[LIBRARIAN DASHBOARD] User available, fetching data...');
      fetchAllData();
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-primary mx-auto mb-4"></div>
          <p className="text-primary">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Form states
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    isbn: '',
    category: '',
    total_count: 1,
    description: '',
  });

  const [librarianForm, setLibrarianForm] = useState({
    email: '',
    password: '',
    fullName: '',
  });

  const fetchAllData = async () => {
    try {
      console.log('[LIBRARIAN DASHBOARD] Fetching data');
      setLoading(true);

      const [allBooks, allStudents, allTransactions, overdue] = await Promise.all([
        bookService.getAllBooks(),
        userService.getAllStudents(),
        issueService.getAllTransactions(),
        issueService.getOverdueBooks(),
      ]);

      setBooks(allBooks);
      setStudents(allStudents);
      setTransactions(allTransactions);
      setOverdueBooks(overdue);
      console.log('[LIBRARIAN DASHBOARD] Data loaded');
    } catch (error) {
      console.error('[LIBRARIAN DASHBOARD ERROR] Failed to fetch data:', error);
      setMessage('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  // Add Book Handler
  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      console.log('[LIBRARIAN DASHBOARD] Adding book:', bookForm.title);

      await bookService.addBook(bookForm);
      setMessage('Book added successfully!');
      setBookForm({
        title: '',
        author: '',
        isbn: '',
        category: '',
        total_count: 1,
        description: '',
      });
      setShowAddBook(false);

      setTimeout(() => {
        fetchAllData();
        setMessage('');
      }, 1500);
    } catch (error) {
      console.error('[LIBRARIAN DASHBOARD ERROR]', error);
      setMessage(error.message);
    }
  };

  // Update Book Handler
  const handleUpdateBook = async (e) => {
    e.preventDefault();
    try {
      console.log('[LIBRARIAN DASHBOARD] Updating book:', editingBook.id);

      await bookService.updateBook(editingBook.id, bookForm);
      setMessage('Book updated successfully!');
      setShowEditBook(false);
      setEditingBook(null);

      setTimeout(() => {
        fetchAllData();
        setMessage('');
      }, 1500);
    } catch (error) {
      console.error('[LIBRARIAN DASHBOARD ERROR]', error);
      setMessage(error.message);
    }
  };

  // Delete Book Handler
  const handleDeleteBook = async (bookId) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;

    try {
      console.log('[LIBRARIAN DASHBOARD] Deleting book:', bookId);

      await bookService.deleteBook(bookId);
      setMessage('Book deleted successfully!');

      setTimeout(() => {
        fetchAllData();
        setMessage('');
      }, 1500);
    } catch (error) {
      console.error('[LIBRARIAN DASHBOARD ERROR]', error);
      setMessage(error.message);
    }
  };

  // Add Librarian Handler
  const handleAddLibrarian = async (e) => {
    e.preventDefault();
    try {
      console.log('[LIBRARIAN DASHBOARD] Creating librarian:', librarianForm.email);

      await authService.registerLibrarian(
        librarianForm.email,
        librarianForm.password,
        librarianForm.fullName,
        user.id
      );

      setMessage('Librarian created successfully!');
      setLibrarianForm({ email: '', password: '', fullName: '' });
      setShowAddLibrarian(false);

      setTimeout(() => {
        setMessage('');
      }, 1500);
    } catch (error) {
      console.error('[LIBRARIAN DASHBOARD ERROR]', error);
      setMessage(error.message);
    }
  };

  // Handle Cover Upload
  const handleCoverUpload = async (e, bookId) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      console.log('[LIBRARIAN DASHBOARD] Uploading cover for book:', bookId);

      const coverUrl = await bookService.uploadBookCover(file, bookId);
      await bookService.updateBook(bookId, { cover_url: coverUrl });

      setMessage('Cover uploaded successfully!');
      setTimeout(() => {
        fetchAllData();
        setMessage('');
      }, 1500);
    } catch (error) {
      console.error('[LIBRARIAN DASHBOARD ERROR]', error);
      setMessage(error.message);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      console.log('[LIBRARIAN DASHBOARD] Logging out');
      await authService.signOut();
      onLogout();
      navigate('/');
    } catch (error) {
      console.error('[LIBRARIAN DASHBOARD ERROR] Logout failed:', error);
    }
  };

  const getStats = () => {
    return {
      totalBooks: books.length,
      availableBooks: books.filter((b) => b.available_count > 0).length,
      totalStudents: students.length,
      issuedBooks: transactions.filter((t) => !t.return_date).length,
      overdueCount: overdueBooks.length,
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const stats = getStats();

  return (
    <div className="min-h-screen bg-white\">
      {/* Header */}
      <motion.div
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-primary text-white p-6 shadow-lg"
      >
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Librarian Panel</h1>
            <p className="text-gray-200">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-accent text-white px-6 py-2 rounded-lg font-semibold hover:bg-primary transition-all"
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

        {/* Stats Section */}
        {activeTab === 'dashboard' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8"
          >
            {[
              { label: 'Total Books', value: stats.totalBooks, icon: Book, color: 'blue' },
              { label: 'Available', value: stats.availableBooks, icon: Book, color: 'green' },
              { label: 'Students', value: stats.totalStudents, icon: Users, color: 'purple' },
              { label: 'Issued Books', value: stats.issuedBooks, icon: BookOpen, color: 'orange' },
              { label: 'Overdue', value: stats.overdueCount, icon: AlertCircle, color: 'red' },
            ].map((stat, idx) => {
              const Icon = stat.icon;
              const colorClasses = {
                blue: 'from-primary to-secondary',
                green: 'from-primary to-secondary',
                purple: 'from-primary to-secondary',
                orange: 'from-accent to-accent',
                red: 'from-secondary to-secondary',
              };
              return (
                <motion.div
                  key={idx}
                  whileHover={{ scale: 1.05 }}
                  className={`bg-gradient-to-br ${colorClasses[stat.color]} text-white rounded-lg p-6 shadow-lg`}
                >
                  <Icon className="w-8 h-8 mb-3 opacity-80" />
                  <p className="text-sm opacity-90">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex gap-2 mb-8 bg-white rounded-lg p-4 shadow-md overflow-x-auto"
        >
          {[
            { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
            { id: 'books', label: 'Manage Books', icon: Book },
            { id: 'students', label: 'Manage Students', icon: Users },
            { id: 'transactions', label: 'Transactions', icon: AlertCircle },
            { id: 'overdue', label: 'Overdue Books', icon: AlertCircle },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-300 whitespace-nowrap ${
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

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            {/* Quick Actions */}
            <div className="bg-white rounded-lg p-6 shadow-md">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => setShowAddBook(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-secondary transition-all"
                >
                  <Plus className="w-5 h-5" />
                  Add New Book
                </button>
                <button
                  onClick={() => setShowAddLibrarian(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-accent text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                  <UserPlus className="w-5 h-5" />
                  Add Librarian
                </button>
              </div>
            </div>

            {/* Recent Transactions */}
            {transactions.length > 0 && (
              <div className="bg-white rounded-lg p-6 shadow-md">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Transactions</h2>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {transactions.slice(0, 5).map((t) => (
                    <div key={t.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <div>
                        <p className="font-semibold">{t.books.title}</p>
                        <p className="text-sm text-gray-600">{t.users.full_name}</p>
                      </div>
                      <span className={`text-xs font-bold px-2 py-1 rounded ${
                        t.return_date ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                        {t.return_date ? 'Returned' : 'Issued'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Books Tab */}
        {activeTab === 'books' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <button
              onClick={() => setShowAddBook(true)}
              className="mb-6 flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-secondary transition-all"
            >
              <Plus className="w-5 h-5" />
              Add New Book
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {books.map((book) => (
                <motion.div
                  key={book.id}
                  whileHover={{ scale: 1.02 }}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all"
                >
                  <div className="h-40 bg-primary flex items-center justify-center relative">
                    {book.cover_url ? (
                      <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                    ) : (
                      <Book className="w-16 h-16 text-white opacity-50" />
                    )}
                    <label className="absolute bottom-2 right-2 bg-white text-primary p-2 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                      <Upload className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleCoverUpload(e, book.id)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="p-4">
                    <h3 className="font-bold text-gray-800 truncate">{book.title}</h3>
                    <p className="text-gray-600 text-sm">{book.author}</p>
                    <p className="text-xs text-gray-500 mb-3">ISBN: {book.isbn}</p>

                    <div className="mb-4 p-2 bg-gray-50 rounded">
                      <span className="text-sm text-gray-600">Available:</span>
                      <span className="float-right font-bold text-green-600">
                        {book.available_count}/{book.total_count}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingBook(book);
                          setBookForm({
                            title: book.title,
                            author: book.author,
                            isbn: book.isbn,
                            category: book.category,
                            total_count: book.total_count,
                            description: book.description,
                          });
                          setShowEditBook(true);
                        }}
                        className="flex-1 py-2 bg-accent text-white rounded hover:shadow-lg transition flex items-center justify-center gap-1"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteBook(book.id)}
                        className="flex-1 py-2 bg-secondary text-white rounded hover:shadow-lg transition flex items-center justify-center gap-1"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Students Tab */}
        {activeTab === 'students' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="bg-white rounded-lg shadow-md overflow-x-auto">
              <table className="w-full">
                <thead className="bg-primary text-white">
                  <tr>
                    <th className="px-6 py-3 text-left">Name</th>
                    <th className="px-6 py-3 text-left">Email</th>
                    <th className="px-6 py-3 text-left">College ID</th>
                    <th className="px-6 py-3 text-left">Books Issued</th>
                    <th className="px-6 py-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, idx) => {
                    const studentTransactions = transactions.filter(
                      (t) => t.student_id === student.id && !t.return_date
                    );
                    return (
                      <tr
                        key={student.id}
                        className={`border-t ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100 transition`}
                      >
                        <td className="px-6 py-4">{student.full_name}</td>
                        <td className="px-6 py-4">{student.email}</td>
                        <td className="px-6 py-4">{student.college_id}</td>
                        <td className="px-6 py-4">
                          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                            {studentTransactions.length}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button className="text-blue-600 hover:text-blue-800 transition">
                            <Eye className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="bg-white rounded-lg shadow-md overflow-x-auto">
              <table className="w-full">
                <thead className="bg-primary text-white">
                  <tr>
                    <th className="px-6 py-3 text-left">Book</th>
                    <th className="px-6 py-3 text-left">Student</th>
                    <th className="px-6 py-3 text-left">Issue Date</th>
                    <th className="px-6 py-3 text-left">Due Date</th>
                    <th className="px-6 py-3 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t, idx) => (
                    <tr
                      key={t.id}
                      className={`border-t ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100 transition`}
                    >
                      <td className="px-6 py-4 font-semibold">{t.books.title}</td>
                      <td className="px-6 py-4">{t.users.full_name}</td>
                      <td className="px-6 py-4">{new Date(t.issue_date).toLocaleDateString()}</td>
                      <td className="px-6 py-4">{new Date(t.due_date).toLocaleDateString()}</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                          t.return_date
                            ? 'bg-green-100 text-green-700'
                            : 'bg-orange-100 text-orange-700'
                        }`}>
                          {t.return_date ? 'Returned' : 'Issued'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Overdue Tab */}
        {activeTab === 'overdue' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {overdueBooks.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">No overdue books!</p>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-md overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-red-600 text-white">
                    <tr>
                      <th className="px-6 py-3 text-left">Book</th>
                      <th className="px-6 py-3 text-left">Student</th>
                      <th className="px-6 py-3 text-left">Due Date</th>
                      <th className="px-6 py-3 text-left">Days Late</th>
                      <th className="px-6 py-3 text-left">Fine</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overdueBooks.map((t, idx) => {
                      const daysLate = Math.floor(
                        (new Date() - new Date(t.due_date)) / (1000 * 60 * 60 * 24)
                      );
                      const fine = daysLate * 10;
                      return (
                        <tr
                          key={t.id}
                          className={`border-t ${idx % 2 === 0 ? 'bg-white' : 'bg-red-50'} hover:bg-red-100 transition`}
                        >
                          <td className="px-6 py-4 font-semibold">{t.books.title}</td>
                          <td className="px-6 py-4">{t.users.full_name}</td>
                          <td className="px-6 py-4">{new Date(t.due_date).toLocaleDateString()}</td>
                          <td className="px-6 py-4">
                            <span className="bg-red-200 text-red-700 px-3 py-1 rounded-full font-bold">
                              {daysLate}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-bold text-red-600">₹{fine}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {/* Add Book Modal */}
        {showAddBook && (
          <modal key="addBook" className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg shadow-2xl w-full max-w-md"
            >
              <div className="flex justify-between items-center p-6 border-b">
                <h2 className="text-2xl font-bold">Add New Book</h2>
                <button onClick={() => setShowAddBook(false)}>
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleAddBook} className="p-6 space-y-4">
                <input
                  type="text"
                  placeholder="Title"
                  value={bookForm.title}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                  required
                />
                <input
                  type="text"
                  placeholder="Author"
                  value={bookForm.author}
                  onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                  required
                />
                <input
                  type="text"
                  placeholder="ISBN"
                  value={bookForm.isbn}
                  onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                  required
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={bookForm.category}
                  onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                  required
                />
                <input
                  type="number"
                  placeholder="Total Copies"
                  value={bookForm.total_count}
                  onChange={(e) => setBookForm({ ...bookForm, total_count: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                  required
                />
                <textarea
                  placeholder="Description (optional)"
                  value={bookForm.description}
                  onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary resize-none"
                  rows="3"
                />

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-primary text-white rounded-lg font-semibold hover:shadow-lg transition"
                  >
                    Add Book
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddBook(false)}
                    className="flex-1 py-2 bg-gray-300 text-gray-800 rounded-lg font-semibold hover:bg-gray-400 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </modal>
        )}

        {/* Edit Book Modal */}
        {showEditBook && editingBook && (
          <modal key="editBook" className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg shadow-2xl w-full max-w-md"
            >
              <div className="flex justify-between items-center p-6 border-b">
                <h2 className="text-2xl font-bold">Edit Book</h2>
                <button onClick={() => setShowEditBook(false)}>
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleUpdateBook} className="p-6 space-y-4">
                <input
                  type="text"
                  placeholder="Title"
                  value={bookForm.title}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                />
                <input
                  type="text"
                  placeholder="Author"
                  value={bookForm.author}
                  onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                />
                <input
                  type="number"
                  placeholder="Total Copies"
                  value={bookForm.total_count}
                  onChange={(e) => setBookForm({ ...bookForm, total_count: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                />

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-primary text-white rounded-lg font-semibold hover:shadow-lg transition"
                  >
                    Update Book
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEditBook(false)}
                    className="flex-1 py-2 bg-gray-300 text-gray-800 rounded-lg font-semibold hover:bg-gray-400 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </modal>
        )}

        {/* Add Librarian Modal */}
        {showAddLibrarian && (
          <modal key="addLibrarian" className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg shadow-2xl w-full max-w-md"
            >
              <div className="flex justify-between items-center p-6 border-b">
                <h2 className="text-2xl font-bold">Add New Librarian</h2>
                <button onClick={() => setShowAddLibrarian(false)}>
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleAddLibrarian} className="p-6 space-y-4">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={librarianForm.fullName}
                  onChange={(e) => setLibrarianForm({ ...librarianForm, fullName: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                  required
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={librarianForm.email}
                  onChange={(e) => setLibrarianForm({ ...librarianForm, email: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={librarianForm.password}
                  onChange={(e) => setLibrarianForm({ ...librarianForm, password: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                  required
                />

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-primary text-white rounded-lg font-semibold hover:shadow-lg transition"
                  >
                    Create Librarian
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddLibrarian(false)}
                    className="flex-1 py-2 bg-gray-300 text-gray-800 rounded-lg font-semibold hover:bg-gray-400 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </modal>
        )}
      </AnimatePresence>
    </div>
  );
}

// Missing import - CheckCircle icon
import { CheckCircle, BookOpen } from 'lucide-react';




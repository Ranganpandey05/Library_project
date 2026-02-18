import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Book, Users, Lock, BarChart3 } from 'lucide-react';

/**
 * Landing Page Component
 * Main entry point with authentication options
 */
export default function LandingPage({ user }) {
  const navigate = useNavigate();

  const features = [
    {
      icon: Book,
      title: 'Extensive Library',
      description: 'Access thousands of books across multiple categories',
    },
    {
      icon: Users,
      title: 'User Management',
      description: 'Secure role-based access for students and librarians',
    },
    {
      icon: Lock,
      title: 'Secure System',
      description: 'Industry-standard authentication and data protection',
    },
    {
      icon: BarChart3,
      title: 'Analytics',
      description: 'Track borrowing patterns and library statistics',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  };

  return (
    <div className="min-h-screen bg-white text-primary overflow-hidden">
      {/* Navigation */}
      <nav className="flex justify-between items-center px-6 lg:px-12 py-6 relative z-10 border-b border-gray-200">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-3"
        >
          <div className="bg-primary rounded-lg p-2">
            <Book className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-primary">Bookflow</h1>
            <p className="text-xs text-gray-600">Library Management System</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex gap-4"
        >
          {user ? (
            <>
              <button
                onClick={() => {
                  if (user.role === 'student') {
                    navigate('/dashboard/student');
                  } else {
                    navigate('/dashboard/librarian');
                  }
                }}
                className="px-6 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-secondary transition-all duration-300 transform hover:scale-105"
              >
                Dashboard
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => navigate('/login/student')}
                className="px-6 py-2 bg-gray-100 text-primary font-semibold rounded-lg hover:bg-gray-200 transition-all duration-300"
              >
                Student Login
              </button>
              <button
                onClick={() => navigate('/login/librarian')}
                className="px-6 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-secondary transition-all duration-300 transform hover:scale-105"
              >
                Librarian Login
              </button>
            </>
          )}
        </motion.div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 lg:px-12 py-20 text-center">
        {/* Animated background elements */}
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-accent rounded-full mix-blend-multiply filter blur-3xl opacity-10"
          animate={{ y: [0, 30, 0] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-72 h-72 bg-secondary rounded-full mix-blend-multiply filter blur-3xl opacity-10"
          animate={{ y: [0, -30, 0] }}
          transition={{ duration: 8, repeat: Infinity }}
        />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-4xl mx-auto"
        >
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl lg:text-7xl font-bold mb-6 leading-tight text-primary"
          >
            Welcome to <span className="text-accent">Bookflow</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg lg:text-xl text-secondary mb-8 leading-relaxed"
          >
            Techno Main Salt Lake College's Modern Library Management System
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-base lg:text-lg text-gray-600 mb-12 max-w-2xl mx-auto"
          >
            Access thousands of books, manage your borrowing history, and enjoy seamless library services with our modern, user-friendly platform.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row justify-center gap-4"
          >
            <button
              onClick={() => navigate('/login/student')}
              className="px-8 py-4 bg-primary text-white font-bold rounded-lg hover:bg-secondary transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Student Login
            </button>
            <button
              onClick={() => navigate('/signup/student')}
              className="px-8 py-4 bg-accent text-white font-bold rounded-lg hover:shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              New Student? Sign Up
            </button>
            <button
              onClick={() => navigate('/login/librarian')}
              className="px-8 py-4 bg-gray-100 text-primary border-2 border-primary font-bold rounded-lg hover:bg-primary hover:text-white transition-all duration-300 transform hover:scale-105"
            >
              Librarian Access
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="relative px-6 lg:px-12 py-20 max-w-6xl mx-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                className="bg-gray-50 rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 10 }}
                  transition={{ duration: 0.3 }}
                  className="w-14 h-14 bg-accent rounded-lg flex items-center justify-center mb-4"
                >
                  <Icon className="w-8 h-8 text-white" />
                </motion.div>
                <h3 className="text-lg font-bold mb-2 text-primary">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="text-center py-8 border-t border-gray-200 mt-20"
      >
        <p className="text-gray-600">
          © 2024 Bookflow - Techno Main Salt Lake College Library Management System
        </p>
      </motion.footer>
    </div>
  );
}


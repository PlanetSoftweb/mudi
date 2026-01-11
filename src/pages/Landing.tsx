import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Wallet,
  TrendingUp,
  Sparkles,
  BarChart3,
  ChevronRight,
  Moon,
  Sun,
  Lock,
  LayoutDashboard,
  User,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { PlasticButton } from '../components/ui/plastic-button';
import Logo from '../components/Logo';

export default function Landing() {
  const { isDark, toggleTheme } = useTheme();
  const { currentUser } = useAuth();

  const features = [
    {
      icon: Sparkles,
      title: 'Smart Insights',
      description: 'AI-powered analysis helps you understand your spending patterns',
    },
    {
      icon: BarChart3,
      title: 'Visual Reports',
      description: 'Beautiful charts and graphs make tracking expenses simple',
    },
    {
      icon: Lock,
      title: 'Secure & Private',
      description: 'Bank-level encryption keeps your financial data protected',
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Simple Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 dark:bg-gray-950/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18">
            {/* Logo */}
            <div className="flex-shrink-0">
              <Logo variant="full" />
            </div>
            
            {/* Right side navigation */}
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Theme toggle - hidden on small mobile */}
              <button
                onClick={toggleTheme}
                className="hidden sm:flex p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                aria-label="Toggle theme"
              >
                {isDark ? (
                  <Sun className="w-5 h-5 text-gray-400" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-600" />
                )}
              </button>
              
              {currentUser ? (
                <>
                  <Link
                    to="/dashboard"
                    className="hidden sm:flex px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors items-center gap-2"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Link>
                  <Link
                    to="/dashboard/profile"
                    className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400 font-medium hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
                  >
                    <User className="w-5 h-5" />
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/signin"
                    className="px-3 sm:px-4 py-2 text-sm sm:text-base font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors whitespace-nowrap"
                  >
                    Sign in
                  </Link>
                  <Link to="/signup">
                    <PlasticButton size="sm" className="whitespace-nowrap">
                      Get started
                      <ChevronRight className="w-4 h-4 hidden sm:inline" />
                    </PlasticButton>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section - Google Style */}
      <section className="pt-32 pb-20 px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 bg-blue-50 dark:bg-blue-950/30 rounded-full">
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                Smart financial tracking made simple
              </span>
            </div>
            
            {/* Main Heading - Google Style with Poppins */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl mb-6">
              <span className="font-light text-gray-900 dark:text-white">Manage your</span>
              <br />
              <span className="font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 text-transparent bg-clip-text">
                money smarter
              </span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-xl sm:text-2xl font-light text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              Track expenses, visualize spending, and achieve your financial goals with ease
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {currentUser ? (
                <Link to="/dashboard">
                  <PlasticButton size="lg">
                    Go to Dashboard
                    <ChevronRight className="w-5 h-5" />
                  </PlasticButton>
                </Link>
              ) : (
                <>
                  <Link to="/signup">
                    <PlasticButton size="lg">
                      Start for free
                      <ChevronRight className="w-5 h-5" />
                    </PlasticButton>
                  </Link>
                  <Link to="/signin">
                    <PlasticButton size="lg" variant="secondary">
                      See how it works
                    </PlasticButton>
                  </Link>
                </>
              )}
            </div>
          </motion.div>

          {/* Hero Image/Visual */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-20"
          >
            <div className="relative max-w-4xl mx-auto">
              {/* Main Card */}
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700 rounded-2xl shadow-2xl p-8 sm:p-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Stat Card 1 */}
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-5 h-5 text-white" />
                      <span className="text-sm font-light text-white/80">This month</span>
                    </div>
                    <p className="text-3xl font-bold text-white">$3,420</p>
                    <p className="text-sm font-light text-white/70 mt-1">Total spent</p>
                  </div>

                  {/* Stat Card 2 */}
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                    <div className="flex items-center gap-2 mb-2">
                      <Wallet className="w-5 h-5 text-white" />
                      <span className="text-sm font-light text-white/80">Saved</span>
                    </div>
                    <p className="text-3xl font-bold text-white">$1,250</p>
                    <p className="text-sm font-light text-white/70 mt-1">15% increase</p>
                  </div>

                  {/* Stat Card 3 */}
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                    <div className="flex items-center gap-2 mb-2">
                      <BarChart3 className="w-5 h-5 text-white" />
                      <span className="text-sm font-light text-white/80">Goal</span>
                    </div>
                    <p className="text-3xl font-bold text-white">85%</p>
                    <p className="text-sm font-light text-white/70 mt-1">On track</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section - Google Style */}
      <section className="py-24 px-6 lg:px-8 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl mb-4">
              <span className="font-light text-gray-900 dark:text-white">Built for</span>
              <span className="font-bold text-gray-900 dark:text-white"> simplicity</span>
            </h2>
            <p className="text-xl font-light text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Everything you need to take control of your finances
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="font-light text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '50K+', label: 'Active users' },
              { value: '$2M+', label: 'Money tracked' },
              { value: '99.9%', label: 'Uptime' },
              { value: '4.9/5', label: 'User rating' },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <p className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 text-transparent bg-clip-text mb-2">
                  {stat.value}
                </p>
                <p className="text-sm font-light text-gray-600 dark:text-gray-400">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 lg:px-8 bg-gradient-to-br from-blue-600 to-indigo-600 dark:from-blue-700 dark:to-indigo-800">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl sm:text-5xl mb-6">
              <span className="font-light text-white">Ready to start?</span>
              <br />
              <span className="font-bold text-white">Join thousands today</span>
            </h2>
            <p className="text-xl font-light text-white/90 mb-10 max-w-2xl mx-auto">
              {currentUser ? 'Continue managing your finances' : 'Sign up now and get full access to all features for free'}
            </p>
            <Link to={currentUser ? "/dashboard" : "/signup"}>
              <PlasticButton size="lg" variant="white">
                {currentUser ? 'Open Dashboard' : 'Get started free'}
                <ChevronRight className="w-5 h-5" />
              </PlasticButton>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <Logo variant="full" className="mb-4" />
              <p className="text-sm font-light text-gray-600 dark:text-gray-400">
                Smart money management
              </p>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-3">Product</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-sm font-light text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Features</a></li>
                <li><a href="#" className="text-sm font-light text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Pricing</a></li>
                <li><a href="#" className="text-sm font-light text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Security</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-3">Company</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-sm font-light text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">About</a></li>
                <li><a href="#" className="text-sm font-light text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Blog</a></li>
                <li><a href="#" className="text-sm font-light text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Careers</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-3">Support</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-sm font-light text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Help Center</a></li>
                <li><a href="#" className="text-sm font-light text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Contact</a></li>
                <li><a href="#" className="text-sm font-light text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Status</a></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-gray-200 dark:border-gray-800 text-center">
            <p className="text-sm font-light text-gray-600 dark:text-gray-400">
              © 2024 Mudi. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

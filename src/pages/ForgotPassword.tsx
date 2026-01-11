import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { PlasticButton } from '../components/ui/plastic-button';
import Logo from '../components/Logo';
import AuthImageSlideshow from '../components/AuthImageSlideshow';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      setLoading(true);
      await resetPassword(email);
      toast.success('Password reset email sent!');
    } catch (error) {
      toast.error('Failed to reset password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="h-screen bg-white dark:bg-gray-950 overflow-hidden">
      <div className="h-full flex">
        {/* Left side - Form */}
        <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-16 xl:px-24 overflow-y-auto">
          <div className="w-full max-w-md mx-auto">
            {/* Logo */}
            <Link to="/" className="inline-block mb-12">
              <Logo variant="full" />
            </Link>

            {/* Header */}
            <div className="mb-10">
              <h1 className="text-4xl sm:text-5xl mb-3">
                <span className="font-light text-gray-900 dark:text-white">Reset your</span>
                <br />
                <span className="font-bold text-gray-900 dark:text-white">password</span>
              </h1>
              <p className="text-lg font-light text-gray-500 dark:text-gray-400">
                Enter your email and we'll send you instructions
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    id="email"
                    type="email"
                    required
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <PlasticButton
                type="submit"
                loading={loading}
                fullWidth
                size="lg"
                className="mt-6"
              >
                Send reset instructions
                <Send className="w-5 h-5" />
              </PlasticButton>
            </form>

            {/* Footer */}
            <div className="mt-8">
              <Link
                to="/signin"
                className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to sign in
              </Link>
            </div>
          </div>
        </div>

        <AuthImageSlideshow startIndex={2} />
      </div>
    </div>
  );
}
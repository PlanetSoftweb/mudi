import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { PlasticButton } from '../components/ui/plastic-button';
import Logo from '../components/Logo';
import AuthImageSlideshow from '../components/AuthImageSlideshow';

export default function SignUp() {
  const [googleLoading, setGoogleLoading] = useState(false);
  const { signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  async function handleGoogleSignUp() {
    try {
      setGoogleLoading(true);
      await signInWithGoogle();
      navigate('/dashboard');
      toast.success('Successfully signed up with Google!');
    } catch (error: any) {
      toast.error('Failed to sign up with Google. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <div className="h-screen bg-white dark:bg-gray-950 overflow-hidden">
      <div className="h-full flex">
        {/* Left side - Form */}
        <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-16 xl:px-24 py-12 overflow-y-auto">
          <div className="w-full max-w-md mx-auto">
            {/* Logo */}
            <Link to="/" className="inline-block mb-12">
              <Logo variant="full" />
            </Link>

            {/* Header */}
            <div className="mb-10">
              <h1 className="text-4xl sm:text-5xl mb-3">
                <span className="font-light text-gray-900 dark:text-white">Create your</span>
                <br />
                <span className="font-bold text-gray-900 dark:text-white">account</span>
              </h1>
              <p className="text-lg font-light text-gray-500 dark:text-gray-400">
                Start managing your finances today
              </p>
            </div>

            {/* Google Sign Up Button */}
            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={googleLoading}
              className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed mb-6"
            >
              {googleLoading ? (
                <div className="w-5 h-5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              <span className="font-medium">
                {googleLoading ? 'Signing up...' : 'Sign up with Google'}
              </span>
            </button>

            {/* Divider and Email Button */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-gray-800"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white dark:bg-gray-950 text-gray-500 dark:text-gray-400">
                  Or
                </span>
              </div>
            </div>
            
            <Link
              to="/signup/byemail"
              className="w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            >
              <Mail className="w-5 h-5" />
              <span className="font-medium">Sign up with email</span>
            </Link>

            {/* Footer */}
            <p className="mt-8 text-center text-gray-600 dark:text-gray-400">
              Already have an account?{' '}
              <Link
                to="/signin"
                className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>

        <AuthImageSlideshow startIndex={1} />
      </div>
    </div>
  );
}

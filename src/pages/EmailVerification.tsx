import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { PlasticButton } from '../components/ui/plastic-button';
import AuthImageSlideshow from '../components/AuthImageSlideshow';

export default function EmailVerification() {
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const { currentUser, verifyEmail } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || currentUser?.email;

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleResendEmail = async () => {
    if (countdown > 0) return;
    
    try {
      setLoading(true);
      await verifyEmail();
      setCountdown(60);
      toast.success('Verification email sent! Please check your inbox.');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send verification email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToSignIn = () => {
    navigate('/signin');
  };

  return (
    <div className="h-screen bg-white dark:bg-gray-950 overflow-hidden">
      <div className="h-full flex">
        {/* Left side - Content */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 overflow-y-auto">
          <div className="text-center mb-10 max-w-md">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 text-white mb-6 shadow-lg">
              <Mail className="w-10 h-10" />
            </div>
            <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
              Verify Your Email
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">
              We've sent a verification email to:
            </p>
            <p className="font-semibold text-gray-800 dark:text-gray-200 text-lg">
              {email}
            </p>
          </div>

          <div className="w-full max-w-md space-y-6">
            <p className="text-center text-gray-600 dark:text-gray-400">
              Please check your email and click the verification link to continue.
              If you don't see the email, check your spam folder.
            </p>

            <PlasticButton
              onClick={handleResendEmail}
              disabled={countdown > 0}
              loading={loading}
              fullWidth
              size="lg"
            >
              <RefreshCw className="w-5 h-5" />
              {countdown > 0
                ? `Resend in ${countdown}s`
                : 'Resend verification email'}
            </PlasticButton>

            <PlasticButton
              onClick={handleBackToSignIn}
              variant="secondary"
              fullWidth
              size="lg"
            >
              Back to Sign In
            </PlasticButton>
          </div>
        </div>

        <AuthImageSlideshow startIndex={3} />
      </div>
    </div>
  );
}
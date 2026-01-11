import { useTheme } from '../contexts/ThemeContext';

interface LogoProps {
  variant?: 'full' | 'icon';
  className?: string;
}

export default function Logo({ variant = 'full', className = '' }: LogoProps) {
  const { isDark } = useTheme();

  if (variant === 'icon') {
    return (
      <img
        src={isDark ? '/icons/icon-white.png' : '/icons/icon-dark.png'}
        alt="Mudi"
        className={`w-10 h-10 ${className}`}
      />
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img
        src={isDark ? '/icons/icon-white.png' : '/icons/icon-dark.png'}
        alt="Mudi"
        className="w-10 h-10"
      />
      <span className="font-bold text-xl font-['Poppins'] text-gray-900 dark:text-white">
        Mudi
      </span>
    </div>
  );
}

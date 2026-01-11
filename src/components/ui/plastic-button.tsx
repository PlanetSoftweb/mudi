import { cn } from "../../lib/utils";
import { ReactNode } from "react";

interface PlasticButtonProps {
  children?: ReactNode;
  text?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "secondary" | "white" | "success" | "danger";
  fullWidth?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function PlasticButton({ 
  children,
  text, 
  onClick, 
  type = "button",
  disabled = false,
  loading = false,
  variant = "primary",
  fullWidth = false,
  size = "md",
  className
}: PlasticButtonProps) {
  const isDisabled = disabled || loading;
  
  const variantStyles = {
    primary: {
      gradient: "linear-gradient(to bottom, rgb(59, 130, 246), rgb(37, 99, 235))",
      shadow: "0 2px 8px 0 rgba(37, 99, 235, 0.35), 0 1.5px 0 0 rgba(255,255,255,0.25) inset, 0 -2px 8px 0 rgba(37, 99, 235, 0.5) inset",
      innerGradient: "linear-gradient(180deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0) 80%, transparent 100%)",
      innerShadow: "0 0 0 2px rgba(255,255,255,0.10) inset, 0 1.5px 0 0 rgba(255,255,255,0.18) inset, 0 -2px 8px 0 rgba(37, 99, 235, 0.18) inset",
      textColor: "text-white"
    },
    secondary: {
      gradient: "linear-gradient(to bottom, rgb(156, 163, 175), rgb(107, 114, 128))",
      shadow: "0 2px 8px 0 rgba(107, 114, 128, 0.35), 0 1.5px 0 0 rgba(255,255,255,0.25) inset, 0 -2px 8px 0 rgba(107, 114, 128, 0.5) inset",
      innerGradient: "linear-gradient(180deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0) 80%, transparent 100%)",
      innerShadow: "0 0 0 2px rgba(255,255,255,0.10) inset, 0 1.5px 0 0 rgba(255,255,255,0.18) inset, 0 -2px 8px 0 rgba(107, 114, 128, 0.18) inset",
      textColor: "text-gray-100"
    },
    white: {
      gradient: "linear-gradient(to bottom, rgb(255, 255, 255), rgb(243, 244, 246))",
      shadow: "0 2px 8px 0 rgba(0, 0, 0, 0.1), 0 1.5px 0 0 rgba(255,255,255,0.5) inset, 0 -2px 8px 0 rgba(0, 0, 0, 0.05) inset",
      innerGradient: "linear-gradient(180deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 80%, transparent 100%)",
      innerShadow: "0 0 0 2px rgba(0,0,0,0.05) inset, 0 1.5px 0 0 rgba(255,255,255,0.3) inset, 0 -2px 8px 0 rgba(0, 0, 0, 0.05) inset",
      textColor: "text-blue-600"
    },
    success: {
      gradient: "linear-gradient(to bottom, rgb(34, 197, 94), rgb(22, 163, 74))",
      shadow: "0 2px 8px 0 rgba(22, 163, 74, 0.35), 0 1.5px 0 0 rgba(255,255,255,0.25) inset, 0 -2px 8px 0 rgba(22, 163, 74, 0.5) inset",
      innerGradient: "linear-gradient(180deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0) 80%, transparent 100%)",
      innerShadow: "0 0 0 2px rgba(255,255,255,0.10) inset, 0 1.5px 0 0 rgba(255,255,255,0.18) inset, 0 -2px 8px 0 rgba(22, 163, 74, 0.18) inset",
      textColor: "text-white"
    },
    danger: {
      gradient: "linear-gradient(to bottom, rgb(239, 68, 68), rgb(220, 38, 38))",
      shadow: "0 2px 8px 0 rgba(220, 38, 38, 0.35), 0 1.5px 0 0 rgba(255,255,255,0.25) inset, 0 -2px 8px 0 rgba(220, 38, 38, 0.5) inset",
      innerGradient: "linear-gradient(180deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0) 80%, transparent 100%)",
      innerShadow: "0 0 0 2px rgba(255,255,255,0.10) inset, 0 1.5px 0 0 rgba(255,255,255,0.18) inset, 0 -2px 8px 0 rgba(220, 38, 38, 0.18) inset",
      textColor: "text-white"
    }
  };

  const sizeStyles = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-6 py-3 text-base"
  };

  const currentVariant = variantStyles[variant];
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={cn(
        "relative inline-block rounded-full font-medium transition-all duration-200",
        "active:scale-[0.98] flex justify-center items-center gap-2",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
        currentVariant.textColor,
        sizeStyles[size],
        fullWidth && "w-full",
        className
      )}
      style={{
        background: currentVariant.gradient,
        boxShadow: currentVariant.shadow,
      }}
    >
      <span className="relative z-10 flex items-center gap-2">
        {loading ? (
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
        ) : null}
        {children || text}
      </span>
      <span
        className="absolute left-1/2 top-0 z-20 w-[80%] h-2/5 -translate-x-1/2 rounded-t-full pointer-events-none"
        style={{
          background: currentVariant.innerGradient,
          filter: "blur(1.5px)",
        }}
      />
      <span
        className="absolute inset-0 z-0 rounded-full pointer-events-none"
        style={{
          boxShadow: currentVariant.innerShadow,
        }}
      />
    </button>
  );
}

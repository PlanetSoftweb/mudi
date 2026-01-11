import { useTheme } from "../../contexts/ThemeContext";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { isDark } = useTheme();

  return (
    <Sonner
      theme={isDark ? "dark" : "light"}
      className="toaster group"
      position="top-center"
      expand={true}
      richColors
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-white group-[.toaster]:text-gray-900 group-[.toaster]:border-gray-200 group-[.toaster]:shadow-lg dark:group-[.toaster]:bg-gray-800 dark:group-[.toaster]:text-gray-100 dark:group-[.toaster]:border-gray-700 sm:group-[.toaster]:min-w-[356px] group-[.toaster]:min-w-[280px] sm:group-[.toaster]:p-4 group-[.toaster]:p-3",
          description: "group-[.toast]:text-gray-500 dark:group-[.toast]:text-gray-400 sm:group-[.toast]:text-sm group-[.toast]:text-xs",
          actionButton:
            "group-[.toast]:bg-blue-600 group-[.toast]:text-white dark:group-[.toast]:bg-blue-500 sm:group-[.toast]:text-sm group-[.toast]:text-xs sm:group-[.toast]:px-3 group-[.toast]:px-2",
          cancelButton:
            "group-[.toast]:bg-gray-100 group-[.toast]:text-gray-900 dark:group-[.toast]:bg-gray-700 dark:group-[.toast]:text-gray-100 sm:group-[.toast]:text-sm group-[.toast]:text-xs",
          title: "sm:group-[.toast]:text-sm group-[.toast]:text-xs group-[.toast]:font-semibold",
          error: "group-[.toaster]:bg-red-50 dark:group-[.toaster]:bg-red-950 group-[.toaster]:text-red-900 dark:group-[.toaster]:text-red-100 group-[.toaster]:border-red-200 dark:group-[.toaster]:border-red-800",
          success: "group-[.toaster]:bg-green-50 dark:group-[.toaster]:bg-green-950 group-[.toaster]:text-green-900 dark:group-[.toaster]:text-green-100 group-[.toaster]:border-green-200 dark:group-[.toaster]:border-green-800",
          warning: "group-[.toaster]:bg-yellow-50 dark:group-[.toaster]:bg-yellow-950 group-[.toaster]:text-yellow-900 dark:group-[.toaster]:text-yellow-100 group-[.toaster]:border-yellow-200 dark:group-[.toaster]:border-yellow-800",
          info: "group-[.toaster]:bg-blue-50 dark:group-[.toaster]:bg-blue-950 group-[.toaster]:text-blue-900 dark:group-[.toaster]:text-blue-100 group-[.toaster]:border-blue-200 dark:group-[.toaster]:border-blue-800",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };

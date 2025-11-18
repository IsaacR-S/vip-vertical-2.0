import React, { forwardRef } from 'react';

// --- 4. COMPONENTE BUTTON (Sin cambios) ---
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "ghost" | "default" | "danger" | "outline"; 
  size?: "icon" | "default" | "sm";
  children: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background";
    
    const variantStyles = {
      default: "bg-white text-black hover:bg-white/90",
      ghost: "hover:bg-white/20 hover:text-white",
      danger: "bg-blue-600 text-white hover:bg-blue-700", 
      outline: "border border-white/30 text-white hover:bg-white/10"
    };

    const sizeStyles = {
      default: "h-10 py-2 px-4",
      sm: "h-8 px-3 text-sm", 
      icon: "h-10 w-10",
    };

    return (
      <button
        className={`${baseStyles} ${variantStyles[variant || 'default']} ${sizeStyles[size || 'default']} ${className}`}
        ref={ref}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
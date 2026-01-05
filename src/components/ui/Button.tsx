import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * @file Button.tsx
 * @description Reusable Button component built on Radix UI Slot.
 * Supports multiple variants (default, destructive, outline, etc.) and sizes.
 */

/**
 * Variant styles configuration using class-variance-authority (cva).
 * Defines the base styles and variant-specific modifications.
 */
const buttonVariants = cva(
    "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
    {
        variants: {
            variant: {
                primary: "bg-primary text-white hover:bg-primary-hover active:bg-primary-active",
                secondary:
                    "bg-text-primary text-white hover:bg-gray-800 active:bg-black",
                outline:
                    "border-2 border-border bg-transparent hover:border-primary hover:text-primary hover:bg-primary/5 active:border-primary-active",
                ghost: "hover:bg-background-light hover:text-text-primary text-text-secondary",
                danger: "bg-error text-white hover:bg-red-600 active:bg-red-700",
                link: "text-primary underline-offset-4 hover:underline",
            },
            size: {
                default: "h-10 px-4 py-2",
                sm: "h-8 rounded-md px-3",
                lg: "h-12 rounded-md px-8",
                xl: "h-14 rounded-lg px-10 text-lg",
                icon: "h-10 w-10",
            },
            fullWidth: {
                true: "w-full",
            },
        },
        defaultVariants: {
            variant: "primary",
            size: "default",
            fullWidth: false,
        },
    }
)

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean
    isLoading?: boolean
    leftIcon?: React.ReactNode
    rightIcon?: React.ReactNode
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, fullWidth, asChild = false, isLoading, leftIcon, rightIcon, children, disabled, ...props }, ref) => {
        const Comp = asChild ? Slot : "button"

        if (asChild) {
            return (
                <Comp
                    className={cn(buttonVariants({ variant, size, fullWidth, className }))}
                    ref={ref}
                    disabled={isLoading || disabled}
                    aria-busy={isLoading}
                    {...props}
                >
                    {children}
                </Comp>
            )
        }

        return (
            <Comp
                className={cn(buttonVariants({ variant, size, fullWidth, className }))}
                ref={ref}
                disabled={isLoading || disabled}
                aria-busy={isLoading}
                {...props}
            >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {!isLoading && leftIcon && <span className="mr-2">{leftIcon}</span>}
                {children}
                {!isLoading && rightIcon && <span className="ml-2">{rightIcon}</span>}
            </Comp>
        )
    }
)
Button.displayName = "Button"

export { Button, buttonVariants }

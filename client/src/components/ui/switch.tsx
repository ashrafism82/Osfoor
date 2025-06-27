import * as React from "react"
import { cn } from "@/lib/utils"

interface SwitchProps {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ className, checked = false, onCheckedChange, disabled = false, ...props }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          "inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background border",
          checked 
            ? "bg-green-500 text-white border-green-500 hover:bg-green-600" 
            : "bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200",
          disabled && "cursor-not-allowed opacity-50",
          className
        )}
        onClick={() => !disabled && onCheckedChange?.(!checked)}
        disabled={disabled}
        {...props}
      >
        {checked ? "✓ نشط" : "○ معطل"}
      </button>
    )
  }
)

Switch.displayName = "Switch"

export { Switch }
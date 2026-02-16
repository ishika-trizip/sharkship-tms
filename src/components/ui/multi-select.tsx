"use client"

import * as React from "react"
import { ChevronDownIcon, X } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export interface MultiSelectOption {
  label: string
  value: number | string
  disabled?: boolean
}

interface MultiSelectProps
  extends Omit<
    React.HTMLAttributes<HTMLDivElement>,
    "onChange"
  > {
  options: MultiSelectOption[]
  selected: (number | string)[]
  onChange: (selected: (number | string)[]) => void
  placeholder?: string
  disabled?: boolean
}

export const MultiSelect = React.forwardRef<
  HTMLDivElement,
  MultiSelectProps
>(
  (
    {
      options,
      selected,
      onChange,
      placeholder = "Select...",
      className,
      disabled,
      ...props // 👈 VERY IMPORTANT (id, aria-*, etc from FormControl)
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false)

    const handleToggle = (value: number | string) => {
      if (disabled) return
      const newSelected = selected.includes(value)
        ? selected.filter((s) => s !== value)
        : [...selected, value]
      onChange(newSelected)
    }

    const handleRemoveTag = (
      e: React.MouseEvent,
      value: number | string
    ) => {
      e.stopPropagation()
      if (disabled) return
      onChange(selected.filter((s) => s !== value))
    }

    const selectedOptions = options.filter((opt) =>
      selected.includes(opt.value)
    )

    return (
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <div
            ref={ref}
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            className={cn(
              "flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-transparent px-3 py-2 text-sm text-left shadow-xs transition-[color,box-shadow] outline-none focus-within:ring-[3px] focus-within:ring-ring/50 focus-within:border-ring cursor-pointer",
              "hover:bg-muted/30",
              disabled && "pointer-events-none opacity-50 cursor-not-allowed",
              className
            )}
            onClick={() => !disabled && setOpen((o) => !o)}
            {...props} // 👈 THIS FIXES SHADCN FORM WIRING
          >
            {selectedOptions.length > 0 ? (
              <>
                {selectedOptions.map((opt) => (
                  <span
                    key={String(opt.value)}
                    className="inline-flex items-center gap-1 rounded-md border bg-muted/60 px-2 py-0.5 text-xs font-medium text-foreground"
                  >
                    {opt.label}
                    <button
                      type="button"
                      className="rounded-sm p-0.5 hover:bg-muted focus:outline-none focus:ring-1 focus:ring-ring"
                      onClick={(e) =>
                        handleRemoveTag(e, opt.value)
                      }
                      onMouseDown={(e) => e.stopPropagation()}
                      aria-label={`Remove ${opt.label}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </>
            ) : (
              <span className="text-muted-foreground">
                {placeholder}
              </span>
            )}

            <ChevronDownIcon className="ml-auto h-4 w-4 shrink-0 opacity-50" />
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="start"
          onCloseAutoFocus={(e) => e.preventDefault()}
          className="max-h-[300px] overflow-y-auto scrollbar-hide w-(--radix-dropdown-menu-trigger-width) p-1"
        >
          {options.length === 0 ? (
            <div className="px-2 py-1.5 text-sm text-muted-foreground">
              Not found
            </div>
          ) : (
            options.map((option) => {
              const isSelected = selected.includes(option.value)
              return (
                <div
                  key={String(option.value)}
                  className={cn(
                    "flex cursor-pointer select-none items-center justify-start rounded-sm px-2 py-1.5 text-sm text-left outline-none hover:bg-accent hover:text-accent-foreground",
                    isSelected && "bg-accent/50",
                    option.disabled &&
                      "opacity-50 cursor-not-allowed"
                  )}
                  onClick={() =>
                    !option.disabled &&
                    handleToggle(option.value)
                  }
                >
                  {option.label}
                </div>
              )
            })
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }
)

MultiSelect.displayName = "MultiSelect"

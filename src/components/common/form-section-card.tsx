import { cn } from "@/lib/utils"

type FormSectionCardProps = {
  title?: string
  subheading?: string
  children: React.ReactNode
  className?: string
  /** Grid cols for children - default "md:grid-cols-2" */
  gridCols?: string
}

/**
 * Reusable form section card with optional title, subheading, and grid layout.
 * Use for grouping form fields (e.g. General Information, Address, Billing).
 */
export function FormSectionCard({
  title,
  subheading,
  children,
  className,
  gridCols = "md:grid-cols-[1fr_1fr]",
}: FormSectionCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-4 shadow-sm",
        className
      )}
    >
      {(title || subheading) && (
        <div className="mb-4 space-y-1">
          {title && (
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          )}
          {subheading && (
            <p className="text-xs text-muted-foreground">{subheading}</p>
          )}
        </div>
      )}
      <div className={cn("grid grid-cols-1 gap-4 items-start", gridCols)}>
        {children}
      </div>
    </div>
  )
}

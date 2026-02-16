export default function WithTableLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="rounded-md border bg-background">
      {children}
    </div>
  )
}

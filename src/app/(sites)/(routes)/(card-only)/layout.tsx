export default function CardsOnlyLayout({
    children,
  }: {
    children: React.ReactNode
  }) {
    return (
      <div className="space-y-6">
        {/* <SectionCards /> */}
        {children}
      </div>
    )
  }
  
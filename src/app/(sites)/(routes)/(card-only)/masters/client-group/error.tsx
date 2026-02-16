'use client'

export default function ForbiddenPage({
  error,
  reset,
}: {
  error: Error
  reset: () => void
}) {
  return (
    <div className="p-6">
      <h2 className="text-xl font-bold text-red-500">
      403 - You are not allowed to access this page.
      </h2>
      <p>{error.message}</p>

      <button
        onClick={() => reset()}
        className="mt-4 px-4 py-2 bg-black text-white"
      >
        Try again
      </button>
    </div>
  )
}


// export default function ForbiddenPage() {
//     return (
//       <div className="flex h-screen items-center justify-center">
//         <h1 className="text-2xl font-bold text-red-500">
//           403 - You are not allowed to access this page.
//         </h1>
//       </div>
//     )
//   }
  

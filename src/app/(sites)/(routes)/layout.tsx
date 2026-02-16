// app/(protected)/layout.tsx
import { auth } from "auth"
import { redirect } from "next/navigation"
import MainLayoutWrapper from "./MainLayoutWrapper"
import { getUserDetails } from '@/actions/get-user-details';
import { QueryClient } from '@tanstack/react-query';


export default async function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth();

  if (!session || session.error === "RefreshAccessTokenError") {
    redirect("/sign-in")
  }
  const currentRole = session?.user?.role;
  const userQueryClient = new QueryClient();
  // const userDetails = await userQueryClient.fetchQuery({
  //   queryKey: ['userDetails'],
  //   queryFn: () => getUserDetails(session?.accessToken),
  //   staleTime: Infinity
  // });



  return (
    <MainLayoutWrapper
      role={session?.user?.role}
      accessControlMap={session?.user?.accessControlMap}
      user={{
        name: session?.user?.name ?? "",
        email: session?.user?.email ?? "",
      }}
      isAdmin={session?.user?.isAdmin ?? false}
      departments={session?.user?.departments ?? []}
    >

      <div className="mx-5 my-4 sm:mx-0">{children}</div>
    </MainLayoutWrapper>
  )
}

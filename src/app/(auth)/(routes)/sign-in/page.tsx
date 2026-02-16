import LoginForm from "@/components/login-form";
import signInFormBackground from "@/assets/images/signInForm_background1.jpg";
import { GalleryVerticalEnd } from "lucide-react";
import Image from "next/image"

const SignInPage = async ({
  searchParams
}: {
  searchParams: Promise<{
    callbackUrl?: string;
    source?: string;
    instance?: string;
    token?: string;
  }>;
}) => {
  const params = await searchParams;
  
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a href="#" className="flex items-center gap-2 font-medium">
            <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
              <GalleryVerticalEnd className="size-4" />
            </div>
            SHARKSHIP
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <LoginForm
              callbackUrl={params.callbackUrl || ''}
              source={params.source || ''}
              token={params.token || ''}
            />
          </div>
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block">
        <Image
          src={signInFormBackground}
          alt="Sign in"
          fill
          sizes="50vw"
          className="object-cover dark:brightness-[0.2] dark:grayscale"
          priority
        />
      </div>
    </div>
  )
}

export default SignInPage;


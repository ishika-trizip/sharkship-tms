'use client';
import React, { useEffect, useState, useTransition } from 'react';
// import './style.css';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { getCookie } from 'cookies-next';
import { useMutation } from '@tanstack/react-query';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot
} from '@/components/ui/input-otp';
// import { usePostHog } from 'posthog-js/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
// import OtpVerifyModal from '@/components/Modals/Otp-verify-modal';
// import GoogleLogin from './_components/GoogleLogin';
import { Input } from '@/components/ui/input';
import { generateOtp } from '@/actions/auth-actions/verify-otp';
import { login } from '@/actions/auth-actions/login';


export const loginFormSchema = z.object({
  phoneNumber: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),

  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),

  fieldSelect: z.enum(['password', 'otp']),
  otp: z
    .string()
    .min(4, {
      message: 'OTP must be of 4 digits.'
    })
    .optional()
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;

const LoginForm = ({
  callbackUrl,
  source,
  token
}: {
  callbackUrl: string;
  source: string;
  token: string;
}) => {
  const [show, setShow] = useState(false);
  const [showSendOtp, setShowSendOtp] = useState(false);
  const [verifyId, setVerifyId] = useState('' as string | null);
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [countdown, setCountdown] = useState(0);
  // const [loginMode, setLoginMode] = useState<'password' | 'otp'>('password');

  // For analytics
  // const posthog = usePostHog();

  // useEffect(() => {
  //   if (source === 'landing_page') {
  //     posthog.capture('Login_page_viewed', {
  //       source: 'landing_page',
  //       timestamp: new Date().toISOString()
  //     });
  //   }
  // }, []);

  // useEffect(() => {
  //   if (token) {
  //     loginWithWix(token);
  //   }
  // }, [token]);

  const form = useForm<z.infer<typeof loginFormSchema>>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      phoneNumber: '',
      fieldSelect: 'password'
    }
  });

  const generateOtpMutation = useMutation({
    mutationKey: ['generateOtp'],
    mutationFn: async (otp_type: 'LOGIN' | 'VERIFY') =>
      await generateOtp(form.getValues('phoneNumber'), otp_type),
    onSuccess: data => {
      if (countdown === 0) {
        setVerifyId(data.verify_id);
        setShowSendOtp(true);
        setCountdown(30);
        toast.success('OTP sent successfully');
      }
    },
    onError: error => {
      toast.error(error.message);
    }
  });

  async function onSubmit(values: z.infer<typeof loginFormSchema>) {
    startTransition(() => {
      // posthog.capture('User-Logged-in');

      login(values, verifyId, callbackUrl).then(res => {
        if (res?.error) {
          const message = getCookie('message');
          toast.error(res.error);
          if (message === 'User is not verified!') {
            form.setError('phoneNumber', {
              type: 'manual',
              message: `${message}`
            });
          }
        } else {
          toast.success('Login Successful');
          // Force reload to ensure session is properly hydrated
          window.location.href = callbackUrl || '/dashboard';
        }
      });
    });
  }

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid w-full items-center gap-6"
          autoComplete="off"
        >
          <Tabs
            defaultValue="password"
            className="space-y-4"
            value={form.watch('fieldSelect')}
            onValueChange={value => {
              form.setValue('fieldSelect', value as 'password' | 'otp');
            }}
          >
            <div className="flex items-center space-y-6">
              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem className="relative w-full">
                    <FormLabel className="text-sm font-medium">
                      {form.watch('fieldSelect') === 'password'
                       
                        ? 'Phone No.'
                        : 'Phone No.'}
                    </FormLabel>
                    <FormControl>
                      <Input
                        data-testid="phoneNumber"
                        type="text"
                        autoComplete="off"
                        placeholder={
                          form.watch('fieldSelect') === 'password'
                            ? 'Email or Phone No.'
                            : 'Phone No.'
                        }
                        className="h-10"
                        {...field}
                      />
                    </FormControl>
                    {form.watch('fieldSelect') === 'otp' && (
                      <div className="absolute -top-1 right-0 flex items-center justify-center">
                        {showSendOtp ? (
                          <Button
                            type="button"
                            variant={'link'}
                            className={cn(
                              'm-0 text-sm text-primary disabled:text-gray-400 disabled:hover:no-underline'
                            )}
                            onClick={() => {
                              if (countdown > 0) return;
                              if (
                                form.getValues('phoneNumber').length !== 10
                              ) {
                                toast.error(
                                  'Please enter a valid phone number'
                                );
                                return;
                              }
                              generateOtpMutation.mutate('LOGIN');
                            }}
                            disabled={
                              countdown > 0 ||
                              form.getValues('phoneNumber').length !== 10 ||
                              isPending ||
                              generateOtpMutation.isPending
                            }
                          >
                            {countdown > 0
                              ? `Resend OTP in ${countdown}s`
                              : 'Resend OTP'}
                          </Button>
                        ) : (
                          <Button
                            disabled={generateOtpMutation.isPending}
                            type="button"
                            variant={'link'}
                            className={cn(
                              'm-0 text-sm text-primary disabled:text-gray-400 disabled:hover:no-underline'
                            )}
                            onClick={async () => {
                              if (countdown > 0) return;
                              if (
                                form.getValues('phoneNumber').length !== 10
                              ) {
                                toast.error(
                                  'Please enter a valid phone number'
                                );
                                return;
                              }
                              await generateOtpMutation.mutateAsync(
                                'LOGIN'
                              );
                            }}
                          >
                            {generateOtpMutation.isPending
                              ? 'Sending OTP...'
                              : 'Send OTP'}
                          </Button>
                        )}
                      </div>
                    )}
                    {/* <FormMessage /> */}
                    {form.formState.errors.phoneNumber?.message && (
                      <div className="flex items-center text-sm text-red-500">
                        {form.formState.errors.phoneNumber?.message}
                        {form.formState.errors.phoneNumber?.type ===
                          'manual' && (
                            <Button
                              type="button"
                              variant={'filter'}
                              className="mx-2 h-7"
                              onClick={async () => {
                                await generateOtpMutation.mutateAsync('VERIFY');
                                setIsOpen(true);
                              }}
                            >
                              Verify now
                            </Button>
                          )}
                      </div>
                    )}
                  </FormItem>
                )}
              />
            </div>
            <TabsContent value="password">
              <div className="flex items-center">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="relative w-full">
                      <FormLabel className="text-sm font-medium">Password</FormLabel>
                      <FormControl>
                        <Input
                          autoSave="off"
                          data-testid="password"
                          type={show ? 'text' : 'password'}
                          autoComplete="off"
                          placeholder="Password"
                          className="h-10 pr-10"
                          {...field}
                        />
                      </FormControl>
                      <div className="absolute right-3 top-8 flex h-10 items-center">
                        {show ? (
                          <Eye
                            data-testid="show-password"
                            size={18}
                            className="cursor-pointer text-muted-foreground hover:text-foreground"
                            onClick={() => setShow(!show)}
                          />
                        ) : (
                          <EyeOff
                            data-testid="hide-password"
                            size={18}
                            className="cursor-pointer text-muted-foreground hover:text-foreground"
                            onClick={() => setShow(!show)}
                          />
                        )}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </TabsContent>
            <TabsContent value="otp">
              <div className="flex w-full items-center">
                <FormField
                  control={form.control}
                  name="otp"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>One-Time Password</FormLabel>
                      <FormControl>
                        <InputOTP maxLength={4} {...field} className="">
                          <InputOTPGroup>
                            <InputOTPSlot data-testid="otp-0" index={0} />
                          </InputOTPGroup>
                          <InputOTPGroup>
                            <InputOTPSlot data-testid="otp-1" index={1} />
                          </InputOTPGroup>
                          <InputOTPGroup>
                            <InputOTPSlot data-testid="otp-2" index={2} />
                          </InputOTPGroup>
                          <InputOTPGroup>
                            <InputOTPSlot data-testid="otp-3" index={3} />
                          </InputOTPGroup>
                        </InputOTP>
                      </FormControl>
                      <FormDescription>
                        Please enter the one-time password sent to your phone.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </TabsContent>
          </Tabs>

          <div
            className={cn(
              'flex items-center justify-end',
              form.watch('fieldSelect') === 'password' ? '' : 'hidden'
            )}
          >
            <Link href="#" className={cn('text-sm text-blue-500')}>
              Forgot Password?
            </Link>
          </div>
          <Button
            disabled={isPending}
            className="bg-linear-to-r from-[#27aae2] to-[#184fa2]"
            type="submit"
          >
            {isPending ? (
              <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-t-2 border-black"></div>
            ) : (
              'Login '
            )}
          </Button>

          {/* <div className="relative my-0">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-4 text-gray-500">OR</span>
            </div>
          </div> */}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* <Button
              type="button"
              variant="outline"
              onClick={() => {
                const currentMode = form.getValues('fieldSelect');
                const newMode = currentMode === 'password' ? 'otp' : 'password';
                form.setValue('fieldSelect', newMode);
              }}
              className="border-primary text-primary transition-all duration-200 ease-in-out hover:bg-linear-to-r hover:from-[#184fa2] hover:to-[#27aae2] hover:text-white"
            >
              {form.watch('fieldSelect') === 'password'
                ? 'Login With OTP'
                : 'Login With Password'}
            </Button> */}
            {/* <GoogleLogin token={token} /> */}
          </div>

          <p className="text-center text-sm text-muted-foreground">
            By clicking continue, you agree to our{' '}
            <Link href="#" className="underline underline-offset-2 hover:text-foreground">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="#" className="underline underline-offset-2 hover:text-foreground">
              Privacy Policy
            </Link>
            .
          </p>
          <p className="text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} Trizip. All rights reserved.
          </p>
        </form>
      </Form>
      {/* <OtpVerifyModal
        isOpen={isOpen}
        setOpen={setIsOpen}
        phone_no={form.getValues('phoneNumber')}
        data={{
          user_id: getCookie('user_id'),
          verify_id: verifyId
        }}
      /> */}
    </>
  );
};

export default LoginForm;

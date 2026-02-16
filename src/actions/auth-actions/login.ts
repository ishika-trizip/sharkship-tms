'use server';

import * as z from 'zod';

import { signIn } from 'auth';
import {
  DEFAULT_LOGIN_REDIRECT,
  DEFAULT_SIGNUP_REDIRECT
} from '../../../routes';
import { AuthError } from 'next-auth';
// import { SignUpFormSchema } from '@/components/Forms/Signup-verify-form';
import { OtpVerifyFormSchema } from 'types';
import { loginFormSchema } from '@/components/login-form';

export const login = async (
  values: z.infer<typeof loginFormSchema>,
  verify_id: string | null = null,
  callbackUrl?: string | null
) => {
  const { phoneNumber, otp, password } = values;
  if (values.fieldSelect === 'password') {
    try {
      await signIn('password-login', {
        phone_no: phoneNumber,
        password: password,
        redirectTo: callbackUrl || DEFAULT_LOGIN_REDIRECT
      });
    } catch (error) {
      if (error instanceof AuthError) {
        switch (error.type) {
          case 'CredentialsSignin': {
            return { error: 'Invalid credentials' };
          }
          default:
            return { error: error.cause?.err?.message };
        }
      }
      throw error;
    }
  } else {
    try {
      await signIn('otp-login', {
        phone_no: phoneNumber,
        otp: otp,
        verify_id: verify_id,
        redirectTo: callbackUrl || DEFAULT_LOGIN_REDIRECT
      });
    } catch (error) {
      if (error instanceof AuthError) {
        switch (error.type) {
          case 'CredentialsSignin': {
            return { error: 'Invalid credentials' };
          }
          default:
            return { error: error.cause?.err?.message };
        }
      }
      throw error;
    }
  }
};

export const loginWithWix = async (value: string) => {
  try {
    await signIn('wix-login', {
      token: value,
      redirectTo: DEFAULT_LOGIN_REDIRECT
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin': {
          return { error: 'Invalid credentials' };
        }
        default:
          return { error: error.cause?.err?.message };
      }
    }
    throw error;
  }
};

// export const SignUp = async (values: z.infer<typeof SignUpFormSchema>) => {
//   const { otp, verifyId, formData } = values;
//   try {
//     await signIn('sign-up', {
//       otp: otp,
//       verifyId: verifyId,
//       ...formData,
//       ...formData.businessAddress,
//       redirectTo: DEFAULT_SIGNUP_REDIRECT
//     });
//   } catch (error) {
//     if (error instanceof AuthError) {
//       switch (error.type) {
//         case 'CredentialsSignin': {
//           return { error: 'Invalid credentials' };
//         }
//         default:
//           return { error: error.cause?.err?.message };
//       }
//     }
//     throw error;
//   }
// };

export const SignUpVerify = async (
  values: z.infer<typeof OtpVerifyFormSchema>
) => {
  const { user_id, verify_id, otp, phone_no } = values;
  try {
    await signIn('sign-up-verify', {
      user_id: user_id,
      phone_no: phone_no,
      otp: otp,
      verify_id: verify_id,
      redirectTo: DEFAULT_SIGNUP_REDIRECT
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin': {
          return { error: error.cause?.err?.message };
        }
        default:
          return { error: error.cause?.err?.message };
      }
    }
    throw error;
  }
};

export const loginWithGoogle = async (token: string) => {
  try {
    const result = await signIn('google-login', {
      token,
      redirectTo: DEFAULT_LOGIN_REDIRECT
    });

    return result;
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin': {
          return { error: 'Invalid credentials' };
        }
        default:
          return { error: error.cause?.err?.message };
      }
    }
    throw error;
  }
};

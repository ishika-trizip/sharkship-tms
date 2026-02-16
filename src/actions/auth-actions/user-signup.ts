// 'use server';

import { z } from 'zod';
import { BASE_URL } from '@/lib/constant';
import { signUpFormSchema } from '@/app/(auth)/(routes)/sign-up/_component/signUp-form';

export const userSignUp = async (user: z.infer<typeof signUpFormSchema>) => {
  const res = await fetch(`${BASE_URL}/user/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(user)
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message);
  }
  const data = await res.json();
  return data;
};

export const userSignUpVerify = async (phone_no: number) => {
  const res = await fetch(`${BASE_URL}/user/authenticateUser`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ phone_no })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message);
  }
  const data = await res.json();
  return data;
};
